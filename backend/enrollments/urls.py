from django.urls import path

from enrollments.views import EnrollmentCreateAPIView, EnrollmentListAPIView, MyCoursesAPIView

urlpatterns = [
    path("enrollments", EnrollmentCreateAPIView.as_view(), name="enrollments"),
    path("enrollments/all", EnrollmentListAPIView.as_view(), name="enrollments-all"),
    path("my-courses", MyCoursesAPIView.as_view(), name="my-courses"),
]
