from rest_framework import serializers
from .models import Category, Post, Comment


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "slug"]
        read_only_fields = ["slug"]


class CommentSerializer(serializers.ModelSerializer):
    user = serializers.ReadOnlyField(source="user.username")

    class Meta:
        model = Comment
        fields = ["id", "user", "body", "created_at", "is_approved"]
        read_only_fields = ["is_approved"]


class PostSerializer(serializers.ModelSerializer):
    author = serializers.ReadOnlyField(source="author.username")
    category_name = serializers.StringRelatedField(source="category", read_only=True)
    trek_name = serializers.StringRelatedField(source="trek", read_only=True)
    trek_slug = serializers.SlugRelatedField(
        source="trek", slug_field="slug", read_only=True
    )
    comment_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Post
        fields = [
            "title", "slug", "body", "category", "category_name", "author",
            "trek", "trek_name", "trek_slug", "tags", "cover_image", "status",
            "published_at", "comment_count",
        ]
        read_only_fields = ["slug", "published_at"]