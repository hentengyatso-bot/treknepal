from django.db.models import Avg, Count
from rest_framework import viewsets, status, mixins
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from rest_framework.response import Response
from .models import Trek, Review
from .permissions import IsStaffOrReadOnly, IsOwnerOrReadOnly
from .serializers import TrekSerializer, ReviewSerializer


class TrekViewSet(viewsets.ModelViewSet):
    serializer_class = TrekSerializer
    permission_classes = [IsStaffOrReadOnly]
    lookup_field = "slug"
    filterset_fields = ["region", "difficulty"]
    search_fields = ["name", "region", "description"]
    ordering_fields = ["average_rating", "duration_days", "max_altitude_m"]

    def get_queryset(self):
        return Trek.objects.annotate(
            average_rating=Avg("reviews__rating"),
            review_count=Count("reviews"),
        ).order_by("name")

    @action(detail=True, methods=["get", "post"],
            permission_classes=[IsAuthenticatedOrReadOnly])
    def reviews(self, request, slug=None):
        trek = self.get_object()
        if request.method == "GET":
            page = self.paginate_queryset(trek.reviews.all())
            return self.get_paginated_response(ReviewSerializer(page, many=True).data)

        if Review.objects.filter(trek=trek, user=request.user).exists():
            return Response({"detail": "You already reviewed this trek."},
                            status=status.HTTP_400_BAD_REQUEST)
        serializer = ReviewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(trek=trek, user=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class ReviewViewSet(mixins.RetrieveModelMixin, mixins.UpdateModelMixin,
                    mixins.DestroyModelMixin, viewsets.GenericViewSet):
    queryset = Review.objects.select_related("user")
    serializer_class = ReviewSerializer
    permission_classes = [IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]