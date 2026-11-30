from rest_framework import serializers

from .models import Event, GalleryCategory, GalleryItem, Page, Testimonial

PUBLIC_TESTIMONIAL_FIELDS = (
    "id",
    "display_name",
    "course_name",
    "text",
    "video_url",
    "image",
    "rating",
    "display_order",
)

PUBLIC_GALLERY_FIELDS = (
    "id",
    "title",
    "image",
    "description",
    "display_order",
    "category",
    "event",
    "alt_text",
    "credit",
)

PUBLIC_EVENT_FIELDS = (
    "id",
    "title",
    "slug",
    "description",
    "start_date",
    "end_date",
    "location",
    "image",
    "alt_text",
    "credit",
)


class PageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Page
        fields = ["id", "title", "slug", "content"]


class GalleryCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = GalleryCategory
        fields = ["id", "slug", "name", "display_order"]


class GalleryCategoryNestedSerializer(serializers.ModelSerializer):
    class Meta:
        model = GalleryCategory
        fields = ["slug", "name"]


class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = list(PUBLIC_EVENT_FIELDS)


class GalleryItemSerializer(serializers.ModelSerializer):
    category = GalleryCategoryNestedSerializer(read_only=True)
    event = serializers.SlugRelatedField(slug_field="slug", read_only=True)

    class Meta:
        model = GalleryItem
        fields = list(PUBLIC_GALLERY_FIELDS)


class TestimonialSerializer(serializers.ModelSerializer):
    class Meta:
        model = Testimonial
        fields = list(PUBLIC_TESTIMONIAL_FIELDS)
