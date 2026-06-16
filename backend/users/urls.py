from django.urls import path

from users.views import LoginAPIView, LogoutAPIView, ProfileAPIView, RefreshAPIView, RegisterAPIView

urlpatterns = [
    path("auth/register", RegisterAPIView.as_view(), name="auth-register"),
    path("auth/login", LoginAPIView.as_view(), name="auth-login"),
    path("auth/refresh", RefreshAPIView.as_view(), name="auth-refresh"),
    path("auth/profile", ProfileAPIView.as_view(), name="auth-profile"),
    path("auth/logout", LogoutAPIView.as_view(), name="auth-logout"),
]
