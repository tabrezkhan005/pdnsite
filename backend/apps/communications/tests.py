from unittest.mock import patch

import pytest

from apps.accounts.models import GuardianProfile, User
from apps.communications.clients import NotificationClientError
from apps.communications.models import (
    Message,
    MessageTemplate,
    SuppressionEntry,
)
from apps.communications.services import notify


@pytest.fixture
def recipient_setup(db):
    user = User.objects.create_user(username="testuser", phone="+919876543210", email="test@example.com", password="pwd")
    guardian = GuardianProfile.objects.create(user=user)
    return user, guardian

@pytest.fixture
def templates_setup(db):
    wa_tmpl = MessageTemplate.objects.create(
        key="test_event", channel=MessageTemplate.Channel.WHATSAPP,
        category=MessageTemplate.Category.UTILITY, approval_status=MessageTemplate.ApprovalStatus.APPROVED
    )
    email_tmpl = MessageTemplate.objects.create(
        key="test_event", channel=MessageTemplate.Channel.EMAIL,
        category=MessageTemplate.Category.UTILITY, approval_status=MessageTemplate.ApprovalStatus.APPROVED
    )
    return wa_tmpl, email_tmpl

@pytest.mark.django_db
def test_idempotency(recipient_setup, templates_setup):
    user, guardian = recipient_setup

    # Send first time
    msg1 = notify("test_event", user, None, {"var": "1"}, Message.Category.TRANSACTIONAL, "idem_123")
    assert msg1.status == Message.Status.QUEUED

    # Send second time with same idempotency_key
    msg2 = notify("test_event", user, None, {"var": "2"}, Message.Category.TRANSACTIONAL, "idem_123")
    assert msg1.id == msg2.id # should return the exact same object, not a new one
    assert Message.objects.count() == 1

@pytest.mark.django_db
def test_suppression_rules(recipient_setup, templates_setup):
    user, guardian = recipient_setup

    # Add suppression entry
    SuppressionEntry.objects.create(
        recipient_value=user.phone,
        channel=MessageTemplate.Channel.WHATSAPP,
        reason=SuppressionEntry.Reason.OPTED_OUT
    )

    msg = notify("test_event", user, None, {}, Message.Category.TRANSACTIONAL, "suppressed_123")
    assert msg.status == Message.Status.SUPPRESSED

@pytest.mark.django_db
def test_email_fallback_on_permanent_failure(recipient_setup, templates_setup):
    user, guardian = recipient_setup

    msg = notify("test_event", user, None, {}, Message.Category.TRANSACTIONAL, "fallback_123")

    with patch("apps.communications.tasks.get_whatsapp_client") as mock_get_client:
        mock_client = mock_get_client.return_value
        # Raise permanent error
        mock_client.send_template.side_effect = NotificationClientError("Bad number", is_transient=False, provider_error_code=100)

        from apps.communications.tasks import send_message_task
        send_message_task(msg.id)

    msg.refresh_from_db()
    assert msg.status == Message.Status.FAILED
    assert msg.error_code == "100"

    # Fallback should have been created
    fallback = Message.objects.get(fallback_of=msg)
    assert fallback.channel == MessageTemplate.Channel.EMAIL
    assert fallback.status == Message.Status.QUEUED

@pytest.mark.django_db
def test_quiet_hours_delay(recipient_setup, templates_setup):
    user, guardian = recipient_setup

    # ANNOUNCEMENTS category is subject to quiet hours and defaults to True in preferences
    msg = notify("test_event", user, None, {}, Message.Category.ANNOUNCEMENTS, "quiet_123")

    with patch("apps.communications.services.is_in_quiet_hours") as mock_quiet:
        mock_quiet.return_value = True

        with patch("apps.communications.tasks.send_message_task.retry") as mock_retry:
            from apps.communications.tasks import send_message_task
            send_message_task(msg.id)

            # Should have called retry to delay to 7 AM
            mock_retry.assert_called_once()

@pytest.mark.django_db
def test_otp_redaction(recipient_setup):
    user, guardian = recipient_setup

    wa_tmpl = MessageTemplate.objects.create(
        key="otp_delivery", channel=MessageTemplate.Channel.WHATSAPP,
        category=MessageTemplate.Category.AUTHENTICATION, approval_status=MessageTemplate.ApprovalStatus.APPROVED
    )

    from apps.accounts.otp import WhatsAppOTPDelivery
    delivery = WhatsAppOTPDelivery()

    with patch("apps.communications.services.send_message_task.delay"):
        delivery.send_otp(user.phone, "123456")

    msg = Message.objects.get(template_key="otp_delivery")
    assert "123456" not in str(msg.variables)
    assert msg.variables == {}

    from django.core.cache import cache
    sensitive = cache.get(f"sensitive_vars_{msg.id}")
    assert sensitive == {"1": "123456"}
