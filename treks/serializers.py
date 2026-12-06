from rest_framework import serializers
from .models import Trek, Review

class ReviewSerializer(serializers.ModelSerializer):
    user = serializers.ReadOnlyField(source ="user.username")

    class Meta:
        model = Review
        fields = ["id", "user", "rating", "comment", "created_at"]


class TrekSerializer(serializers.ModelSerializer):
    average_rating = serializers.FloatField(read_only=True)
    review_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Trek
        fields = [
            "name", "slug", "region", "difficulty", "duration_days",
            "max_altitude_m", "best_season", "description", "cover_image",
            "average_rating", "review_count",
        ]
        read_only_fields = ["slug"]