from rest_framework import permissions, viewsets

from .models import Event, GalleryCategory, GalleryItem, Page, Testimonial
from .publishing import (
    filter_public_events,
    filter_public_gallery,
    filter_public_testimonials,
)
from .serializers import (
    EventSerializer,
    GalleryCategorySerializer,
    GalleryItemSerializer,
    PageSerializer,
    TestimonialSerializer,
)


class PageViewSet(viewsets.ReadOnlyModelViewSet):
    """Public API to list and retrieve published pages."""

    queryset = Page.objects.filter(is_published=True)
    serializer_class = PageSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = "slug"


class EventViewSet(viewsets.ReadOnlyModelViewSet):
    """Public API to list and retrieve published events (consent-safe)."""

    queryset = Event.objects.none()
    serializer_class = EventSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = "slug"

    def get_queryset(self):
        return filter_public_events()


class GalleryCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """Active gallery categories for public filters."""

    serializer_class = GalleryCategorySerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = "slug"
    queryset = GalleryCategory.objects.filter(is_active=True).order_by(
        "display_order", "name"
    )


class GalleryItemViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Public gallery.

    Filters: ?category=<slug>&event=<event-slug>
    Ordering is stable: display_order, -created_at.
    Only original image URL is returned (no server-side variants).
    """

    queryset = GalleryItem.objects.none()
    serializer_class = GalleryItemSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = filter_public_gallery().select_related("category", "event")
        category = self.request.query_params.get("category")
        if category:
            qs = qs.filter(category__slug=category, category__is_active=True)
        event = self.request.query_params.get("event")
        if event:
            qs = qs.filter(event__slug=event)
        return qs


class TestimonialViewSet(viewsets.ReadOnlyModelViewSet):
    """Public testimonials — display_name only; never student_name."""

    queryset = Testimonial.objects.none()
    serializer_class = TestimonialSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return filter_public_testimonials()
