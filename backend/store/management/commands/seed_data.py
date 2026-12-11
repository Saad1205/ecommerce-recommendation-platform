from datetime import timedelta
from decimal import Decimal
from django.contrib.auth.models import User
from django.core.management.base import BaseCommand
from django.utils import timezone
from store.models import Category, Product, Coupon, UserInteraction


class Command(BaseCommand):
    help = "Seeds the database with sample categories, products, coupons, users, and interactions."

    def handle(self, *args, **kwargs):
        self.stdout.write("Seeding database...")

        # 1. Categories
        categories_data = [
            ("Electronics", "electronics"),
            ("Accessories", "accessories"),
            ("Home Office", "home-office"),
        ]
        categories = {}
        for name, slug in categories_data:
            cat, _ = Category.objects.get_or_create(name=name, slug=slug)
            categories[slug] = cat

        # 2. Products
        products_data = [
            (
                "Wireless Noise-Cancelling Headphones",
                "electronics",
                Decimal("199.99"),
                25,
            ),
            ("Mechanical Gaming Keyboard", "electronics", Decimal("129.50"), 40),
            ("4K Ultra-Wide Monitor", "electronics", Decimal("449.00"), 15),
            ("USB-C Multiport Hub", "accessories", Decimal("39.99"), 60),
            ("Ergonomic Wireless Mouse", "accessories", Decimal("59.99"), 50),
            ("Laptop Cooling Stand", "home-office", Decimal("34.99"), 35),
            ("LED Desk Lamp", "home-office", Decimal("45.00"), 30),
        ]
        products = {}
        for name, cat_slug, price, stock in products_data:
            prod, _ = Product.objects.get_or_create(
                name=name,
                defaults={
                    "category": categories[cat_slug],
                    "description": f"High-quality {name.lower()} built for daily use.",
                    "price": price,
                    "stock": stock,
                },
            )
            products[name] = prod

        # 3. Active Coupon
        Coupon.objects.get_or_create(
            code="WELCOME15",
            defaults={
                "discount_percent": 15,
                "is_active": True,
                "valid_until": timezone.now() + timedelta(days=30),
            },
        )

        # 4. Demo Users (to power collaborative filtering)
        demo_users = {}
        for username in ["alice", "bob", "charlie"]:
            user, created = User.objects.get_or_create(
                username=username, defaults={"email": f"{username}@example.com"}
            )
            if created:
                user.set_password("DemoPass123!")
                user.save()
            demo_users[username] = user

        # 5. Sample Interactions (creates overlapping buyer patterns for cosine similarity)
        interactions_data = [
            ("alice", "Mechanical Gaming Keyboard", "PURCHASE"),
            ("alice", "Ergonomic Wireless Mouse", "PURCHASE"),
            ("alice", "USB-C Multiport Hub", "CART"),
            ("bob", "Mechanical Gaming Keyboard", "PURCHASE"),
            ("bob", "Ergonomic Wireless Mouse", "CART"),
            ("bob", "4K Ultra-Wide Monitor", "PURCHASE"),
            ("charlie", "Laptop Cooling Stand", "PURCHASE"),
            ("charlie", "LED Desk Lamp", "PURCHASE"),
            ("charlie", "USB-C Multiport Hub", "VIEW"),
        ]
        for username, prod_name, interaction_type in interactions_data:
            UserInteraction.objects.get_or_create(
                user=demo_users[username],
                product=products[prod_name],
                interaction_type=interaction_type,
            )

        self.stdout.write(self.style.SUCCESS("Database seeded successfully!"))
