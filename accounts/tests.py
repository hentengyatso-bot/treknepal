from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

User = get_user_model()
URL = "/api/v1/auth/register/"


class RegisterTests(APITestCase):
    def payload(self, **changes):
        data = {
            "username": "newhiker", "email": "new@example.com",
            "password": "Everest-2026!", "password2": "Everest-2026!",
        }
        data.update(changes)
        return data

    def test_register_creates_user(self):
        response = self.client.post(URL, self.payload(), format="json")
        self.assertEqual(response.status_code, 201)
        self.assertTrue(User.objects.filter(username="newhiker").exists())

    def test_new_user_is_not_staff(self):
        self.client.post(URL, self.payload(), format="json")
        self.assertFalse(User.objects.get(username="newhiker").is_staff)

    def test_duplicate_username_rejected_ignoring_case(self):
        User.objects.create_user("Hiker", password="Whatever-123!")
        response = self.client.post(URL, self.payload(username="hiker"), format="json")
        self.assertEqual(response.status_code, 400)

    def test_weak_password_rejected(self):
        response = self.client.post(
            URL, self.payload(password="12345678", password2="12345678"), format="json")
        self.assertEqual(response.status_code, 400)

    def test_password_mismatch_rejected(self):
        response = self.client.post(URL, self.payload(password2="Different-2026!"), format="json")
        self.assertEqual(response.status_code, 400)

    def test_new_user_can_log_in(self):
        self.client.post(URL, self.payload(), format="json")
        response = self.client.post(
            "/api/v1/auth/token/",
            {"username": "newhiker", "password": "Everest-2026!"}, format="json")
        self.assertEqual(response.status_code, 200)