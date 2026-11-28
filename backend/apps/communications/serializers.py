from rest_framework import serializers

from .models import AdmissionEnquiry, Broadcast, ContactMessage


class AdmissionEnquirySerializer(serializers.ModelSerializer):
    class Meta:
        model = AdmissionEnquiry
        fields = [
            "student_name",
            "parent_name",
            "email",
            "phone",
            "course_interest",
            "message",
        ]


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ["name", "email", "phone", "subject", "message"]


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
