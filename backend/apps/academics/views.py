import uuid

from django.conf import settings
from rest_framework import permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsAdmin

from .models import Branch, Certificate, Course, Faculty
from .serializers import BranchSerializer, CourseSerializer, FacultySerializer


def _public_certificate_payload(cert=None):
    school_name = getattr(settings, "SCHOOL_NAME", "Perin Devi Natyalayam")
    show_name = getattr(settings, "CERTIFICATE_PUBLIC_SHOW_STUDENT_NAME", False)
    if cert is None:
        data = {
            "certificate_type": None,
            "title": None,
            "issue_date": None,
            "school_name": school_name,
            "status": "INVALID",
        }
    else:
        data = {
            "certificate_type": "COURSE",
            "title": cert.course.title,
            "issue_date": cert.issue_date,
            "school_name": school_name,
            "status": "VERIFIED",
        }
        if show_name:
            data["student_name"] = cert.student.full_name
    return data


def _noindex_response(data, status_code=200):
    resp = Response(data, status=status_code)
    resp["X-Robots-Tag"] = "noindex, nofollow"
    return resp


class BranchViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Public API to list and retrieve active branches.
    """

    queryset = Branch.objects.filter(is_active=True)
    serializer_class = BranchSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = "slug"


class CourseViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Public API to list and retrieve active courses.
    """

    queryset = Course.objects.filter(is_active=True)
    serializer_class = CourseSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = "slug"


class FacultyViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Public API to list and retrieve active faculty members.
    """

    queryset = Faculty.objects.filter(is_active=True)
    serializer_class = FacultySerializer
    permission_classes = [permissions.AllowAny]


class PublicCertificateVerificationView(APIView):
    """
    Public API to verify a certificate by its UUID.
    No student name by default; identical envelope for unknown tokens.
    """

    permission_classes = [permissions.AllowAny]

    def get(self, request, certificate_id):
        try:
            uuid.UUID(str(certificate_id), version=4)
        except ValueError:
            return _noindex_response(_public_certificate_payload(None))

        cert = Certificate.objects.filter(id=certificate_id).select_related("course", "student").first()
        return _noindex_response(_public_certificate_payload(cert))


class IssueCertificateView(APIView):
    """
    POST /api/academics/certificates/issue/
    Body: {"student_id": "...", "course_id": "...", "level_id": "..."}
    Requires ADMIN role (not Django is_staff).
    """

    permission_classes = [IsAdmin]

    def post(self, request):
        student_id = request.data.get("student_id")
        course_id = request.data.get("course_id")
        level_id = request.data.get("level_id")

        if not student_id or not course_id:
            return Response(
                {"detail": "student_id and course_id are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            from .services_certificates import issue_certificate

            cert = issue_certificate(student_id, course_id, level_id, issuer=request.user)
            return Response(
                {
                    "id": str(cert.id),
                    "pdf_url": request.build_absolute_uri(cert.pdf_file.url)
                    if cert.pdf_file
                    else None,
                },
                status=status.HTTP_201_CREATED,
            )
        except Exception as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
