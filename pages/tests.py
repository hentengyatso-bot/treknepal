from django.test import TestCase


class PageTests(TestCase):
    def test_home_page_loads(self):
        self.assertEqual(self.client.get("/").status_code, 200)

    def test_custom_404_page(self):
        response = self.client.get("/no-such-page/")
        self.assertContains(response, "Page not found", status_code=404)

    def test_api_404_is_json(self):
        response = self.client.get("/api/v1/nothing/")
        self.assertEqual(response.status_code, 404)
        self.assertEqual(response.json()["detail"], "Not found.")