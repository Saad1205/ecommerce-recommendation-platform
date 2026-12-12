import uuid
from decimal import Decimal, ROUND_HALF_UP
from django.conf import settings
import stripe


def create_payment_intent(amount: Decimal, currency: str = "usd", metadata: dict | None = None) -> dict:
    """
    Create a Stripe PaymentIntent in Test Mode when STRIPE_SECRET_KEY is configured.
    Falls back cleanly to a simulated test-mode payment intent when Stripe keys are not set.
    """
    normalized_amount = amount.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)
    amount_cents = max(int(normalized_amount * 100), 50)

    if settings.STRIPE_SECRET_KEY:
        stripe.api_key = settings.STRIPE_SECRET_KEY
        intent = stripe.PaymentIntent.create(
            amount=amount_cents,
            currency=currency,
            automatic_payment_methods={"enabled": True},
            metadata=metadata or {},
        )
        return {
            "mode": "stripe",
            "payment_intent_id": intent.id,
            "client_secret": intent.client_secret,
            "amount": f"{normalized_amount:.2f}",
            "currency": currency,
            "publishable_key": settings.STRIPE_PUBLISHABLE_KEY,
        }

    # Simulated test-mode fallback for local dev / CI without Stripe keys
    mock_id = f"pi_mock_{uuid.uuid4().hex[:16]}"
    return {
        "mode": "mock",
        "payment_intent_id": mock_id,
        "client_secret": f"{mock_id}_secret_{uuid.uuid4().hex[:16]}",
        "amount": f"{normalized_amount:.2f}",
        "currency": currency,
        "publishable_key": "",
    }
