from rest_framework import serializers

from .models import Branch, Course, Faculty


class BranchSerializer(serializers.ModelSerializer):
    class Meta:
        model = Branch
        fields = ["id", "name", "slug", "address", "phone", "email", "map_url", "display_order"]


class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = [
            "id",
            "title",
            "slug",
            "description",
            "short_description",
            "duration",
            "monthly_fee",
            "image",
            "display_order",
        ]


class FacultySerializer(serializers.ModelSerializer):
    class Meta:
        model = Faculty
        fields = ["id", "name", "role", "bio", "image", "display_order"]


class IssueCertificateSerializer(serializers.Serializer):
    student_id = serializers.UUIDField()
    course_id = serializers.UUIDField()
    level_id = serializers.UUIDField(required=False, allow_null=True)


class IssueCertificateResponseSerializer(serializers.Serializer):
    id = serializers.UUIDField()
    certificate_number = serializers.CharField()
    pdf_url = serializers.URLField(allow_null=True)


class PublicCertificateSerializer(serializers.Serializer):
    certificate_type = serializers.CharField(allow_null=True)
    title = serializers.CharField(allow_null=True)
    issue_date = serializers.DateField(allow_null=True)
    school_name = serializers.CharField()
    status = serializers.CharField()
    student_name = serializers.CharField(required=False)
    certificate_number = serializers.CharField(required=False, allow_null=True)


class LegacyCertificateCodeQuerySerializer(serializers.Serializer):
    code = serializers.CharField(required=True)
