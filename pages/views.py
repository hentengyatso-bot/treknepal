from django.shortcuts import render
from django.http import JsonResponse


def home(request):
    return render(request, "home.html")


def treks_list(request):
    return render(request, "treks.html")


def trek_detail(request, slug):
    return render(request, "trek_detail.html", {"slug": slug})


def login_page(request):
    return render(request, "login.html")


def blog_list(request):
    return render(request, "blog.html")

def post_detail(request, slug):
    return render(request, "post_detail.html", {"slug": slug})

def custom_404(request, exception):
    if request.path.startswith("/api/"):
        return JsonResponse({"detail": "Not found."}, status=404)
    return render(request, "404.html", status=404)

def register_page(request):
    return render(request, "register.html")