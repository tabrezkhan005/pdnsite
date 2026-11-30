from django.conf import settings
from django.utils import timezone
from rest_framework import serializers

from .consent import get_client_ip, hash_client_ip
from .models import AdmissionEnquiry, Broadcast, ContactMessage, MessageTemplate


def _apply_public_consent(validated_data: dict, request) -> dict:
    """Strip client consent flags; set server-authoritative consent fields."""
    consent = validated_data.pop("consent_given", None)
    if consent is not True:
        raise serializers.ValidationError(
            {"consent_given": "Consent is required to submit this form."}
        )
    validated_data["consent_given"] = True
    validated_data["consent_given_at"] = timezone.now()
    validated_data["consent_text_version"] = getattr(
        settings, "PUBLIC_CONSENT_TEXT_VERSION", "consent-2026-11-30"
    )
    validated_data["privacy_policy_version"] = getattr(
        settings, "PUBLIC_PRIVACY_POLICY_VERSION", "privacy-2026-11-30"
    )
    validated_data["consent_ip_hash"] = hash_client_ip(get_client_ip(request))
    return validated_data


class AdmissionEnquirySerializer(serializers.ModelSerializer):
    # Honeypot — not a model field; bots that fill it are silently dropped.
    website = serializers.CharField(
        required=False, allow_blank=True, write_only=True, default=""
    )
    consent_given = serializers.BooleanField(write_only=True)

    class Meta:
        model = AdmissionEnquiry
        fields = [
            "student_name",
            "parent_name",
            "email",
            "phone",
            "course_interest",
            "message",
            "website",
            "consent_given",
        ]

    def create(self, validated_data):
        if validated_data.pop("website", ""):
            validated_data.pop("consent_given", None)
            return AdmissionEnquiry()
        request = self.context.get("request")
        validated_data = _apply_public_consent(validated_data, request)
        return super().create(validated_data)


class ContactMessageSerializer(serializers.ModelSerializer):
    website = serializers.CharField(
        required=False, allow_blank=True, write_only=True, default=""
    )
    consent_given = serializers.BooleanField(write_only=True)

    class Meta:
        model = ContactMessage
        fields = [
            "name",
            "email",
            "phone",
            "subject",
            "message",
            "website",
            "consent_given",
        ]

    def create(self, validated_data):
        if validated_data.pop("website", ""):
            validated_data.pop("consent_given", None)
            return ContactMessage()
        request = self.context.get("request")
        validated_data = _apply_public_consent(validated_data, request)
        return super().create(validated_data)


class MessageTemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = MessageTemplate
        fields = [
            "id",
            "key",
            "channel",
            "category",
            "approval_status",
            "is_active",
            "body_preview",
        ]


class BroadcastSerializer(serializers.ModelSerializer):
    template_key = serializers.CharField(source="template.key", read_only=True)

    class Meta:
        model = Broadcast
        fields = [
            "id",
            "name",
            "template",
            "template_key",
            "audience_filter",
            "status",
            "preview_count",
            "preview_cost_paise",
            "sent_count",
            "failed_count",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "status",
            "preview_count",
            "preview_cost_paise",
            "sent_count",
            "failed_count",
            "created_at",
            "template_key",
        ]
