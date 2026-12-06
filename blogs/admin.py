from django.contrib import admin, messages
from django.db.models import Count
from django.utils.html import format_html

from .models import Category, Post, Comment


class CommentInline(admin.TabularInline):
    model = Comment
    extra = 0
    fields = ["user", "body", "is_approved", "created_at"]
    readonly_fields = ["created_at"]
    raw_id_fields = ["user"]
    show_change_link = True


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ["name", "slug", "post_count"]
    search_fields = ["name"]
    prepopulated_fields = {"slug": ("name",)}

    def get_queryset(self, request):
        return super().get_queryset(request).annotate(post_total=Count("posts"))

    @admin.display(description="Posts", ordering="post_total")
    def post_count(self, obj):
        return obj.post_total


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = [
        "thumbnail", "title", "author", "category", "trek",
        "status", "published_at", "comment_count",
    ]
    list_display_links = ["thumbnail", "title"]
    list_editable = ["status"]
    list_filter = ["status", "category"]
    search_fields = ["title", "body", "tags"]
    prepopulated_fields = {"slug": ("title",)}
    autocomplete_fields = ["category", "trek"]
    readonly_fields = ["image_preview", "created_at"]
    date_hierarchy = "published_at"
    inlines = [CommentInline]
    actions = ["make_published", "make_draft"]
    list_per_page = 20
    fieldsets = (
        ("Content", {"fields": ("title", "slug", "body")}),
        ("Organisation", {"fields": ("category", "trek", "tags")}),
        ("Publishing", {"fields": ("author", "status", "published_at")}),
        ("Image", {"fields": ("cover_image", "image_preview")}),
        ("Info", {"fields": ("created_at",), "classes": ("collapse",)}),
    )

    def get_queryset(self, request):
        return super().get_queryset(request).annotate(comment_total=Count("comments"))

    def get_changeform_initial_data(self, request):
        # pre-fill the author with whoever is logged in
        return {"author": request.user.pk}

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

    @admin.display(description="Comments", ordering="comment_total")
    def comment_count(self, obj):
        return obj.comment_total

    @admin.action(description="Publish selected posts")
    def make_published(self, request, queryset):
        count = 0
        for post in queryset.exclude(status="published"):
            post.status = "published"
            post.save()  # save() also fills in the published date
            count += 1
        self.message_user(request, f"{count} post(s) published.", messages.SUCCESS)

    @admin.action(description="Move selected posts to draft")
    def make_draft(self, request, queryset):
        count = queryset.update(status="draft")
        self.message_user(request, f"{count} post(s) moved to draft.", messages.SUCCESS)


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ["short_body", "user", "post", "is_approved", "created_at"]
    list_editable = ["is_approved"]
    list_filter = ["is_approved", "created_at"]
    search_fields = ["body", "user__username", "post__title"]
    raw_id_fields = ["user", "post"]
    date_hierarchy = "created_at"
    list_select_related = ["user", "post"]
    actions = ["approve_comments", "unapprove_comments"]

    @admin.display(description="Comment")
    def short_body(self, obj):
        return obj.body[:60] + ("..." if len(obj.body) > 60 else "")

    @admin.action(description="Approve selected comments")
    def approve_comments(self, request, queryset):
        count = queryset.update(is_approved=True)
        self.message_user(request, f"{count} comment(s) approved.", messages.SUCCESS)

    @admin.action(description="Unapprove selected comments")
    def unapprove_comments(self, request, queryset):
        count = queryset.update(is_approved=False)
        self.message_user(request, f"{count} comment(s) unapproved.", messages.SUCCESS)