"""Helpers for django-environ loading and production boot validation."""

from __future__ import annotations

import os
from pathlib import Path

from django.core.exceptions import ImproperlyConfigured


def should_read_dotenv(settings_module: str | None = None, *, env_file_exists: bool) -> bool:
    """
    Production must never silently load backend/.env.
    Local/dev may load it when the file exists.
    Override with DJANGO_READ_DOTENV=0|1 when needed.
    """
    explicit = os.environ.get("DJANGO_READ_DOTENV")
    if explicit is not None:
        return explicit.strip().lower() in ("1", "true", "yes", "on")

    module = settings_module or os.environ.get("DJANGO_SETTINGS_MODULE", "")
    if module.endswith("production"):
        return False
    return env_file_exists


def validate_production_settings(
    *,
    secret_key: str,
    use_fake_payment_gateway: bool,
    use_fake_communications: bool,
    razorpay_key_id: str,
    razorpay_key_secret: str,
    razorpay_webhook_secret: str,
    whatsapp_token: str,
    whatsapp_phone_number_id: str,
    whatsapp_app_secret: str,
    whatsapp_verify_token: str,
    frontend_url: str,
    ip_hash_key: str = "",
) -> None:
    """Raise ImproperlyConfigured if production would boot unsafely."""
    # Allow image builds / collectstatic without full secrets.
    if os.environ.get("PDN_SKIP_PRODUCTION_CHECKS", "").strip().lower() in (
        "1",
        "true",
        "yes",
        "on",
    ):
        return

    required = {
        "DJANGO_SECRET_KEY": secret_key,
        "RAZORPAY_KEY_ID": razorpay_key_id,
        "RAZORPAY_KEY_SECRET": razorpay_key_secret,
        "RAZORPAY_WEBHOOK_SECRET": razorpay_webhook_secret,
        "WHATSAPP_TOKEN": whatsapp_token,
        "WHATSAPP_PHONE_NUMBER_ID": whatsapp_phone_number_id,
        "WHATSAPP_APP_SECRET": whatsapp_app_secret,
        "WHATSAPP_VERIFY_TOKEN": whatsapp_verify_token,
        "FRONTEND_URL": frontend_url,
        "IP_HASH_KEY": ip_hash_key,
    }
    missing = [name for name, value in required.items() if not (value or "").strip()]
    if missing:
        raise ImproperlyConfigured(
            "Production settings refuse to boot with empty required secrets: "
            + ", ".join(missing)
        )

    if use_fake_payment_gateway:
        raise ImproperlyConfigured(
            "USE_FAKE_PAYMENT_GATEWAY must be false in production"
        )
    if use_fake_communications:
        raise ImproperlyConfigured(
            "USE_FAKE_COMMUNICATIONS must be false in production"
        )

    placeholders = ("change-me", "collectstatic-placeholder", "docker-compose-dev-secret")
    sk = secret_key.strip().lower()
    if any(p in sk for p in placeholders) or len(secret_key.strip()) < 32:
        raise ImproperlyConfigured(
            "DJANGO_SECRET_KEY is missing, too short, or still a development placeholder"
        )

    # IP_HASH_KEY must be a dedicated secret — never equal to DJANGO_SECRET_KEY.
    ipk = (ip_hash_key or "").strip()
    if ipk and ipk == secret_key.strip():
        raise ImproperlyConfigured(
            "IP_HASH_KEY must not reuse DJANGO_SECRET_KEY; use a dedicated secret"
        )
    if ipk and len(ipk) < 32:
        raise ImproperlyConfigured("IP_HASH_KEY is too short (minimum 32 characters)")


def dotenv_path(base_dir: Path) -> Path:
    return base_dir / ".env"
