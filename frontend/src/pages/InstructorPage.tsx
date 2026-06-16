import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'

import { useAppSelector } from '../app/hooks'
import {
  useCreateCourseMutation,
  useCreateLessonMutation,
  useDeleteCourseMutation,
  useDeleteLessonMutation,
  useGetCategoriesQuery,
  useGetCoursesQuery,
  useGetLessonsQuery,
  useUpdateCourseMutation,
  useUpdateLessonMutation,
} from '../app/api'
import { selectCurrentUser } from '../features/auth/authSlice'
import { getErrorMessage } from '../lib/errors'
import { courseSchema, lessonSchema, toFieldErrors } from '../lib/validation'
import { LoadingScreen } from '../components/LoadingScreen'
import { SectionHeader } from '../components/SectionHeader'

type CourseFormState = {
  title: string
  description: string
  category_id: string
  category_name: string
  thumbnail: File | null
}

type LessonFormState = {
  course: string
  title: string
  content: string
  video_url: string
  order: string
}

const createEmptyCourseForm = (): CourseFormState => ({
  title: '',
  description: '',
  category_id: '',
  category_name: '',
  thumbnail: null,
})

const createEmptyLessonForm = (courseId = ''): LessonFormState => ({
  course: courseId,
  title: '',
  content: '',
  video_url: '',
  order: '1',
})

