import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { useAppSelector } from '../app/hooks'
import { useGetCourseQuery, useGetLessonsQuery } from '../app/api'
import { selectCurrentUser } from '../features/auth/authSlice'
import { getErrorMessage } from '../lib/errors'
import { LoadingScreen } from '../components/LoadingScreen'
import { SectionHeader } from '../components/SectionHeader'

export function LearningPage() {
  const { courseId } = useParams()
  const numericCourseId = Number(courseId)
  const user = useAppSelector(selectCurrentUser)
  const [selectedLessonId, setSelectedLessonId] = useState<number | null>(null)

  const courseQuery = useGetCourseQuery(numericCourseId, { skip: Number.isNaN(numericCourseId) })
  const course = courseQuery.data
  const canAccessLessons = Boolean(course && (course.is_enrolled || course.is_owner || user?.role === 'instructor'))
  const lessonQuery = useGetLessonsQuery(
    { courseId: numericCourseId },
    { skip: Number.isNaN(numericCourseId) || !canAccessLessons },
  )

  const lessons = lessonQuery.data ?? []
  const activeLesson = (selectedLessonId ? lessons.find((lesson) => lesson.id === selectedLessonId) : lessons[0]) ?? null

  if (courseQuery.isLoading) {
    return <LoadingScreen label="Opening course" />
  }

  if (courseQuery.error || !course) {
    return (
      <div className="panel">
        <p className="text-lg font-bold text-white">Unable to open the course.</p>
        <p className="mt-2 text-sm text-slate-300">{getErrorMessage(courseQuery.error, 'Please return to the catalog.')}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Learning Page"
        title={course.title}
        description={course.description}
        action={
          <Link
            to={`/courses/${course.id}`}
            className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-bold text-white hover:bg-white/10"
          >
            Course details
          </Link>
        }
      />

      {!canAccessLessons ? (
        <div className="panel border border-amber-400/20 bg-amber-500/10">
          <p className="text-xl font-bold text-white">Unlock this course first</p>
          <p className="mt-2 text-sm text-amber-100/90">
            Students need to enroll before lessons become available. Open the course details page and complete enrollment.
          </p>
          <Link
            to={`/courses/${course.id}`}
            className="mt-4 inline-flex rounded-2xl bg-gradient-to-r from-blue-500 to-emerald-500 px-4 py-3 text-sm font-extrabold text-slate-950"
          >
            Go to course details
          </Link>
        </div>
      ) : lessonQuery.isLoading ? (
        <LoadingScreen label="Loading lesson content" />
      ) : lessonQuery.error ? (
        <div className="panel">
          <p className="text-lg font-bold text-white">Unable to load lessons.</p>
          <p className="mt-2 text-sm text-slate-300">{getErrorMessage(lessonQuery.error, 'Please try again shortly.')}</p>
        </div>
      ) : lessons.length ? (
        <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
          <aside className="panel">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold uppercase tracking-[0.25em] text-slate-300">Lessons</p>
              <span className="rounded-full bg-white/5 px-3 py-1 text-xs font-bold text-slate-300">
                {lessons.length}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {lessons.map((lesson) => (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setSelectedLessonId(lesson.id)}
                  className={[
                    'w-full rounded-3xl border px-4 py-4 text-left transition',
                    activeLesson?.id === lesson.id
                      ? 'border-blue-500/30 bg-blue-500/10'
                      : 'border-white/10 bg-slate-800 hover:border-white/20 hover:bg-white/5',
                  ].join(' ')}
                >
                  <p className="text-sm font-bold text-white">
                    {lesson.order}. {lesson.title}
                  </p>
                  <p className="mt-1 text-sm text-slate-300 line-clamp-2">{lesson.content}</p>
                </button>
              ))}
            </div>
          </aside>

          <section className="panel">
            {activeLesson ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.3em] text-blue-300">Active lesson</p>
                    <h3 className="mt-2 text-2xl font-black tracking-tight text-white">{activeLesson.title}</h3>
                  </div>
                  <span className="rounded-full border border-white/10 px-3 py-1 text-xs font-bold text-slate-300">
                    Order {activeLesson.order}
                  </span>
                </div>

                <div className="mt-5 rounded-3xl border border-white/10 bg-slate-800 p-5">
                  <p className="whitespace-pre-line text-sm leading-7 text-slate-300">{activeLesson.content}</p>
                </div>

                {activeLesson.video_url ? (
                  <a
                    href={activeLesson.video_url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-5 inline-flex rounded-2xl bg-gradient-to-r from-blue-500 to-emerald-500 px-4 py-3 text-sm font-extrabold text-slate-950"
                  >
                    Open video resource
                  </a>
                ) : null}
              </>
            ) : (
              <div className="rounded-3xl border border-dashed border-white/10 p-8 text-center">
                <p className="text-lg font-bold text-white">Choose a lesson</p>
                <p className="mt-2 text-sm text-slate-300">Select a lesson from the sidebar to start learning.</p>
              </div>
            )}
          </section>
        </div>
      ) : (
        <div className="panel rounded-3xl border border-dashed border-white/10 p-8 text-center">
          <p className="text-xl font-bold text-white">No lessons published yet</p>
          <p className="mt-2 text-sm text-slate-300">
            The instructor has not added any lessons to this course. Check back soon.
          </p>
        </div>
      )}
    </div>
  )
}
