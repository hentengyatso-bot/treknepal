from django.contrib import admin
from django.db.models import Avg, Count
from django.utils.html import format_html

from .models import Trek, Review


class ReviewInline(admin.TabularInline):
    model = Review
    extra = 0
    fields = ["user", "rating", "comment", "created_at"]
    readonly_fields = ["created_at"]
    raw_id_fields = ["user"]
    show_change_link = True


@admin.register(Trek)
class TrekAdmin(admin.ModelAdmin):
    list_display = [
        "thumbnail", "name", "region", "difficulty",
        "duration_days", "max_altitude_m", "rating", "review_count",
    ]
    list_display_links = ["thumbnail", "name"]
    list_filter = ["difficulty", "region"]
    search_fields = ["name", "region", "description"]
    prepopulated_fields = {"slug": ("name",)}
    readonly_fields = ["image_preview", "created_at"]
    inlines = [ReviewInline]
    list_per_page = 20
    fieldsets = (
        ("Basics", {"fields": ("name", "slug", "region", "difficulty")}),
        ("Trek details", {"fields": ("duration_days", "max_altitude_m", "best_season")}),
        ("Content", {"fields": ("description", "cover_image", "image_preview")}),
        ("Info", {"fields": ("created_at",), "classes": ("collapse",)}),
    )

    def get_queryset(self, request):
        return super().get_queryset(request).annotate(
            avg_rating=Avg("reviews__rating"),
            review_total=Count("reviews"),
        )

    @admin.display(description="Image")
    def thumbnail(self, obj):
        if obj.cover_image:
            return format_html(
                '<img src="{}" style="height:40px;width:64px;object-fit:cover;border-radius:4px">',
                obj.cover_image.url,
            )
        return "-"

    @admin.display(description="Current image")
    def image_preview(self, obj):
        if obj and obj.cover_image:
            return format_html(
                '<img src="{}" style="max-height:200px;border-radius:8px">',
                obj.cover_image.url,
            )
        return "No image uploaded yet"

    @admin.display(description="Avg rating", ordering="avg_rating")
    def rating(self, obj):
        return round(obj.avg_rating, 1) if obj.avg_rating else "-"

    @admin.display(description="Reviews", ordering="review_total")
    def review_count(self, obj):
        return obj.review_total


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ["trek", "user", "rating", "created_at"]
    list_filter = ["rating", "trek"]
    search_fields = ["trek__name", "user__username", "comment"]
    raw_id_fields = ["user"]
    list_select_related = ["trek", "user"]