from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from .models import Trek, Review

User = get_user_model()


class TrekAPITests(APITestCase):
    def setUp(self):
        self.staff = User.objects.create_user("staff", password="pass12345", is_staff=True)
        self.user = User.objects.create_user("hiker", password="pass12345")
        self.other = User.objects.create_user("other", password="pass12345")
        self.trek = Trek.objects.create(
            name="Poon Hill", region="Annapurna", difficulty="easy",
            duration_days=4, max_altitude_m=3210,
            best_season="Spring", description="An easy trek.",
        )
        self.payload = {
            "name": "Everest Base Camp", "region": "Everest", "difficulty": "hard",
            "duration_days": 14, "max_altitude_m": 5364,
            "best_season": "Spring", "description": "A classic.",
        }

    def test_list_is_public(self):
        response = self.client.get("/api/v1/treks/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["count"], 1)

    def test_filter_by_difficulty(self):
        Trek.objects.create(
            name="Manaslu", region="Manaslu", difficulty="hard",
            duration_days=14, max_altitude_m=5100,
            best_season="Autumn", description="Tough.",
        )
        response = self.client.get("/api/v1/treks/?difficulty=hard")
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(response.data["results"][0]["name"], "Manaslu")

    def test_anonymous_cannot_create_trek(self):
        response = self.client.post("/api/v1/treks/", self.payload, format="json")
        self.assertEqual(response.status_code, 401)

    def test_regular_user_cannot_create_trek(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.post("/api/v1/treks/", self.payload, format="json")
        self.assertEqual(response.status_code, 403)

    def test_staff_can_create_trek_with_slug(self):
        self.client.force_authenticate(user=self.staff)
        response = self.client.post("/api/v1/treks/", self.payload, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["slug"], "everest-base-camp")

    def test_one_review_per_user(self):
        self.client.force_authenticate(user=self.user)
        url = "/api/v1/treks/poon-hill/reviews/"
        first = self.client.post(url, {"rating": 5, "comment": "Great"}, format="json")
        second = self.client.post(url, {"rating": 4}, format="json")
        self.assertEqual(first.status_code, 201)
        self.assertEqual(second.status_code, 400)

    def test_average_rating(self):
        Review.objects.create(trek=self.trek, user=self.user, rating=5)
        Review.objects.create(trek=self.trek, user=self.other, rating=3)
        response = self.client.get("/api/v1/treks/poon-hill/")
        self.assertEqual(response.data["average_rating"], 4.0)
        self.assertEqual(response.data["review_count"], 2)

    def test_only_owner_can_edit_review(self):
        review = Review.objects.create(trek=self.trek, user=self.user, rating=5)
        url = f"/api/v1/reviews/{review.id}/"

        self.client.force_authenticate(user=self.other)
        self.assertEqual(self.client.patch(url, {"rating": 1}, format="json").status_code, 403)

        self.client.force_authenticate(user=self.user)
        self.assertEqual(self.client.patch(url, {"rating": 4}, format="json").status_code, 200)

    def test_jwt_login_returns_tokens(self):
        response = self.client.post(
            "/api/v1/auth/token/",
            {"username": "hiker", "password": "pass12345"}, format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data)