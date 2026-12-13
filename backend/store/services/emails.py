import logging
from django.conf import settings
from django.core.mail import EmailMultiAlternatives
from django.template.loader import render_to_string

logger = logging.getLogger(__name__)


def send_welcome_email(user) -> bool:
    """
    Send a branded welcome email (plain-text + HTML) to a newly registered user.
    Wrapped in try/except so SMTP or network failures never block registration.
    """
    recipient = (getattr(user, "email", "") or "").strip()
    if not recipient:
        return False

    display_name = (getattr(user, "first_name", "") or user.username).strip()
    frontend_url = getattr(
        settings, "FRONTEND_URL", "https://shopsmart-ai-9os.pages.dev"
    ).rstrip("/")
    context = {
        "user": user,
        "username": display_name,
        "frontend_url": frontend_url,
    }

    subject = "Welcome to ShopSmart — Your Personalized Storefront Is Ready!"

    try:
        text_body = render_to_string("emails/welcome_email.txt", context)
        html_body = render_to_string("emails/welcome_email.html", context)

        message = EmailMultiAlternatives(
            subject=subject,
            body=text_body,
            from_email=settings.DEFAULT_FROM_EMAIL,
            to=[recipient],
        )
        message.attach_alternative(html_body, "text/html")
        message.send(fail_silently=False)
        return True
    except Exception:
        logger.exception("Failed to send welcome email to %s", recipient)
        return False
