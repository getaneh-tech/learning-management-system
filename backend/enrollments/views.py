from __future__ import annotations

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from courses.models import Course
from enrollments.models import Enrollment
from enrollments.serializers import EnrollmentSerializer, MyCourseSerializer


class EnrollmentCreateAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if request.user.role != "student":
            return Response({"detail": "Only students can enroll in courses."}, status=status.HTTP_403_FORBIDDEN)

        serializer = EnrollmentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        course = serializer.validated_data["course"]

        enrollment, created = Enrollment.objects.get_or_create(student=request.user, course=course)
        response_serializer = EnrollmentSerializer(enrollment)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)


class MyCoursesAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != "student":
            return Response({"detail": "Only students can view enrolled courses."}, status=status.HTTP_403_FORBIDDEN)

        courses = (
            Course.objects.filter(enrollments__student=request.user)
            .select_related("category", "instructor")
            .prefetch_related("lessons")
            .distinct()
        )
        serializer = MyCourseSerializer(courses, many=True, context={"request": request})
        return Response(serializer.data)


class EnrollmentListAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        enrollments = Enrollment.objects.filter(student=request.user).select_related("course", "student")
        serializer = EnrollmentSerializer(enrollments, many=True)
        return Response(serializer.data)
