export type Role = 'student' | 'instructor'

export interface User {
  id: number
  full_name: string
  email: string
  role: Role
  created_at: string
}

export interface Category {
  id: number
  name: string
  course_count?: number
  created_at?: string
}

export interface Lesson {
  id: number
  course: number
  course_title?: string
  title: string
  content: string
  video_url: string
  order: number
  created_at: string
  updated_at: string
}

export interface Course {
  id: number
  title: string
  description: string
  thumbnail?: string | null
  thumbnail_url?: string | null
  category: Category | null
  instructor: Pick<User, 'id' | 'full_name' | 'email' | 'role'>
  lesson_count: number
  enrollment_count: number
  is_enrolled?: boolean
  is_owner?: boolean
  lessons?: Lesson[]
  created_at: string
  updated_at?: string
}

export interface Enrollment {
  id: number
  student: Pick<User, 'id' | 'full_name' | 'email' | 'role'>
  course: Course
  course_id?: number
  enrollment_date: string
}

export interface DashboardSummary {
  total_courses: number
  total_students: number
  total_enrollments: number
  my_courses: number
  recent_courses: Course[]
}

export interface AuthResponse {
  access: string
  refresh: string
  user: User
}

export interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  user: User | null
}

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput extends LoginInput {
  full_name: string
  role: Role
}

export interface ProfileInput {
  full_name: string
  email: string
  password?: string
}

export interface CourseInput {
  title: string
  description: string
  category_id?: number
  category_name?: string
  thumbnail?: File | null
}

export interface LessonInput {
  course: number
  title: string
  content: string
  video_url: string
  order: number
}
