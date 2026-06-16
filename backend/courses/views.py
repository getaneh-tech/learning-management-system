from __future__ import annotations

from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from courses.models import Category, Course, Lesson
from courses.serializers import (
    CategorySerializer,
    CourseDetailSerializer,
    CourseListSerializer,
    CourseSummarySerializer,
    CourseWriteSerializer,
    LessonSerializer,
)
from enrollments.models import Enrollment


class CategoryListAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        categories = Category.objects.annotate(course_count=Count("courses")).all()
        serializer = CategorySerializer(categories, many=True)
        return Response(serializer.data)


class DashboardSummaryAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        recent_courses = (
            Course.objects.select_related("category", "instructor")
            .annotate(lesson_count=Count("lessons", distinct=True), enrollment_count=Count("enrollments", distinct=True))
            .order_by("-created_at")[:6]
        )

        payload = {
            "total_courses": Course.objects.count(),
            "total_students": user.__class__.objects.filter(role="student").count(),
            "total_enrollments": Enrollment.objects.count(),
            "recent_courses": CourseSummarySerializer(recent_courses, many=True, context={"request": request}).data,
        }
        if user.role == "student":
            payload["my_courses"] = Enrollment.objects.filter(student=user).count()
        else:
            payload["my_courses"] = Course.objects.filter(instructor=user).count()
        return Response(payload)


class CourseListCreateAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        queryset = (
            Course.objects.select_related("category", "instructor")
            .annotate(
                lesson_count=Count("lessons", distinct=True),
                enrollment_count=Count("enrollments", distinct=True),
            )
            .order_by("-created_at")
        )
        search = request.query_params.get("search", "").strip()
        category = request.query_params.get("category", "").strip()
        if search:
            queryset = queryset.filter(Q(title__icontains=search) | Q(description__icontains=search) | Q(category__name__icontains=search))
        if category:
            queryset = queryset.filter(category_id=category)
        serializer = CourseListSerializer(queryset, many=True, context={"request": request})
        return Response(serializer.data)

    def post(self, request):
        serializer = CourseWriteSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        course = serializer.save()
        response_serializer = CourseDetailSerializer(course, context={"request": request})
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)


class CourseDetailAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk: int) -> Course:
        return get_object_or_404(
            Course.objects.select_related("category", "instructor")
            .prefetch_related("lessons")
            .annotate(
                lesson_count=Count("lessons", distinct=True),
                enrollment_count=Count("enrollments", distinct=True),
            ),
            pk=pk,
        )

    def get(self, request, pk: int):
        course = self.get_object(pk)
        serializer = CourseDetailSerializer(course, context={"request": request})
        return Response(serializer.data)

    def put(self, request, pk: int):
        course = self.get_object(pk)
        if request.user.role != "instructor" or course.instructor_id != request.user.id:
            return Response({"detail": "You can only edit your own courses."}, status=status.HTTP_403_FORBIDDEN)
        serializer = CourseWriteSerializer(course, data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        course = serializer.save()
        return Response(CourseDetailSerializer(course, context={"request": request}).data)

    def patch(self, request, pk: int):
        course = self.get_object(pk)
        if request.user.role != "instructor" or course.instructor_id != request.user.id:
            return Response({"detail": "You can only edit your own courses."}, status=status.HTTP_403_FORBIDDEN)
        serializer = CourseWriteSerializer(course, data=request.data, context={"request": request}, partial=True)
        serializer.is_valid(raise_exception=True)
        course = serializer.save()
        return Response(CourseDetailSerializer(course, context={"request": request}).data)

    def delete(self, request, pk: int):
        course = self.get_object(pk)
        if request.user.role != "instructor" or course.instructor_id != request.user.id:
            return Response({"detail": "You can only delete your own courses."}, status=status.HTTP_403_FORBIDDEN)
        course.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class LessonListCreateAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        queryset = Lesson.objects.select_related("course", "course__instructor").order_by("course_id", "order")
        course_id = request.query_params.get("course_id", "").strip()
        if course_id:
            course = get_object_or_404(Course.objects.select_related("instructor"), pk=course_id)
            if request.user.role == "student" and not Enrollment.objects.filter(student=request.user, course=course).exists():
                return Response({"detail": "Enroll in the course to access its lessons."}, status=status.HTTP_403_FORBIDDEN)
            if request.user.role == "instructor" and course.instructor_id != request.user.id:
                return Response({"detail": "You can only view lessons for your own courses."}, status=status.HTTP_403_FORBIDDEN)
            queryset = queryset.filter(course_id=course_id)
        serializer = LessonSerializer(queryset, many=True)
        return Response(serializer.data)

    def post(self, request):
        if request.user.role != "instructor":
            return Response({"detail": "Only instructors can create lessons."}, status=status.HTTP_403_FORBIDDEN)
        serializer = LessonSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        course = serializer.validated_data["course"]
        if course.instructor_id != request.user.id:
            return Response({"detail": "You can only add lessons to your own courses."}, status=status.HTTP_403_FORBIDDEN)
        lesson = serializer.save()
        return Response(LessonSerializer(lesson).data, status=status.HTTP_201_CREATED)


class LessonDetailAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get_object(self, pk: int) -> Lesson:
        return get_object_or_404(Lesson.objects.select_related("course", "course__instructor"), pk=pk)

    def put(self, request, pk: int):
        lesson = self.get_object(pk)
        if request.user.role != "instructor" or lesson.course.instructor_id != request.user.id:
            return Response({"detail": "You can only update your own lessons."}, status=status.HTTP_403_FORBIDDEN)
        serializer = LessonSerializer(lesson, data=request.data)
        serializer.is_valid(raise_exception=True)
        lesson = serializer.save()
        return Response(LessonSerializer(lesson).data)

    def patch(self, request, pk: int):
        lesson = self.get_object(pk)
        if request.user.role != "instructor" or lesson.course.instructor_id != request.user.id:
            return Response({"detail": "You can only update your own lessons."}, status=status.HTTP_403_FORBIDDEN)
        serializer = LessonSerializer(lesson, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        lesson = serializer.save()
        return Response(LessonSerializer(lesson).data)

    def delete(self, request, pk: int):
        lesson = self.get_object(pk)
        if request.user.role != "instructor" or lesson.course.instructor_id != request.user.id:
            return Response({"detail": "You can only delete your own lessons."}, status=status.HTTP_403_FORBIDDEN)
        lesson.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