export function InstructorPage() {
  const user = useAppSelector(selectCurrentUser)
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null)
  const [editingCourseId, setEditingCourseId] = useState<number | null>(null)
  const [editingLessonId, setEditingLessonId] = useState<number | null>(null)
  const [courseForm, setCourseForm] = useState<CourseFormState>(createEmptyCourseForm)
  const [lessonForm, setLessonForm] = useState<LessonFormState>(createEmptyLessonForm)
  const [courseErrors, setCourseErrors] = useState<Record<string, string>>({})
  const [lessonErrors, setLessonErrors] = useState<Record<string, string>>({})
  const [courseMessage, setCourseMessage] = useState('')
  const [lessonMessage, setLessonMessage] = useState('')

  const { data: categories = [] } = useGetCategoriesQuery()
  const { data: courses = [], isLoading: coursesLoading, error: coursesError } = useGetCoursesQuery()
  const ownedCourses = useMemo(
    () => courses.filter((course) => course.instructor.id === user?.id),
    [courses, user?.id],
  )
  const selectedCourse = useMemo(
    () => ownedCourses.find((course) => course.id === selectedCourseId) ?? null,
    [ownedCourses, selectedCourseId],
  )
  const lessonsQuery = useGetLessonsQuery(
    selectedCourseId ? { courseId: selectedCourseId } : undefined,
    { skip: !selectedCourseId },
  )

  const [createCourse, { isLoading: creatingCourse }] = useCreateCourseMutation()
  const [updateCourse, { isLoading: updatingCourse }] = useUpdateCourseMutation()
  const [deleteCourse, { isLoading: deletingCourse }] = useDeleteCourseMutation()
  const [createLesson, { isLoading: creatingLesson }] = useCreateLessonMutation()
  const [updateLesson, { isLoading: updatingLesson }] = useUpdateLessonMutation()
  const [deleteLesson, { isLoading: deletingLesson }] = useDeleteLessonMutation()

  if (user?.role !== 'instructor') {
    return (
      <div className="panel">
        <p className="text-2xl font-black text-white">Instructor Studio</p>
        <p className="mt-2 text-sm text-slate-300">
          This area is available to instructors only. Switch accounts or create an instructor profile to manage courses.
        </p>
        <Link to="/courses" className="mt-5 inline-flex rounded-2xl bg-white/5 px-4 py-3 text-sm font-bold text-white">
          Back to courses
        </Link>
      </div>
    )
  }

  if (coursesLoading) {
    return <LoadingScreen label="Loading instructor studio" />
  }

  if (coursesError) {
    return (
      <div className="panel">
        <p className="text-lg font-bold text-white">Unable to load instructor data.</p>
        <p className="mt-2 text-sm text-slate-300">{getErrorMessage(coursesError, 'Please refresh and try again.')}</p>
      </div>
    )
  }

  const resetCourseForm = () => {
    setEditingCourseId(null)
    setSelectedCourseId(null)
    setCourseForm(createEmptyCourseForm())
    setLessonForm(createEmptyLessonForm())
    setEditingLessonId(null)
    setCourseErrors({})
    setCourseMessage('')
  }

  const resetLessonForm = () => {
    setEditingLessonId(null)
    setLessonForm(createEmptyLessonForm(selectedCourseId ? String(selectedCourseId) : ''))
    setLessonErrors({})
    setLessonMessage('')
  }

  const handleCourseSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setCourseMessage('')

    const parsed = courseSchema.safeParse({
      ...courseForm,
      category_id: courseForm.category_id || undefined,
      category_name: courseForm.category_name.trim() || undefined,
    })
    if (!parsed.success) {
      setCourseErrors(toFieldErrors(parsed.error))
      return
    }

    const payload = {
      title: parsed.data.title,
      description: parsed.data.description,
      category_id: parsed.data.category_id,
      category_name: parsed.data.category_name?.trim() || undefined,
      thumbnail: courseForm.thumbnail,
    }

    try {
      if (editingCourseId) {
        await updateCourse({ id: editingCourseId, body: payload }).unwrap()
        setCourseMessage('Course updated successfully.')
      } else {
        const created = await createCourse(payload).unwrap()
        setSelectedCourseId(created.id)
        setEditingCourseId(created.id)
        setCourseMessage('Course created successfully.')
      }
      setCourseErrors({})
    } catch (error) {
      setCourseMessage(getErrorMessage(error, 'Unable to save the course.'))
    }
  }

  const handleDeleteCourse = async (id: number) => {
    if (!window.confirm('Delete this course and all of its lessons?')) {
      return
    }

    try {
      await deleteCourse(id).unwrap()
      setSelectedCourseId((current) => (current === id ? null : current))
      resetCourseForm()
      resetLessonForm()
      setCourseMessage('Course deleted successfully.')
    } catch (error) {
      setCourseMessage(getErrorMessage(error, 'Unable to delete the course.'))
    }
  }

  const handleLessonSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLessonMessage('')

    const parsed = lessonSchema.safeParse({
      ...lessonForm,
      video_url: lessonForm.video_url.trim(),
    })
    if (!parsed.success) {
      setLessonErrors(toFieldErrors(parsed.error))
      return
    }

    const payload = parsed.data
    try {
      if (editingLessonId) {
        await updateLesson({ id: editingLessonId, body: payload }).unwrap()
        setLessonMessage('Lesson updated successfully.')
      } else {
        await createLesson(payload).unwrap()
        setLessonMessage('Lesson created successfully.')
      }
      resetLessonForm()
      setLessonErrors({})
    } catch (error) {
      setLessonMessage(getErrorMessage(error, 'Unable to save the lesson.'))
    }
  }

  const handleDeleteLesson = async (id: number) => {
    if (!window.confirm('Delete this lesson?')) {
      return
    }

    try {
      await deleteLesson(id).unwrap()
      setLessonMessage('Lesson deleted successfully.')
    } catch (error) {
      setLessonMessage(getErrorMessage(error, 'Unable to delete the lesson.'))
    }
  }

  const startEditingCourse = (courseId: number) => {
    const course = ownedCourses.find((item) => item.id === courseId)
    if (!course) {
      return
    }

    setSelectedCourseId(course.id)
    setEditingCourseId(course.id)
    setCourseForm({
      title: course.title,
      description: course.description,
      category_id: course.category?.id ? String(course.category.id) : '',
      category_name: '',
      thumbnail: null,
    })
    setEditingLessonId(null)
    setLessonForm(createEmptyLessonForm(String(course.id)))
  }

  const startEditingLesson = (lessonId: number) => {
    const lesson = lessonsQuery.data?.find((item) => item.id === lessonId)
    if (!lesson) {
      return
    }

    setEditingLessonId(lesson.id)
    setLessonForm({
      course: String(lesson.course),
      title: lesson.title,
      content: lesson.content,
      video_url: lesson.video_url,
      order: String(lesson.order),
    })
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Instructor Studio"
        title="Manage courses and lessons"
        description="Create, update, and organize the content your students will see."
        action={
          <button
            type="button"
            onClick={resetCourseForm}
            className="rounded-2xl bg-gradient-to-r from-blue-500 to-emerald-500 px-4 py-3 text-sm font-extrabold text-slate-950"
          >
            New course
          </button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <div className="panel">
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold uppercase tracking-[0.25em] text-slate-300">My courses</p>
            <span className="rounded-full bg-white/5 px-3 py-1 text-xs font-bold text-slate-300">
              {ownedCourses.length}
            </span>
          </div>
          <div className="mt-4 space-y-3">
            {ownedCourses.length ? (
              ownedCourses.map((course) => (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => startEditingCourse(course.id)}
                  className={[
                    'w-full rounded-3xl border p-4 text-left transition',
                    selectedCourseId === course.id
                      ? 'border-blue-500/30 bg-blue-500/10'
                      : 'border-white/10 bg-slate-800 hover:border-white/20 hover:bg-white/5',
                  ].join(' ')}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-white">{course.title}</p>
                      <p className="mt-1 text-sm text-slate-300">{course.category?.name ?? 'Uncategorized'}</p>
                    </div>
                    <div className="text-right text-xs text-slate-300">
                      <div>{course.lesson_count} lessons</div>
                      <div>{course.enrollment_count} enrollments</div>
                    </div>
                  </div>
                </button>
              ))
            ) : (
              <div className="rounded-3xl border border-dashed border-white/10 p-6 text-center text-sm text-slate-300">
                No courses yet. Create your first course to get started.
              </div>
            )}
          </div>
        </div>

        <div className="panel">
          <SectionHeader
            eyebrow={editingCourseId ? 'Edit course' : 'Create course'}
            title={editingCourseId ? 'Update the selected course' : 'Create a new course'}
            description="You can choose an existing category or create a fresh one from the form."
          />

          <form className="grid gap-4 md:grid-cols-2" onSubmit={handleCourseSubmit}>
            <div className="md:col-span-2">
              <label className="label" htmlFor="course-title">
                Title
              </label>
              <input
                id="course-title"
                className="field"
                value={courseForm.title}
                onChange={(event) => setCourseForm((current) => ({ ...current, title: event.target.value }))}
              />
              {courseErrors.title ? <p className="mt-2 text-sm text-rose-300">{courseErrors.title}</p> : null}
            </div>

            <div className="md:col-span-2">
              <label className="label" htmlFor="course-description">
                Description
              </label>
              <textarea
                id="course-description"
                className="field min-h-32"
                value={courseForm.description}
                onChange={(event) => setCourseForm((current) => ({ ...current, description: event.target.value }))}
              />
              {courseErrors.description ? <p className="mt-2 text-sm text-rose-300">{courseErrors.description}</p> : null}
            </div>

            <div>
              <label className="label" htmlFor="course-category-id">
                Existing category
              </label>
              <select
                id="course-category-id"
                className="field"
                value={courseForm.category_id}
                onChange={(event) => setCourseForm((current) => ({ ...current, category_id: event.target.value }))}
              >
                <option value="">Choose category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label" htmlFor="course-category-name">
                Or new category
              </label>
              <input
                id="course-category-name"
                className="field"
                value={courseForm.category_name}
                onChange={(event) => setCourseForm((current) => ({ ...current, category_name: event.target.value }))}
              />
            </div>

            <div className="md:col-span-2">
              <label className="label" htmlFor="course-thumbnail">
                Thumbnail
              </label>
              <input
                id="course-thumbnail"
                type="file"
                accept="image/*"
                className="field py-2.5"
                onChange={(event) =>
                  setCourseForm((current) => ({
                    ...current,
                    thumbnail: event.target.files?.[0] ?? null,
                  }))
                }
              />
            </div>

            {courseMessage ? (
              <div className="md:col-span-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
                {courseMessage}
              </div>
            ) : null}

            <div className="md:col-span-2 flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={creatingCourse || updatingCourse}
                className="rounded-2xl bg-gradient-to-r from-blue-500 to-emerald-500 px-5 py-3 text-sm font-extrabold text-slate-950 disabled:opacity-60"
              >
                {editingCourseId ? 'Update course' : 'Create course'}
              </button>
              {editingCourseId ? (
                <button
                  type="button"
                  onClick={() => handleDeleteCourse(editingCourseId)}
                  disabled={deletingCourse}
                  className="rounded-2xl border border-rose-400/20 bg-rose-500/10 px-5 py-3 text-sm font-bold text-rose-100 disabled:opacity-60"
                >
                  Delete course
                </button>
              ) : null}
              <button
                type="button"
                onClick={resetCourseForm}
                className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-bold text-white"
              >
                Reset
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="panel">
        <SectionHeader
          eyebrow="Lessons"
          title={selectedCourse ? selectedCourse.title : 'Select a course to manage lessons'}
          description="Use this section to create, update, and delete lessons for the selected course."
        />

        {selectedCourse ? (
          <div className="grid gap-6 xl:grid-cols-[1fr_1.1fr]">
            <div>
              <div className="mb-4 rounded-3xl border border-white/10 bg-slate-800 p-4">
                <p className="text-sm font-bold text-white">{selectedCourse.title}</p>
                <p className="mt-1 text-sm text-slate-300">
                  {selectedCourse.lesson_count} lessons, {selectedCourse.enrollment_count} enrollments
                </p>
              </div>

              <div className="space-y-3">
                {lessonsQuery.isLoading ? (
                  <LoadingScreen label="Loading lessons" />
                ) : lessonsQuery.data?.length ? (
                  lessonsQuery.data.map((lesson) => (
                    <div
                      key={lesson.id}
                      className="rounded-3xl border border-white/10 bg-slate-800 p-4 transition hover:border-blue-500/25"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-bold text-white">
                            {lesson.order}. {lesson.title}
                          </p>
                          <p className="mt-1 text-sm text-slate-300 line-clamp-2">{lesson.content}</p>
                        </div>
                        <span className="rounded-full bg-white/5 px-3 py-1 text-xs font-bold text-slate-300">
                          Lesson
                        </span>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => startEditingLesson(lesson.id)}
                          className="rounded-2xl bg-white/5 px-3 py-2 text-xs font-bold text-white hover:bg-white/10"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteLesson(lesson.id)}
                          disabled={deletingLesson}
                          className="rounded-2xl border border-rose-400/20 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-100 disabled:opacity-60"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-3xl border border-dashed border-white/10 p-6 text-center text-sm text-slate-300">
                    No lessons yet for this course.
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-800 p-5">
              <SectionHeader
                eyebrow={editingLessonId ? 'Edit lesson' : 'Create lesson'}
                title={editingLessonId ? 'Update lesson content' : 'Publish a new lesson'}
                description="Lessons are ordered numerically and are displayed in that sequence to learners."
              />

              <form className="space-y-4" onSubmit={handleLessonSubmit}>
                <div>
                  <label className="label" htmlFor="lesson-title">
                    Title
                  </label>
                  <input
                    id="lesson-title"
                    className="field"
                    value={lessonForm.title}
                    onChange={(event) => setLessonForm((current) => ({ ...current, title: event.target.value }))}
                  />
                  {lessonErrors.title ? <p className="mt-2 text-sm text-rose-300">{lessonErrors.title}</p> : null}
                </div>

                <div>
                  <label className="label" htmlFor="lesson-content">
                    Content
                  </label>
                  <textarea
                    id="lesson-content"
                    className="field min-h-40"
                    value={lessonForm.content}
                    onChange={(event) => setLessonForm((current) => ({ ...current, content: event.target.value }))}
                  />
                  {lessonErrors.content ? <p className="mt-2 text-sm text-rose-300">{lessonErrors.content}</p> : null}
                </div>

                <div>
                  <label className="label" htmlFor="lesson-video">
                    Video URL
                  </label>
                  <input
                    id="lesson-video"
                    className="field"
                    value={lessonForm.video_url}
                    onChange={(event) => setLessonForm((current) => ({ ...current, video_url: event.target.value }))}
                  />
                  {lessonErrors.video_url ? <p className="mt-2 text-sm text-rose-300">{lessonErrors.video_url}</p> : null}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="lesson-order">
                      Order
                    </label>
                    <input
                      id="lesson-order"
                      type="number"
                      min="1"
                      className="field"
                      value={lessonForm.order}
                      onChange={(event) => setLessonForm((current) => ({ ...current, order: event.target.value }))}
                    />
                    {lessonErrors.order ? <p className="mt-2 text-sm text-rose-300">{lessonErrors.order}</p> : null}
                  </div>
                  <div>
                    <label className="label" htmlFor="lesson-course">
                      Course
                    </label>
                    <input
                      id="lesson-course"
                      className="field"
                      value={lessonForm.course}
                      disabled
                    />
                  </div>
                </div>

                {lessonMessage ? (
                  <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
                    {lessonMessage}
                  </div>
                ) : null}

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={creatingLesson || updatingLesson}
                    className="rounded-2xl bg-gradient-to-r from-blue-500 to-emerald-500 px-5 py-3 text-sm font-extrabold text-slate-950 disabled:opacity-60"
                  >
                    {editingLessonId ? 'Update lesson' : 'Create lesson'}
                  </button>
                  {editingLessonId ? (
                    <button
                      type="button"
                      onClick={resetLessonForm}
                      className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-bold text-white"
                    >
                      Cancel edit
                    </button>
                  ) : null}
                </div>
              </form>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-white/10 p-8 text-center text-sm text-slate-300">
            Choose one of your courses to manage lessons.
          </div>
        )}
      </div>
    </div>
  )
}
