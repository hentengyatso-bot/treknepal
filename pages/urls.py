from django.urls import path
from . import views

urlpatterns = [
    path("", views.home, name="home"),
    path("treks/", views.treks_list, name="treks"),
    path("treks/<slug:slug>/", views.trek_detail, name="trek_detail"),
    path("login/", views.login_page, name="login"),
    path("blog/", views.blog_list, name="blog"),
    path("blog/<slug:slug>/", views.post_detail, name="post_detail"),
    path("register/", views.register_page, name="register"),
]