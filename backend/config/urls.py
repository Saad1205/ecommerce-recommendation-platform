"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""

from django.contrib import admin
from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from store.views import (
    HealthCheckView,
    RegisterView,
    CategoryListView,
    ProductListView,
    ProductDetailView,
    CartView,
    AddToCartView,
    RemoveCartItemView,
    CreatePaymentIntentView,
    CheckoutView,
    OrderListView,
    RecommendationListView,
    SimilarProductsView,
    ProductReviewListCreateView,
)

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", HealthCheckView.as_view(), name="health-check"),
    # Authentication (Register & JWT Login)
    path("api/auth/register/", RegisterView.as_view(), name="register"),
    path("api/auth/login/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/auth/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    # Catalog
    path("api/categories/", CategoryListView.as_view(), name="category-list"),
    path("api/products/", ProductListView.as_view(), name="product-list"),
    path("api/products/<int:pk>/", ProductDetailView.as_view(), name="product-detail"),
    path(
        "api/products/<int:pk>/similar/",
        SimilarProductsView.as_view(),
        name="similar-products",
    ),
    path(
        "api/products/<int:pk>/reviews/",
        ProductReviewListCreateView.as_view(),
        name="product-reviews",
    ),
    # Cart & Checkout
    path("api/cart/", CartView.as_view(), name="cart-detail"),
    path("api/cart/add/", AddToCartView.as_view(), name="cart-add"),
    path(
        "api/cart/remove/<int:item_id>/",
        RemoveCartItemView.as_view(),
        name="cart-remove",
    ),
    path(
        "api/payments/create-intent/",
        CreatePaymentIntentView.as_view(),
        name="create-payment-intent",
    ),
    path("api/checkout/", CheckoutView.as_view(), name="checkout"),
    # AI Recommendations
    path(
        "api/recommendations/", RecommendationListView.as_view(), name="recommendations"
    ),
    path("api/orders/", OrderListView.as_view(), name="order-list"),
    # Swagger / OpenAPI Documentation
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path(
        "api/docs/",
        SpectacularSwaggerView.as_view(url_name="schema"),
        name="swagger-ui",
    ),
]
