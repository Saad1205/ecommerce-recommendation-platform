from decimal import Decimal, ROUND_HALF_UP
from django.conf import settings
from django.db import transaction
from django.db.models import Avg, Count
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django_filters import rest_framework as filters
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema
from rest_framework import generics, permissions, status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from store.services.emails import send_welcome_email
from store.services.payments import create_payment_intent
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
    CreatePaymentIntentSerializer,
    CheckoutSerializer,
    ReviewSerializer,
)


def _get_cart_with_items(user):
    cart, _ = Cart.objects.get_or_create(user=user)
    return Cart.objects.prefetch_related("items__product").get(pk=cart.pk)


def _apply_coupon(total: Decimal, coupon_code: str):
    cleaned_code = (coupon_code or "").strip()
    if not cleaned_code:
        return total.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP), None

    try:
        coupon = Coupon.objects.get(
            code__iexact=cleaned_code,
            is_active=True,
            valid_until__gte=timezone.now(),
        )
    except Coupon.DoesNotExist:
        raise ValidationError({"error": "Invalid or expired coupon code."})

    discount = (total * Decimal(coupon.discount_percent)) / Decimal(100)
    final_total = (total - discount).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    return final_total, coupon


class HealthCheckView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = []

    @extend_schema(responses={200: OpenApiTypes.OBJECT})
    def get(self, request):
        return Response({"status": "ok"}, status=status.HTTP_200_OK)


class RegisterView(generics.CreateAPIView):
    serializer_class = UserRegistrationSerializer
    permission_classes = [permissions.AllowAny]

    def perform_create(self, serializer):
        user = serializer.save()
        send_welcome_email(user)


class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.all().order_by("name")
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
        if getattr(self, "swagger_fake_view", False):
            return Product.objects.none()
        product_id = self.kwargs["pk"]
        return get_similar_products(product_id)


class CartView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CartSerializer

    def get(self, request):
        cart = _get_cart_with_items(request.user)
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

        cart, _ = Cart.objects.get_or_create(user=request.user)
        existing_item = CartItem.objects.filter(cart=cart, product=product).first()
        requested_total_qty = (existing_item.quantity if existing_item else 0) + quantity

        if product.stock < requested_total_qty:
            return Response(
                {
                    "error": (
                        f"Not enough stock available. Only {product.stock} left in stock."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if existing_item:
            existing_item.quantity = requested_total_qty
            existing_item.save(update_fields=["quantity"])
        else:
            CartItem.objects.create(cart=cart, product=product, quantity=quantity)

        # Log interaction for the recommendation engine
        UserInteraction.objects.create(
            user=request.user, product=product, interaction_type="CART"
        )

        refreshed_cart = _get_cart_with_items(request.user)
        return Response(CartSerializer(refreshed_cart).data, status=status.HTTP_200_OK)


class RemoveCartItemView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CartSerializer

    def delete(self, request, item_id):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        cart_item = get_object_or_404(CartItem, id=item_id, cart=cart)
        cart_item.delete()
        refreshed_cart = _get_cart_with_items(request.user)
        return Response(CartSerializer(refreshed_cart).data, status=status.HTTP_200_OK)


class CreatePaymentIntentView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CreatePaymentIntentSerializer

    def post(self, request):
        serializer = CreatePaymentIntentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        cart = _get_cart_with_items(request.user)
        cart_items = list(cart.items.all())
        if not cart_items:
            return Response(
                {"error": "Your cart is empty."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        subtotal = sum(
            (item.product.price * item.quantity for item in cart_items),
            Decimal("0.00"),
        )
        final_total, coupon = _apply_coupon(
            subtotal, serializer.validated_data.get("coupon_code", "")
        )

        try:
            intent_data = create_payment_intent(
                amount=final_total,
                currency="usd",
                metadata={
                    "user_id": str(request.user.id),
                    "username": request.user.username,
                    "coupon_code": coupon.code if coupon else "",
                },
            )
        except Exception:
            return Response(
                {"error": "Unable to initialize payment. Please try again."},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        intent_data["subtotal"] = f"{subtotal.quantize(Decimal('0.01')):.2f}"
        intent_data["discount_percent"] = coupon.discount_percent if coupon else 0
        intent_data["coupon_code"] = coupon.code if coupon else None
        return Response(intent_data, status=status.HTTP_200_OK)


class CheckoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CheckoutSerializer

    @transaction.atomic
    def post(self, request):
        serializer = CheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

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

        final_total, coupon = _apply_coupon(total, data.get("coupon_code", ""))

        payment_intent_id = data.get("payment_intent_id", "").strip()
        payment_method = data.get("payment_method", "card").strip() or "card"
        is_simulated = (
            not settings.STRIPE_SECRET_KEY
            or not payment_intent_id
            or payment_intent_id.startswith("pi_mock_")
        )
        payment_status = "SIMULATED" if is_simulated else "PAID"

        order = Order.objects.create(
            user=request.user,
            coupon=coupon,
            total_amount=final_total,
            shipping_full_name=data.get("shipping_full_name", "").strip(),
            shipping_address=data.get("shipping_address", "").strip(),
            shipping_city=data.get("shipping_city", "").strip(),
            shipping_postal_code=data.get("shipping_postal_code", "").strip(),
            shipping_country=data.get("shipping_country", "").strip(),
            payment_status=payment_status,
            payment_method=payment_method,
            payment_intent_id=payment_intent_id,
        )

        order_items = []
        interactions = []
        for item in cart_items:
            product = locked_products[item.product_id]
            order_items.append(
                OrderItem(
                    order=order,
                    product=product,
                    quantity=item.quantity,
                    price_at_purchase=product.price,
                )
            )
            product.stock -= item.quantity
            product.save(update_fields=["stock"])

            interactions.append(
                UserInteraction(
                    user=request.user, product=product, interaction_type="PURCHASE"
                )
            )

        OrderItem.objects.bulk_create(order_items)
        UserInteraction.objects.bulk_create(interactions)

        cart.items.all().delete()
        order = (
            Order.objects.select_related("coupon")
            .prefetch_related("items__product")
            .get(pk=order.pk)
        )
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class OrderListView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Order.objects.none()
        return (
            Order.objects.filter(user=self.request.user)
            .select_related("coupon")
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
        if getattr(self, "swagger_fake_view", False):
            return Review.objects.none()
        return Review.objects.filter(product_id=self.kwargs["pk"]).select_related(
            "user"
        )

    def perform_create(self, serializer):
        product = get_object_or_404(Product, pk=self.kwargs["pk"])
        if Review.objects.filter(product=product, user=self.request.user).exists():
            raise ValidationError({"error": "You have already reviewed this product."})
        serializer.save(user=self.request.user, product=product)
