import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import { useAppSelector } from '../app/hooks'
import {
  useEnrollCourseMutation,
  useGetCourseQuery,
  useGetLessonsQuery,
} from '../app/api'
import { selectCurrentUser } from '../features/auth/authSlice'
import { getErrorMessage } from '../lib/errors'
import { LoadingScreen } from '../components/LoadingScreen'
import { SectionHeader } from '../components/SectionHeader'

export function CourseDetailsPage() {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const user = useAppSelector(selectCurrentUser)
  const numericCourseId = Number(courseId)
  const courseQuery = useGetCourseQuery(numericCourseId, { skip: Number.isNaN(numericCourseId) })
  const [enrollCourse, { isLoading: isEnrolling }] = useEnrollCourseMutation()
  const [enrollMessage, setEnrollMessage] = useState('')

  const course = courseQuery.data
  const canAccessLessons = Boolean(course && (course.is_enrolled || course.is_owner || user?.role === 'instructor'))
  const lessonQuery = useGetLessonsQuery(
    { courseId: numericCourseId },
    { skip: Number.isNaN(numericCourseId) || !canAccessLessons },
  )
  const lessons = lessonQuery.data ?? []
  const activeLesson = lessons[0]

  if (courseQuery.isLoading) {
    return <LoadingScreen label="Loading course details" />
  }

  if (courseQuery.error) {
    return (
      <div className="panel">
        <p className="text-lg font-bold text-white">Course not found.</p>
        <p className="mt-2 text-sm text-slate-300">
          {getErrorMessage(courseQuery.error, 'The course may have been removed or you may not have access.')}
        </p>
      </div>
    )
  }

  if (!course) {
    return (
      <div className="panel">
        <p className="text-lg font-bold text-white">Course not found.</p>
        <p className="mt-2 text-sm text-slate-300">The course may have been removed or you may not have access.</p>
      </div>
    )
  }

  const canLearn = canAccessLessons

  const handleEnroll = async () => {
    try {
      await enrollCourse(course.id).unwrap()
      setEnrollMessage('Enrollment successful. Refreshing course access...')
    } catch (error) {
      setEnrollMessage(getErrorMessage(error, 'Unable to enroll in this course.'))
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Course Details"
        title={course.title}
        description={course.description}
        action={
          <div className="flex flex-wrap gap-3">
            {user?.role === 'instructor' && course.is_owner ? (
              <Link
                to="/instructor"
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-bold text-white hover:bg-white/10"
              >
                Manage
              </Link>
            ) : null}
            {!course.is_enrolled && user?.role === 'student' ? (
              <button
                type="button"
                onClick={handleEnroll}
                disabled={isEnrolling}
                className="rounded-2xl bg-gradient-to-r from-blue-500 to-emerald-500 px-4 py-3 text-sm font-extrabold text-slate-950 disabled:opacity-60"
              >
                {isEnrolling ? 'Enrolling...' : 'Enroll now'}
              </button>
            ) : null}
            {canLearn ? (
              <Link
                to={`/learn/${course.id}`}
                className="rounded-2xl bg-gradient-to-r from-blue-500 to-emerald-500 px-4 py-3 text-sm font-extrabold text-slate-950"
              >
                Start learning
              </Link>
            ) : null}
          </div>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="panel overflow-hidden">
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-blue-500/20 via-slate-800 to-emerald-500/25">
            {course.thumbnail_url ? (
              <img
                src={course.thumbnail_url}
                alt={course.title}
                className="h-72 w-full object-cover opacity-90"
              />
            ) : (
              <div className="flex h-72 items-center justify-center text-center">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.3em] text-blue-200">
                    {course.category?.name ?? 'Uncategorized'}
                  </p>
                  <h3 className="mt-3 text-3xl font-black text-white">{course.title}</h3>
                </div>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-800 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white backdrop-blur">
                {course.category?.name ?? 'Uncategorized'}
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white backdrop-blur">
                {course.lesson_count} lessons
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white backdrop-blur">
                {course.enrollment_count} enrollments
              </span>
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {[
              ['Instructor', course.instructor.full_name],
              ['Created', new Date(course.created_at).toLocaleDateString()],
              ['Status', course.is_enrolled ? 'Enrolled' : course.is_owner ? 'Instructor access' : 'Preview only'],
            ].map(([label, value]) => (
              <div key={label} className="rounded-3xl border border-white/10 bg-slate-800 p-4">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-300">{label}</p>
                <p className="mt-2 text-sm font-bold text-white">{value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <SectionHeader
            eyebrow="Lessons"
            title="Course contents"
            description="Lessons are ordered and gated by enrollment where required."
          />
          {lessonQuery.isLoading ? (
            <LoadingScreen label="Loading lessons" />
          ) : lessonQuery.error ? (
            <div className="rounded-3xl border border-amber-400/20 bg-amber-500/10 p-4 text-sm text-amber-100">
              {getErrorMessage(
                lessonQuery.error,
                'Enroll in the course to unlock the lesson list, or open it as the instructor.',
              )}
            </div>
          ) : lessons.length ? (
            <div className="space-y-3">
              {lessons.map((lesson) => (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => navigate(`/learn/${course.id}`)}
                  className={[
                    'w-full rounded-3xl border px-4 py-4 text-left transition',
                    lesson.id === activeLesson?.id
                      ? 'border-blue-500/30 bg-blue-500/10'
                      : 'border-white/10 bg-slate-800 hover:border-white/20 hover:bg-white/5',
                  ].join(' ')}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-white">
                        {lesson.order}. {lesson.title}
                      </p>
                      <p className="mt-1 text-sm text-slate-300 line-clamp-2">{lesson.content}</p>
                    </div>
                    <span className="rounded-full border border-white/10 px-3 py-1 text-xs font-bold text-slate-300">
                      Lesson
                    </span>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-white/10 p-8 text-center">
              <p className="text-lg font-bold text-white">No lessons yet</p>
              <p className="mt-2 text-sm text-slate-300">The instructor has not published lessons for this course.</p>
            </div>
          )}
          {enrollMessage ? (
            <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300">
              {enrollMessage}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
