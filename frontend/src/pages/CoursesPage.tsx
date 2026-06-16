import { useDeferredValue, useState } from 'react'
import { Link } from 'react-router-dom'

import { useAppSelector } from '../app/hooks'
import { useGetCategoriesQuery, useGetCoursesQuery } from '../app/api'
import { selectCurrentUser } from '../features/auth/authSlice'
import { getErrorMessage } from '../lib/errors'
import { SectionHeader } from '../components/SectionHeader'
import { LoadingScreen } from '../components/LoadingScreen'

export function CoursesPage() {
  const user = useAppSelector(selectCurrentUser)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const deferredSearch = useDeferredValue(search)

  const { data: categories = [] } = useGetCategoriesQuery()
  const { data: courses, isLoading, error } = useGetCoursesQuery({
    search: deferredSearch || undefined,
    category: category || undefined,
  })

  if (isLoading) {
    return <LoadingScreen label="Loading courses" />
  }

  if (error) {
    return (
      <div className="panel">
        <p className="text-lg font-bold text-white">Unable to load courses.</p>
        <p className="mt-2 text-sm text-slate-300">{getErrorMessage(error, 'Please check your connection and try again.')}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Course Library"
        title="Browse courses"
        description="Search, filter by category, and open any course to review its content."
        action={
          user?.role === 'instructor' ? (
            <Link
              to="/instructor"
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-bold text-white hover:bg-white/10"
            >
              Manage courses
            </Link>
          ) : null
        }
      />

      <div className="panel grid gap-4 lg:grid-cols-[1.4fr_0.7fr]">
        <div>
          <label className="label" htmlFor="course-search">
            Search
          </label>
          <input
            id="course-search"
            className="field"
            placeholder="Search by title, description, or category"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <div>
          <label className="label" htmlFor="course-category">
            Category
          </label>
          <select
            id="course-category"
            className="field"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {courses?.length ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => (
            <article
              key={course.id}
              className="group overflow-hidden rounded-3xl border border-white/10 bg-slate-800 transition hover:-translate-y-0.5 hover:border-blue-500/30"
            >
              <div className="relative h-40 overflow-hidden bg-gradient-to-br from-blue-500/20 via-slate-800 to-emerald-500/25">
                {course.thumbnail_url ? (
                  <img
                    src={course.thumbnail_url}
                    alt={course.title}
                    className="h-full w-full object-cover opacity-85 transition duration-300 group-hover:scale-105"
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-800 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-semibold text-white">
                  <span className="rounded-full bg-white/10 px-3 py-1 backdrop-blur">
                    {course.category?.name ?? 'Uncategorized'}
                  </span>
                  <span className="rounded-full bg-blue-500/15 px-3 py-1 text-blue-100 backdrop-blur">
                    {course.lesson_count} lessons
                  </span>
                </div>
              </div>

              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-white">{course.title}</h3>
                    <p className="mt-1 text-sm text-slate-300">{course.instructor.full_name}</p>
                  </div>
                  {course.is_owner ? (
                    <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-bold text-blue-100">
                      Owner
                    </span>
                  ) : null}
                </div>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-300">{course.description}</p>
                <div className="mt-5 flex items-center justify-between text-xs text-slate-300">
                  <span>{course.enrollment_count} enrollments</span>
                  <span>{course.created_at ? new Date(course.created_at).toLocaleDateString() : ''}</span>
                </div>
                <div className="mt-5 flex gap-3">
                  <Link
                    to={`/courses/${course.id}`}
                    className="flex-1 rounded-2xl bg-gradient-to-r from-blue-500 to-emerald-500 px-4 py-3 text-center text-sm font-extrabold text-slate-950"
                  >
                    View details
                  </Link>
                  <Link
                    to={`/learn/${course.id}`}
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-bold text-white hover:bg-white/10"
                  >
                    Learn
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="panel rounded-3xl border border-dashed border-white/10 p-10 text-center">
          <p className="text-xl font-bold text-white">No courses match your search</p>
          <p className="mt-2 text-sm text-slate-300">Try a different keyword or choose another category.</p>
        </div>
      )}
    </div>
  )
}
