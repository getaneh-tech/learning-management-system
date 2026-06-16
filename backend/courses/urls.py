from django.urls import path

from courses.views import (
    CategoryListAPIView,
    CourseDetailAPIView,
    CourseListCreateAPIView,
    DashboardSummaryAPIView,
    LessonDetailAPIView,
    LessonListCreateAPIView,
)

urlpatterns = [
    path("categories", CategoryListAPIView.as_view(), name="categories"),
    path("dashboard/summary", DashboardSummaryAPIView.as_view(), name="dashboard-summary"),
    path("courses", CourseListCreateAPIView.as_view(), name="courses"),
    path("courses/<int:pk>", CourseDetailAPIView.as_view(), name="course-detail"),
    path("lessons", LessonListCreateAPIView.as_view(), name="lessons"),
    path("lessons/<int:pk>", LessonDetailAPIView.as_view(), name="lesson-detail"),
]
