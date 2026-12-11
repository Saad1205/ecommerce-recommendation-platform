from django.contrib import admin
from .models import (
    Category,
    Product,
    Coupon,
    Cart,
    CartItem,
    Order,
    OrderItem,
    UserInteraction,
)

admin.site.register(Category)
admin.site.register(Product)
admin.site.register(Coupon)
admin.site.register(Cart)
admin.site.register(CartItem)
admin.site.register(Order)
admin.site.register(OrderItem)
admin.site.register(UserInteraction)
