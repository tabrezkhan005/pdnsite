from rest_framework import mixins, permissions, viewsets

from .models import AdmissionEnquiry, ContactMessage
from .serializers import AdmissionEnquirySerializer, ContactMessageSerializer


class AdmissionEnquiryViewSet(mixins.CreateModelMixin, viewsets.GenericViewSet):
    """
    Public API to submit admission enquiries.
    """
    queryset = AdmissionEnquiry.objects.all()
    serializer_class = AdmissionEnquirySerializer
    permission_classes = [permissions.AllowAny]
    # Note: Throttle classes should be added here to prevent spam

class ContactMessageViewSet(mixins.CreateModelMixin, viewsets.GenericViewSet):
    """
    Public API to submit contact messages.
    """
    queryset = ContactMessage.objects.all()
    serializer_class = ContactMessageSerializer
    permission_classes = [permissions.AllowAny]
    # Note: Throttle classes should be added here to prevent spam

from django.core.signing import BadSignature, Signer
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.academics.models import ClassSession
from apps.accounts.models import StudentProfile
from apps.attendance.services import join_session


class TrackedJoinLinkView(APIView):
    """
    POST /api/v1/communications/join-link/
    Body: {"token": "..."}
    Verifies the token, logs the session join, and returns the meeting URL.
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        token = request.data.get("token")
        if not token:
            return Response({"detail": "Token is required."}, status=status.HTTP_400_BAD_REQUEST)

        signer = Signer(salt="class_join_link")
        try:
            payload = signer.unsign(token)
            session_id, student_id = payload.split(":")
        except (BadSignature, ValueError):
            return Response({"detail": "Invalid or expired join token."}, status=status.HTTP_400_BAD_REQUEST)

        user = request.user

        # Verify student belongs to this user (guardian)
        from apps.accounts.scopes import scope_students
        student = get_object_or_404(scope_students(StudentProfile.objects.all(), user), id=student_id)
        session = get_object_or_404(ClassSession, id=session_id)

        try:
            url = join_session(
                session=session,
                student=student,
                ip_address=request.META.get('REMOTE_ADDR'),
                user_agent=request.META.get('HTTP_USER_AGENT', ''),
                actor=user
            )

            # Since join_session was called via a tracked link, we can record a metric here if needed.
            # Currently join_session handles the Attendance and SessionJoin creation.
            return Response({"meeting_url": url})
        except ValueError as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)

from rest_framework.decorators import action

from .models import Broadcast
from .services_broadcast import cancel_broadcast, confirm_broadcast, preview_broadcast


class BroadcastViewSet(viewsets.ModelViewSet):
    """
    API for managing broadcasts.
    """
    queryset = Broadcast.objects.all()
    permission_classes = [permissions.IsAdminUser]

    from .serializers import BroadcastSerializer
    serializer_class = BroadcastSerializer

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(detail=True, methods=['post'])
    def preview(self, request, pk=None):
        try:
            broadcast = preview_broadcast(pk)
            return Response({
                "status": broadcast.status,
                "preview_count": broadcast.preview_count,
                "preview_cost_paise": broadcast.preview_cost_paise
            })
        except Exception as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'])
    def confirm(self, request, pk=None):
        try:
            broadcast = confirm_broadcast(pk)
            return Response({"status": broadcast.status})
        except ValueError as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        try:
            broadcast = cancel_broadcast(pk)
            return Response({"status": broadcast.status})
        except Exception as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)

from rest_framework import serializers

from .models import NotificationPreference


class NotificationPreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = NotificationPreference
        fields = [
            'whatsapp_transactional', 'whatsapp_reminders', 'whatsapp_announcements', 'whatsapp_marketing',
            'email_transactional', 'email_reminders', 'email_announcements', 'email_marketing'
        ]

class NotificationPreferenceView(APIView):
    """
    GET /api/v1/communications/preferences/
    PATCH /api/v1/communications/preferences/
    Allows a guardian to view and update their notification preferences.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        guardian = getattr(self.request.user, 'guardian_profile', None)
        if not guardian:
            return None
        pref, _ = NotificationPreference.objects.get_or_create(guardian=guardian)
        return pref

    def get(self, request):
        pref = self.get_object()
        if not pref:
            return Response({"detail": "Not a guardian."}, status=status.HTTP_403_FORBIDDEN)

        serializer = NotificationPreferenceSerializer(pref)
        return Response(serializer.data)

    def patch(self, request):
        pref = self.get_object()
        if not pref:
            return Response({"detail": "Not a guardian."}, status=status.HTTP_403_FORBIDDEN)

        serializer = NotificationPreferenceSerializer(pref, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
