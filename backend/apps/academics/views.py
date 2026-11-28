import uuid

from django.shortcuts import get_object_or_404
from rest_framework import permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Branch, Certificate, Course, Faculty
from .serializers import BranchSerializer, CourseSerializer, FacultySerializer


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
    """

    permission_classes = [permissions.AllowAny]

    def get(self, request, certificate_id):
        try:
            uuid.UUID(certificate_id, version=4)
        except ValueError:
            return Response({"detail": "Invalid certificate ID format."}, status=400)

        cert = get_object_or_404(Certificate, id=certificate_id)

        data = {
            "id": str(cert.id),
            "student_name": cert.student.full_name,
            "course": cert.course.title,
            "level": cert.level.name if cert.level else None,
            "issue_date": cert.issue_date,
            "pdf_url": request.build_absolute_uri(cert.pdf_file.url) if cert.pdf_file else None,
            "status": "VERIFIED",
        }

        return Response(data)


class IssueCertificateView(APIView):
    """
    POST /api/academics/certificates/issue/
    Body: {"student_id": "...", "course_id": "...", "level_id": "..."}
    Requires Admin/Staff permissions.
    """

    permission_classes = [permissions.IsAdminUser]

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
