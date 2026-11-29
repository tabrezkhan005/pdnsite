"""
Local development settings.

Extends base.py with development-friendly defaults.
Fake payment/communications gateways default ON for local safety.
"""

from .base import *  # noqa: F401, F403
from .base import env

# ---------------------------------------------------------------------------
# Debug
# ---------------------------------------------------------------------------
DEBUG = env("DJANGO_DEBUG", default=True)

# ---------------------------------------------------------------------------
# Hosts
# ---------------------------------------------------------------------------
ALLOWED_HOSTS = env("DJANGO_ALLOWED_HOSTS", default=["localhost", "127.0.0.1", "0.0.0.0"])

# ---------------------------------------------------------------------------
# Email (console backend for local dev unless overridden)
# ---------------------------------------------------------------------------
EMAIL_BACKEND = env(
    "EMAIL_BACKEND", default="django.core.mail.backends.console.EmailBackend"
)

# ---------------------------------------------------------------------------
# Fake providers — default true locally so no live API calls
# ---------------------------------------------------------------------------
USE_FAKE_PAYMENT_GATEWAY = env("USE_FAKE_PAYMENT_GATEWAY", default=True)
USE_FAKE_COMMUNICATIONS = env("USE_FAKE_COMMUNICATIONS", default=True)

# ---------------------------------------------------------------------------
# Static files — simpler storage for dev
# ---------------------------------------------------------------------------
STORAGES = {
    "staticfiles": {
        "BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage",
    },
    "default": {
        "BACKEND": "django.core.files.storage.FileSystemStorage",
    },
}

# ---------------------------------------------------------------------------
# Throttle rates — relaxed for development
# ---------------------------------------------------------------------------
REST_FRAMEWORK["DEFAULT_THROTTLE_RATES"].update(  # noqa: F405
    {
        "anon": "600/minute",
        "user": "1200/minute",
        # Keep dedicated public-form scopes tight even in local/dev.
        "enquiry": "10/hour",
        "contact": "10/hour",
    }
)
