import django_filters
from django.db.models import Count, Q
from rest_framework import viewsets, status, mixins
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from rest_framework.response import Response
from treks.permissions import IsStaffOrReadOnly, IsOwnerOrReadOnly
from .models import Category, Post, Comment
from .serializers import CategorySerializer, PostSerializer, CommentSerializer


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsStaffOrReadOnly]
    lookup_field = "slug"
    pagination_class = None


class PostFilter(django_filters.FilterSet):
    category = django_filters.CharFilter(field_name="category__slug")
    trek = django_filters.CharFilter(field_name="trek__slug")

    class Meta:
        model = Post
        fields = ["category", "trek"]


class PostViewSet(viewsets.ModelViewSet):
    serializer_class = PostSerializer
    permission_classes = [IsStaffOrReadOnly]
    lookup_field = "slug"
    filterset_class = PostFilter
    search_fields = ["title", "body", "tags"]
    ordering_fields = ["published_at"]

    def get_queryset(self):
        qs = Post.objects.select_related("category", "author", "trek").annotate(
            comment_count=Count("comments", filter=Q(comments__is_approved=True))
        ).order_by("-published_at", "-id")
        if not self.request.user.is_staff:
            qs = qs.filter(status="published")
        return qs

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    @action(detail=True, methods=["get", "post"],
            permission_classes=[IsAuthenticatedOrReadOnly])
    def comments(self, request, slug=None):
        post = self.get_object()
        if request.method == "GET":
            comments = post.comments.order_by("-created_at")
            if not request.user.is_staff:
                comments = comments.filter(is_approved=True)
            page = self.paginate_queryset(comments)
            return self.get_paginated_response(CommentSerializer(page, many=True).data)

        serializer = CommentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(post=post, user=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class CommentViewSet(mixins.RetrieveModelMixin, mixins.UpdateModelMixin,
                    mixins.DestroyModelMixin, viewsets.GenericViewSet):
    serializer_class = CommentSerializer
    permission_classes = [IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]

    def get_queryset(self):
        qs = Comment.objects.select_related("user")
        user = self.request.user
        if user.is_staff:
            return qs
        if user.is_authenticated:
            return qs.filter(Q(is_approved=True) | Q(user=user))
        return qs.filter(is_approved=True)