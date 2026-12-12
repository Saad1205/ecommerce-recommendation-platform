from django.contrib import admin
from .models import (
    Category,
    Product,
    Coupon,
    Cart,
    CartItem,
    Order,
    OrderItem,
    Review,
    UserInteraction,
)


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "slug")
    search_fields = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}
    ordering = ("name",)


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "category", "price", "stock", "created_at")
    list_filter = ("category", "created_at")
    search_fields = ("name", "description", "category__name")
    list_editable = ("price", "stock")
    list_select_related = ("category",)
    ordering = ("-created_at",)


@admin.register(Coupon)
class CouponAdmin(admin.ModelAdmin):
    list_display = ("id", "code", "discount_percent", "is_active", "valid_until")
    list_filter = ("is_active", "valid_until")
    search_fields = ("code",)
    list_editable = ("is_active",)


class CartItemInline(admin.TabularInline):
    model = CartItem
    extra = 0
    raw_id_fields = ("product",)


@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "updated_at")
    search_fields = ("user__username", "user__email")
    list_select_related = ("user",)
    inlines = [CartItemInline]


@admin.register(CartItem)
class CartItemAdmin(admin.ModelAdmin):
    list_display = ("id", "cart", "product", "quantity")
    search_fields = ("cart__user__username", "product__name")
    list_select_related = ("cart__user", "product")


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ("product", "quantity", "price_at_purchase")


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "user",
        "status",
        "payment_status",
        "total_amount",
        "shipping_city",
        "shipping_country",
        "created_at",
    )
    list_filter = ("status", "payment_status", "created_at", "shipping_country")
    search_fields = (
        "id",
        "user__username",
        "shipping_full_name",
        "shipping_city",
        "payment_intent_id",
    )
    list_editable = ("status",)
    list_select_related = ("user", "coupon")
    readonly_fields = ("created_at",)
    inlines = [OrderItemInline]
    ordering = ("-created_at",)


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ("id", "order", "product", "quantity", "price_at_purchase")
    search_fields = ("order__id", "order__user__username", "product__name")
    list_select_related = ("order", "product")


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ("id", "product", "user", "rating", "created_at")
    list_filter = ("rating", "created_at")
    search_fields = ("product__name", "user__username", "comment")
    list_select_related = ("product", "user")
    ordering = ("-created_at",)


@admin.register(UserInteraction)
class UserInteractionAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "product", "interaction_type", "created_at")
    list_filter = ("interaction_type", "created_at")
    search_fields = ("user__username", "product__name")
    list_select_related = ("user", "product")
    ordering = ("-created_at",)
