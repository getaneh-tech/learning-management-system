from __future__ import annotations

from django.conf import settings
from django.db import models

from courses.models import Course


class Enrollment(models.Model):
    student = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="enrollments", on_delete=models.CASCADE)
    course = models.ForeignKey(Course, related_name="enrollments", on_delete=models.CASCADE)
    enrollment_date = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("student", "course")
        ordering = ["-enrollment_date"]

    def __str__(self) -> str:
        return f"{self.student.full_name} -> {self.course.title}"
