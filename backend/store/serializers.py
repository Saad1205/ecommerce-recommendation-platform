from django.contrib.auth.models import User
from django.db.models import Avg
from rest_framework import serializers
from .models import Category, Product, Cart, CartItem, Order, OrderItem, Review


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = ["id", "username", "email", "password"]

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data.get("email", ""),
            password=validated_data["password"],
        )
        return user


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "slug"]


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    average_rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id",
            "category",
            "category_name",
            "name",
            "description",
            "price",
            "stock",
            "image_url",
            "average_rating",
            "review_count",
            "created_at",
        ]

    def get_average_rating(self, obj) -> float:
        if hasattr(obj, "average_rating"):
            return (
                round(float(obj.average_rating), 2)
                if obj.average_rating is not None
                else 0.0
            )
        avg = obj.reviews.aggregate(Avg("rating"))["rating__avg"]
        return round(float(avg), 2) if avg is not None else 0.0

    def get_review_count(self, obj) -> int:
        if hasattr(obj, "review_count"):
            return obj.review_count
        return obj.reviews.count()


class CartItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    product_price = serializers.DecimalField(
        source="product.price", max_digits=10, decimal_places=2, read_only=True
    )
    subtotal = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = [
            "id",
            "product",
            "product_name",
            "product_price",
            "quantity",
            "subtotal",
        ]

    def get_subtotal(self, obj) -> float:
        return obj.product.price * obj.quantity


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_price = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = ["id", "items", "total_price", "updated_at"]

    def get_total_price(self, obj) -> float:
        total = 0
        for item in obj.items.all():
            total += item.product.price * item.quantity
        return total


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)

    class Meta:
        model = OrderItem
        fields = ["id", "product", "product_name", "quantity", "price_at_purchase"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    coupon_code = serializers.CharField(
        source="coupon.code", read_only=True, default=None
    )

    class Meta:
        model = Order
        fields = [
            "id",
            "status",
            "coupon",
            "coupon_code",
            "total_amount",
            "shipping_full_name",
            "shipping_address",
            "shipping_city",
            "shipping_postal_code",
            "shipping_country",
            "payment_status",
            "payment_method",
            "payment_intent_id",
            "created_at",
            "items",
        ]


class AddToCartSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    quantity = serializers.IntegerField(default=1, min_value=1)


class CreatePaymentIntentSerializer(serializers.Serializer):
    coupon_code = serializers.CharField(required=False, allow_blank=True, default="")


class CheckoutSerializer(serializers.Serializer):
    coupon_code = serializers.CharField(required=False, allow_blank=True, default="")
    shipping_full_name = serializers.CharField(
        max_length=150, required=False, allow_blank=True, default=""
    )
    shipping_address = serializers.CharField(
        max_length=255, required=False, allow_blank=True, default=""
    )
    shipping_city = serializers.CharField(
        max_length=100, required=False, allow_blank=True, default=""
    )
    shipping_postal_code = serializers.CharField(
        max_length=30, required=False, allow_blank=True, default=""
    )
    shipping_country = serializers.CharField(
        max_length=100, required=False, allow_blank=True, default=""
    )
    payment_intent_id = serializers.CharField(
        max_length=255, required=False, allow_blank=True, default=""
    )
    payment_method = serializers.CharField(
        max_length=50, required=False, allow_blank=True, default="card"
    )


class ReviewSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = Review
        fields = ["id", "username", "rating", "comment", "created_at"]
        read_only_fields = ["id", "username", "created_at"]
