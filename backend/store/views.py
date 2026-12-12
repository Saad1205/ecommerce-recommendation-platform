from decimal import Decimal
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.exceptions import ValidationError
from rest_framework.views import APIView
from django_filters import rest_framework as filters
from django.db.models import Avg, Count

from store.services.recommender import (
    get_recommendations_for_user,
    get_similar_products,
)

from .models import (
    Category,
    Product,
    Coupon,
    Cart,
    CartItem,
    Order,
    OrderItem,
    UserInteraction,
    Review,
)
from .serializers import (
    UserRegistrationSerializer,
    CategorySerializer,
    ProductSerializer,
    CartSerializer,
    OrderSerializer,
    AddToCartSerializer,
    CheckoutSerializer,
    ReviewSerializer,
)


class RegisterView(generics.CreateAPIView):
    serializer_class = UserRegistrationSerializer
    permission_classes = [permissions.AllowAny]


class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]


class ProductFilter(filters.FilterSet):
    min_price = filters.NumberFilter(field_name="price", lookup_expr="gte")
    max_price = filters.NumberFilter(field_name="price", lookup_expr="lte")
    category = filters.CharFilter(field_name="category__slug", lookup_expr="iexact")

    class Meta:
        model = Product
        fields = ["category", "min_price", "max_price"]


class ProductListView(generics.ListAPIView):
    queryset = (
        Product.objects.select_related("category")
        .annotate(
            average_rating=Avg("reviews__rating"),
            review_count=Count("reviews"),
        )
        .order_by("-created_at")
    )
    serializer_class = ProductSerializer
    permission_classes = [permissions.AllowAny]
    filterset_class = ProductFilter
    search_fields = ["name", "description"]
    ordering_fields = ["price", "created_at", "name", "average_rating"]


class SimilarProductsView(generics.ListAPIView):
    serializer_class = ProductSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None

    def get_queryset(self):
        product_id = self.kwargs["pk"]
        return get_similar_products(product_id)


class CartView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CartSerializer

    def get(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        serializer = CartSerializer(cart)
        return Response(serializer.data)


class AddToCartView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = AddToCartSerializer

    def post(self, request):
        serializer = AddToCartSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        product = get_object_or_404(Product, id=serializer.validated_data["product_id"])
        quantity = serializer.validated_data["quantity"]

        if product.stock < quantity:
            return Response(
                {"error": "Not enough stock available."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        cart, _ = Cart.objects.get_or_create(user=request.user)
        cart_item, created = CartItem.objects.get_or_create(
            cart=cart, product=product, defaults={"quantity": quantity}
        )
        if not created:
            cart_item.quantity += quantity
            cart_item.save()

        # Log interaction for the recommendation engine
        UserInteraction.objects.create(
            user=request.user, product=product, interaction_type="CART"
        )

        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)


class RemoveCartItemView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CartSerializer

    def delete(self, request, item_id):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        cart_item = get_object_or_404(CartItem, id=item_id, cart=cart)
        cart_item.delete()
        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)


class CheckoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CheckoutSerializer

    @transaction.atomic
    def post(self, request):
        serializer = CheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        cart, _ = Cart.objects.get_or_create(user=request.user)
        cart_items = list(cart.items.select_related("product").all())

        if not cart_items:
            return Response(
                {"error": "Your cart is empty."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Lock all product rows in this cart until the transaction finishes
        product_ids = [item.product_id for item in cart_items]
        locked_products = {
            p.id: p
            for p in Product.objects.select_for_update().filter(id__in=product_ids)
        }

        total = Decimal("0.00")
        for item in cart_items:
            product = locked_products[item.product_id]
            if product.stock < item.quantity:
                return Response(
                    {"error": f"Insufficient stock for {product.name}."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            total += product.price * item.quantity

        coupon = None
        coupon_code = serializer.validated_data.get("coupon_code", "").strip()
        if coupon_code:
            try:
                coupon = Coupon.objects.get(
                    code=coupon_code,
                    is_active=True,
                    valid_until__gte=timezone.now(),
                )
                discount = (total * Decimal(coupon.discount_percent)) / Decimal(100)
                total = total - discount
            except Coupon.DoesNotExist:
                return Response(
                    {"error": "Invalid or expired coupon code."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        order = Order.objects.create(
            user=request.user,
            coupon=coupon,
            total_amount=total,
        )

        for item in cart_items:
            product = locked_products[item.product_id]
            OrderItem.objects.create(
                order=order,
                product=product,
                quantity=item.quantity,
                price_at_purchase=product.price,
            )
            product.stock -= item.quantity
            product.save()

            UserInteraction.objects.create(
                user=request.user, product=product, interaction_type="PURCHASE"
            )

        cart.items.all().delete()
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class OrderListView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return (
            Order.objects.filter(user=self.request.user)
            .prefetch_related("items__product")
            .order_by("-created_at")
        )


class RecommendationListView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ProductSerializer

    def get(self, request):
        recommendations = get_recommendations_for_user(request.user, limit=5)
        serializer = ProductSerializer(recommendations, many=True)
        return Response(serializer.data)


class ProductDetailView(generics.RetrieveAPIView):
    queryset = Product.objects.select_related("category").annotate(
        average_rating=Avg("reviews__rating"),
        review_count=Count("reviews"),
    )
    serializer_class = ProductSerializer
    permission_classes = [permissions.AllowAny]

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        if request.user.is_authenticated:
            UserInteraction.objects.create(
                user=request.user, product=instance, interaction_type="VIEW"
            )
        serializer = self.get_serializer(instance)
        return Response(serializer.data)


class ProductReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        return Review.objects.filter(product_id=self.kwargs["pk"]).select_related(
            "user"
        )

    def perform_create(self, serializer):
        product = get_object_or_404(Product, pk=self.kwargs["pk"])
        if Review.objects.filter(product=product, user=self.request.user).exists():
            raise ValidationError({"error": "You have already reviewed this product."})
        serializer.save(user=self.request.user, product=product)
