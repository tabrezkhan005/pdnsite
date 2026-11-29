from rest_framework import serializers

from .models import AdmissionEnquiry, Broadcast, ContactMessage


class AdmissionEnquirySerializer(serializers.ModelSerializer):
    # Honeypot — not a model field; bots that fill it are silently dropped.
    website = serializers.CharField(required=False, allow_blank=True, write_only=True, default="")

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
        ]

    def create(self, validated_data):
        if validated_data.pop("website", ""):
            return AdmissionEnquiry()
        return super().create(validated_data)


class ContactMessageSerializer(serializers.ModelSerializer):
    website = serializers.CharField(required=False, allow_blank=True, write_only=True, default="")

    class Meta:
        model = ContactMessage
        fields = ["name", "email", "phone", "subject", "message", "website"]

    def create(self, validated_data):
        if validated_data.pop("website", ""):
            return ContactMessage()
        return super().create(validated_data)


class BroadcastSerializer(serializers.ModelSerializer):
    class Meta:
        model = Broadcast
        fields = [
            "id",
            "name",
            "template",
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
        ]
