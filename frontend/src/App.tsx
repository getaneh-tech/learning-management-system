import { Navigate, Route, Routes } from 'react-router-dom'

import { Layout } from './components/Layout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { useAppSelector } from './app/hooks'
import { useGetProfileQuery } from './app/api'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { DashboardPage } from './pages/DashboardPage'
import { CoursesPage } from './pages/CoursesPage'
import { CourseDetailsPage } from './pages/CourseDetailsPage'
import { InstructorPage } from './pages/InstructorPage'
import { MyCoursesPage } from './pages/MyCoursesPage'
import { LearningPage } from './pages/LearningPage'
import { ProfilePage } from './pages/ProfilePage'
import { LoadingScreen } from './components/LoadingScreen'
import { selectAuthToken } from './features/auth/authSlice'

function App() {
  const token = useAppSelector(selectAuthToken)
  const { isLoading } = useGetProfileQuery(undefined, {
    skip: !token,
  })

  if (token && isLoading) {
    return <LoadingScreen label="Syncing your LMS session" />
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="courses" element={<CoursesPage />} />
        <Route path="courses/:courseId" element={<CourseDetailsPage />} />
        <Route path="instructor" element={<InstructorPage />} />
        <Route path="my-courses" element={<MyCoursesPage />} />
        <Route path="learn/:courseId" element={<LearningPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to={token ? '/dashboard' : '/login'} replace />} />
    </Routes>
  )
}

export default App
