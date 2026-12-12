from datetime import timedelta
from decimal import Decimal
from django.contrib.auth.models import User
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from store.models import Category, Product, Coupon, Order, UserInteraction


class StoreAPITests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="testuser", password="Password123!"
        )
        self.other_user = User.objects.create_user(
            username="otheruser", password="Password123!"
        )

        self.category = Category.objects.create(name="Electronics", slug="electronics")
        self.keyboard = Product.objects.create(
            category=self.category,
            name="Mechanical Keyboard",
            price=Decimal("100.00"),
            stock=10,
        )
        self.mouse = Product.objects.create(
            category=self.category,
            name="Wireless Mouse",
            price=Decimal("50.00"),
            stock=10,
        )
        self.monitor = Product.objects.create(
            category=self.category,
            name="4K Monitor",
            price=Decimal("300.00"),
            stock=5,
        )
        self.coupon = Coupon.objects.create(
            code="SAVE20",
            discount_percent=20,
            is_active=True,
            valid_until=timezone.now() + timedelta(days=7),
        )

    def test_atomic_checkout_with_coupon_and_stock_deduction(self):
        self.client.force_authenticate(user=self.user)

        # 1. Add 2 keyboards ($200 total) to cart
        add_res = self.client.post(
            reverse("cart-add"),
            {"product_id": self.keyboard.id, "quantity": 2},
            format="json",
        )
        self.assertEqual(add_res.status_code, status.HTTP_200_OK)

        # 2. Checkout with 20% off coupon -> expected total: $160.00
        checkout_res = self.client.post(
            reverse("checkout"),
            {"coupon_code": "SAVE20"},
            format="json",
        )
        self.assertEqual(checkout_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Decimal(checkout_res.data["total_amount"]), Decimal("160.00"))

        # 3. Verify stock was deducted from 10 to 8
        self.keyboard.refresh_from_db()
        self.assertEqual(self.keyboard.stock, 8)

        # 4. Verify PURCHASE interaction was logged for AI recommendations
        self.assertTrue(
            UserInteraction.objects.filter(
                user=self.user, product=self.keyboard, interaction_type="PURCHASE"
            ).exists()
        )

    def test_checkout_fails_when_stock_is_insufficient(self):
        self.client.force_authenticate(user=self.user)

        # Add 2 keyboards, then drop stock to 1 before checkout
        self.client.post(
            reverse("cart-add"),
            {"product_id": self.keyboard.id, "quantity": 2},
            format="json",
        )
        self.keyboard.stock = 1
        self.keyboard.save()

        checkout_res = self.client.post(reverse("checkout"), {}, format="json")
        self.assertEqual(checkout_res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(Order.objects.count(), 0)

    def test_cosine_similarity_recommendations(self):
        # other_user bought both keyboard and mouse
        UserInteraction.objects.create(
            user=self.other_user, product=self.keyboard, interaction_type="PURCHASE"
        )
        UserInteraction.objects.create(
            user=self.other_user, product=self.mouse, interaction_type="PURCHASE"
        )
        # testuser bought only keyboard -> should be recommended mouse first
        UserInteraction.objects.create(
            user=self.user, product=self.keyboard, interaction_type="PURCHASE"
        )

        self.client.force_authenticate(user=self.user)
        res = self.client.get(reverse("recommendations"))
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data[0]["id"], self.mouse.id)


class ProductReviewTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="reviewer", password="password123"
        )
        self.category = Category.objects.create(name="Electronics", slug="electronics")
        self.product = Product.objects.create(
            category=self.category,
            name="Test Headphones",
            description="Great sound",
            price="99.99",
            stock=10,
        )
        self.url = f"/api/products/{self.product.id}/reviews/"

    def test_create_list_and_prevent_duplicate_review(self):
        # 1. Authenticate and post a valid review
        self.client.force_authenticate(user=self.user)
        response = self.client.post(
            self.url, {"rating": 5, "comment": "Awesome product!"}, format="json"
        )
        self.assertEqual(response.status_code, 201)

        # 2. Attempting a second review on the same product should fail
        duplicate = self.client.post(
            self.url, {"rating": 3, "comment": "Changed my mind"}, format="json"
        )
        self.assertEqual(duplicate.status_code, 400)

        # 3. Unauthenticated users can still read reviews
        self.client.force_authenticate(user=None)
        list_response = self.client.get(self.url)
        self.assertEqual(list_response.status_code, 200)
        self.assertEqual(len(list_response.data["results"]), 1)
