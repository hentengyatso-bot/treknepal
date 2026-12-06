from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from accounts.views import RegisterView
from treks.views import TrekViewSet, ReviewViewSet
from blogs.views import PostViewSet, CategoryViewSet, CommentViewSet
router = DefaultRouter()
admin.site.site_header = "TrekNepal Admin"
admin.site.site_title = "TrekNepal Admin"
admin.site.index_title = "Manage treks, blog posts and users"
router.register("treks", TrekViewSet, basename="trek")
router.register("posts", PostViewSet, basename="post")
router.register("categories", CategoryViewSet, basename="category")
router.register("reviews", ReviewViewSet, basename="review")
router.register("comments", CommentViewSet, basename="comment")
urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/", include(router.urls)),
    path("api/v1/auth/token/", TokenObtainPairView.as_view()),
    path("api/v1/auth/token/refresh/", TokenRefreshView.as_view()),
    path("", include("pages.urls")),
    path("api/v1/auth/register/", RegisterView.as_view()),
]

urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

handler404 = "pages.views.custom_404"