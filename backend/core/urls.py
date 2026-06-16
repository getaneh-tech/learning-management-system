from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def home(request):
    return JsonResponse(
        {
            "message": "LMS backend is running.",
            "endpoints": {
                "auth": "/api/auth/login",
                "courses": "/api/courses",
                "lessons": "/api/lessons",
                "enrollments": "/api/enrollments",
            },
        }
    )

urlpatterns = [
    path("", home),
    path("admin/", admin.site.urls),
    path("api/", include("users.urls")),
    path("api/", include("courses.urls")),
    path("api/", include("enrollments.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
