from __future__ import annotations

from rest_framework import serializers

from courses.models import Category, Course, Lesson
from enrollments.models import Enrollment
from users.serializers import SimpleUserSerializer


class CategorySerializer(serializers.ModelSerializer):
    course_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Category
        fields = ["id", "name", "course_count", "created_at"]


class LessonSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(source="course.title", read_only=True)

    class Meta:
        model = Lesson
        fields = [
            "id",
            "course",
            "course_title",
            "title",
            "content",
            "video_url",
            "order",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "course_title"]


class CourseBaseSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    instructor = SimpleUserSerializer(read_only=True)
    thumbnail_url = serializers.SerializerMethodField()
    lesson_count = serializers.SerializerMethodField()
    enrollment_count = serializers.SerializerMethodField()
    is_enrolled = serializers.SerializerMethodField()
    is_owner = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            "id",
            "title",
            "description",
            "thumbnail",
            "thumbnail_url",
            "category",
            "instructor",
            "lesson_count",
            "enrollment_count",
            "is_enrolled",
            "is_owner",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "thumbnail_url",
            "category",
            "instructor",
            "lesson_count",
            "enrollment_count",
            "is_enrolled",
            "is_owner",
            "created_at",
            "updated_at",
        ]

    def get_thumbnail_url(self, obj: Course) -> str | None:
        request = self.context.get("request")
        if not obj.thumbnail:
            return None
        url = obj.thumbnail.url
        return request.build_absolute_uri(url) if request else url

    def get_lesson_count(self, obj: Course) -> int:
        value = getattr(obj, "lesson_count", None)
        return int(value) if value is not None else obj.lessons.count()

    def get_enrollment_count(self, obj: Course) -> int:
        value = getattr(obj, "enrollment_count", None)
        return int(value) if value is not None else obj.enrollments.count()

    def get_is_enrolled(self, obj: Course) -> bool:
        request = self.context.get("request")
        user = getattr(request, "user", None)
        if not user or not user.is_authenticated or getattr(user, "role", None) != "student":
            return False
        return Enrollment.objects.filter(student=user, course=obj).exists()

    def get_is_owner(self, obj: Course) -> bool:
        request = self.context.get("request")
        user = getattr(request, "user", None)
        return bool(user and user.is_authenticated and obj.instructor_id == user.id)


class CourseListSerializer(CourseBaseSerializer):
    class Meta(CourseBaseSerializer.Meta):
        fields = CourseBaseSerializer.Meta.fields


class CourseDetailSerializer(CourseBaseSerializer):
    lessons = LessonSerializer(many=True, read_only=True)

    class Meta(CourseBaseSerializer.Meta):
        fields = CourseBaseSerializer.Meta.fields + ["lessons"]


class CourseWriteSerializer(serializers.ModelSerializer):
    category_id = serializers.PrimaryKeyRelatedField(
        source="category",
        queryset=Category.objects.all(),
        required=False,
        allow_null=True,
    )
    category_name = serializers.CharField(write_only=True, required=False, allow_blank=False)

    class Meta:
        model = Course
        fields = ["title", "description", "thumbnail", "category_id", "category_name"]

    def validate(self, attrs):
        request = self.context["request"]
        user = request.user
        if not user.is_authenticated or getattr(user, "role", None) != "instructor":
            raise serializers.ValidationError("Only instructors can manage courses.")
        return attrs

    def _resolve_category(self, validated_data):
        category = validated_data.pop("category", None)
        category_name = validated_data.pop("category_name", None)
        category_changed = "category_id" in getattr(self, "initial_data", {}) or "category_name" in getattr(self, "initial_data", {})
        if category_name:
            category, _ = Category.objects.get_or_create(name=category_name.strip())
        return category, category_changed

    def create(self, validated_data):
        category, _ = self._resolve_category(validated_data)
        validated_data["category"] = category
        validated_data["instructor"] = self.context["request"].user
        return Course.objects.create(**validated_data)

    def update(self, instance, validated_data):
        category, category_changed = self._resolve_category(validated_data)
        if category_changed:
            instance.category = category
        for attr, value in validated_data.items():
            if attr != "category":
                setattr(instance, attr, value)
        instance.save()
        return instance


class CourseSummarySerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    instructor = SimpleUserSerializer(read_only=True)
    thumbnail_url = serializers.SerializerMethodField()
    lesson_count = serializers.SerializerMethodField()
    enrollment_count = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            "id",
            "title",
            "description",
            "thumbnail_url",
            "category",
            "instructor",
            "lesson_count",
            "enrollment_count",
            "created_at",
        ]

    def get_thumbnail_url(self, obj: Course) -> str | None:
        request = self.context.get("request")
        if not obj.thumbnail:
            return None
        url = obj.thumbnail.url
        return request.build_absolute_uri(url) if request else url

    def get_lesson_count(self, obj: Course) -> int:
        value = getattr(obj, "lesson_count", None)
        return int(value) if value is not None else obj.lessons.count()

    def get_enrollment_count(self, obj: Course) -> int:
        value = getattr(obj, "enrollment_count", None)
        return int(value) if value is not None else obj.enrollments.count()
