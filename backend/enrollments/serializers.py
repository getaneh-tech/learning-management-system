from __future__ import annotations

from rest_framework import serializers

from courses.models import Course
from courses.serializers import CourseSummarySerializer
from enrollments.models import Enrollment
from users.serializers import SimpleUserSerializer


class EnrollmentSerializer(serializers.ModelSerializer):
    course_id = serializers.PrimaryKeyRelatedField(source="course", queryset=Course.objects.all(), write_only=True)
    student = SimpleUserSerializer(read_only=True)
    course = CourseSummarySerializer(read_only=True)

    class Meta:
        model = Enrollment
        fields = ["id", "student", "course", "course_id", "enrollment_date"]
        read_only_fields = ["id", "student", "course", "enrollment_date"]


class MyCourseSerializer(CourseSummarySerializer):
    pass
