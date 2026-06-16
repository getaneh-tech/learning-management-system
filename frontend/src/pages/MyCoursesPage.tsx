import { Link } from 'react-router-dom'

import { useGetMyCoursesQuery } from '../app/api'
import { getErrorMessage } from '../lib/errors'
import { LoadingScreen } from '../components/LoadingScreen'
import { SectionHeader } from '../components/SectionHeader'

export function MyCoursesPage() {
  const { data: courses = [], isLoading, error } = useGetMyCoursesQuery()

  if (isLoading) {
    return <LoadingScreen label="Loading your courses" />
  }

  if (error) {
    return (
      <div className="panel">
        <p className="text-lg font-bold text-white">Unable to load your courses.</p>
        <p className="mt-2 text-sm text-slate-300">{getErrorMessage(error, 'Please try again shortly.')}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Student Space"
        title="My enrolled courses"
        description="Continue learning from where you left off."
      />

      {courses.length ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => (
            <article
              key={course.id}
              className="overflow-hidden rounded-3xl border border-white/10 bg-slate-800"
            >
              <div className="h-36 bg-gradient-to-br from-blue-500/20 via-slate-800 to-emerald-500/20">
                {course.thumbnail_url ? (
                  <img src={course.thumbnail_url} alt={course.title} className="h-full w-full object-cover opacity-90" />
                ) : null}
              </div>
              <div className="p-5">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-300">{course.category?.name ?? 'General'}</p>
                <h3 className="mt-2 text-lg font-bold text-white">{course.title}</h3>
                <p className="mt-2 line-clamp-3 text-sm text-slate-300">{course.description}</p>
                <div className="mt-4 flex items-center justify-between text-xs text-slate-300">
                  <span>{course.lesson_count} lessons</span>
                  <span>{course.instructor.full_name}</span>
                </div>
                <Link
                  to={`/learn/${course.id}`}
                  className="mt-5 inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-blue-500 to-emerald-500 px-4 py-3 text-sm font-extrabold text-slate-950"
                >
                  Continue learning
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="panel rounded-3xl border border-dashed border-white/10 p-10 text-center">
          <p className="text-xl font-bold text-white">No enrollments yet</p>
          <p className="mt-2 text-sm text-slate-300">
            Browse the course catalog, enroll in a course, and your learning space will appear here.
          </p>
        </div>
      )}
    </div>
  )
}
