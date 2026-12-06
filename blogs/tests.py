from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from .models import Post, Comment

User = get_user_model()


class BlogAPITests(APITestCase):
    def setUp(self):
        self.staff = User.objects.create_user("staff", password="pass12345", is_staff=True)
        self.user = User.objects.create_user("reader", password="pass12345")
        self.published = Post.objects.create(
            title="Hello Nepal", body="Text", author=self.staff, status="published")
        self.draft = Post.objects.create(
            title="Secret Draft", body="Text", author=self.staff, status="draft")

    def test_public_sees_only_published_posts(self):
        response = self.client.get("/api/v1/posts/")
        self.assertEqual(response.data["count"], 1)

    def test_staff_sees_drafts_too(self):
        self.client.force_authenticate(user=self.staff)
        response = self.client.get("/api/v1/posts/")
        self.assertEqual(response.data["count"], 2)

    def test_draft_detail_is_404_for_public(self):
        response = self.client.get("/api/v1/posts/secret-draft/")
        self.assertEqual(response.status_code, 404)

    def test_comment_needs_login(self):
        response = self.client.post(
            "/api/v1/posts/hello-nepal/comments/", {"body": "Nice"}, format="json")
        self.assertEqual(response.status_code, 401)

    def test_new_comment_hidden_until_approved(self):
        self.client.force_authenticate(user=self.user)
        url = "/api/v1/posts/hello-nepal/comments/"
        created = self.client.post(url, {"body": "Nice post"}, format="json")
        self.assertEqual(created.status_code, 201)
        self.assertFalse(created.data["is_approved"])

        self.client.force_authenticate(user=None)
        self.assertEqual(self.client.get(url).data["count"], 0)

        Comment.objects.update(is_approved=True)
        self.assertEqual(self.client.get(url).data["count"], 1)