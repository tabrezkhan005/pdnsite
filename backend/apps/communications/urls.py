from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AdmissionEnquiryViewSet,
    BroadcastViewSet,
    ContactMessageViewSet,
    NotificationPreferenceView,
    TrackedJoinLinkView,
)
from .webhooks import whatsapp_webhook

router = DefaultRouter()
router.register(r"enquiries", AdmissionEnquiryViewSet, basename="enquiry")
router.register(r"contact", ContactMessageViewSet, basename="contact")
router.register(r"broadcasts", BroadcastViewSet, basename="broadcast")

urlpatterns = [
    path("whatsapp/webhook/", whatsapp_webhook, name="whatsapp-webhook"),
    # django-anymail ESP webhooks (Amazon SES SNS → tracking signals)
    path("anymail/", include("anymail.urls")),
    path("join-link/", TrackedJoinLinkView.as_view(), name="tracked-join-link"),
    path("preferences/", NotificationPreferenceView.as_view(), name="notification-preferences"),
    path("", include(router.urls)),
]
