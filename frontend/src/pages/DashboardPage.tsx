import { Link } from 'react-router-dom'

import { useAppSelector } from '../app/hooks'
import { useGetDashboardSummaryQuery } from '../app/api'
import { selectCurrentUser } from '../features/auth/authSlice'
import { getErrorMessage } from '../lib/errors'
import { SectionHeader } from '../components/SectionHeader'
import { StatCard } from '../components/StatCard'
import { LoadingScreen } from '../components/LoadingScreen'

export function DashboardPage() {
  const user = useAppSelector(selectCurrentUser)
  const { data, isLoading, error } = useGetDashboardSummaryQuery()

  if (isLoading) {
    return <LoadingScreen label="Loading dashboard" />
  }

  if (error || !data) {
    return (
      <div className="panel">
        <p className="text-lg font-bold text-white">Unable to load the dashboard.</p>
        <p className="mt-2 text-sm text-slate-300">{getErrorMessage(error, 'Please try again in a moment.')}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Overview"
        title={`Welcome back, ${user?.full_name ?? 'there'}`}
        description="Track the platform health, jump into your latest content, and manage your learning workflow."
        action={
          <Link
            to="/courses"
            className="rounded-2xl bg-gradient-to-r from-blue-500 to-emerald-500 px-4 py-3 text-sm font-extrabold text-slate-950"
          >
            Browse courses
          </Link>
        }
      />

      <div className="grid gap-4 lg:grid-cols-4 md:grid-cols-2">
        <StatCard label="Total Courses" value={data.total_courses} hint="Published courses in the catalog" />
        <StatCard label="Total Students" value={data.total_students} hint="Registered student accounts" />
        <StatCard label="Total Enrollments" value={data.total_enrollments} hint="Active course enrollments" />
        <StatCard
          label={user?.role === 'instructor' ? 'My Courses' : 'My Enrollments'}
          value={data.my_courses}
          hint={user?.role === 'instructor' ? 'Courses you manage' : 'Courses you have joined'}
        />
      </div>

      <div className="panel">
        <SectionHeader
          eyebrow="Quick Actions"
          title="Everything in one place"
          description="Use the shortcuts below to move between the core LMS workflows."
        />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ['All Courses', '/courses', 'Find, filter, and open courses'],
            ['My Courses', '/my-courses', 'Pick up where you left off'],
            ['Profile', '/profile', 'Update your account information'],
            ['Instructor Studio', '/instructor', 'Manage your courses and lessons'],
          ].map(([title, to, description]) => (
            <Link
              key={title}
              to={to}
              className="rounded-3xl border border-white/10 bg-slate-800 p-4 transition hover:-translate-y-0.5 hover:border-blue-500/30 hover:bg-slate-800/90"
            >
              <p className="text-sm font-bold text-white">{title}</p>
              <p className="mt-2 text-sm text-slate-300">{description}</p>
            </Link>
          ))}
        </div>
      </div>

      <div className="panel">
        <SectionHeader
          eyebrow="Recent"
          title="Recently updated courses"
          description="A quick look at the latest course activity in the system."
        />
        {data.recent_courses.length ? (
          <div className="grid gap-4 xl:grid-cols-3">
            {data.recent_courses.map((course) => (
              <Link
                key={course.id}
                to={`/courses/${course.id}`}
                className="group overflow-hidden rounded-3xl border border-white/10 bg-slate-800 transition hover:-translate-y-0.5 hover:border-blue-500/30"
              >
                <div className="h-32 bg-gradient-to-br from-blue-500/20 via-slate-800 to-emerald-500/20" />
                <div className="p-4">
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-300">
                    {course.category?.name ?? 'Uncategorized'}
                  </p>
                  <h3 className="mt-2 text-lg font-bold text-white">{course.title}</h3>
                  <p className="mt-2 line-clamp-3 text-sm text-slate-300">{course.description}</p>
                  <div className="mt-4 flex items-center justify-between text-xs text-slate-300">
                    <span>{course.lesson_count} lessons</span>
                    <span>{course.enrollment_count} enrollments</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-white/10 p-8 text-center">
            <p className="text-lg font-bold text-white">No courses yet</p>
            <p className="mt-2 text-sm text-slate-300">
              Once instructors publish courses, they will appear here automatically.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
