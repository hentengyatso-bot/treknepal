from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import models
from django.utils.text import slugify


class Trek(models.Model):
    DIFFICULTY = [("easy", "Easy",), ("moderate", "Moderate"),("hard","Hard")]

    name = models.CharField(max_length = 150)
    slug = models.SlugField(unique = True, blank = True)
    region = models.CharField(max_length=100)
    difficulty = models.CharField(max_length=10, choices=DIFFICULTY)
    max_altitude_m = models.PositiveBigIntegerField()
    best_season = models.CharField(max_length=100)
    description = models.TextField()
    cover_image = models.ImageField(upload_to = "treks/", blank = True)
    created_at = models.DateTimeField(auto_now_add=True)
    duration_days = models.PositiveIntegerField()

    class Meta:
        ordering = ["name"]


    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Review(models.Model):
    trek = models.ForeignKey(Trek, on_delete=models.CASCADE, related_name="reviews")
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        unique_together = ["trek", "user"]
