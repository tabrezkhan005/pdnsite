from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import AdmissionEnquiryViewSet, BroadcastViewSet, ContactMessageViewSet

router = DefaultRouter()
router.register(r'enquiries', AdmissionEnquiryViewSet, basename="enquiry")
router.register(r'contact', ContactMessageViewSet, basename="contact")
router.register(r'broadcasts', BroadcastViewSet, basename="broadcast")

from .views import TrackedJoinLinkView, NotificationPreferenceView
from .webhooks import whatsapp_webhook

urlpatterns = [
    path('whatsapp/webhook/', whatsapp_webhook, name="whatsapp-webhook"),
    path('join-link/', TrackedJoinLinkView.as_view(), name='tracked-join-link'),
    path('preferences/', NotificationPreferenceView.as_view(), name='notification-preferences'),
    path('', include(router.urls)),
]
