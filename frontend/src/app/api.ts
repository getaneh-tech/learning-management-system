import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react'

import { clearCredentials, setCredentials, setUser, updateTokens } from '../features/auth/authSlice'
import type {
  AuthResponse,
  Category,
  Course,
  CourseInput,
  DashboardSummary,
  Enrollment,
  Lesson,
  LessonInput,
  LoginInput,
  ProfileInput,
  RegisterInput,
  User,
} from '../lib/types'
import type { RootState } from './store'

const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api'

const rawBaseQuery = fetchBaseQuery({
  baseUrl: apiUrl,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.accessToken
    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }
    return headers
  },
})

const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  const request = typeof args === 'string' ? { url: args } : args
  let result = await rawBaseQuery(args, api, extraOptions)

  if (
    result.error?.status === 401 &&
    !String(request.url).includes('/auth/refresh')
  ) {
    const state = api.getState() as RootState
    const refresh = state.auth.refreshToken
    if (refresh) {
      const refreshResult = await rawBaseQuery(
        { url: '/auth/refresh', method: 'POST', body: { refresh } },
        api,
        extraOptions,
      )

      if (refreshResult.data) {
        const payload = refreshResult.data as { access: string; refresh?: string }
        api.dispatch(
          updateTokens({
            accessToken: payload.access,
            refreshToken: payload.refresh ?? refresh,
          }),
        )
        result = await rawBaseQuery(args, api, extraOptions)
      } else {
        api.dispatch(clearCredentials())
      }
    }
  }

  return result
}

const toFormData = (payload: CourseInput) => {
  const formData = new FormData()
  formData.append('title', payload.title)
  formData.append('description', payload.description)
  if (payload.category_id) {
    formData.append('category_id', String(payload.category_id))
  }
  if (payload.category_name) {
    formData.append('category_name', payload.category_name)
  }
  if (payload.thumbnail instanceof File) {
    formData.append('thumbnail', payload.thumbnail)
  }
  return formData
}

const toLessonBody = (payload: LessonInput) => ({
  course: payload.course,
  title: payload.title,
  content: payload.content,
  video_url: payload.video_url,
  order: payload.order,
})

export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Auth', 'Dashboard', 'Course', 'Category', 'Lesson', 'Enrollment', 'MyCourses'],
  endpoints: (builder) => ({
    login: builder.mutation<AuthResponse, LoginInput>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          dispatch(
            setCredentials({
              accessToken: data.access,
              refreshToken: data.refresh,
              user: data.user,
            }),
          )
        } catch {
          // handled in UI
        }
      },
      invalidatesTags: ['Auth'],
    }),
    register: builder.mutation<AuthResponse, RegisterInput>({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          dispatch(
            setCredentials({
              accessToken: data.access,
              refreshToken: data.refresh,
              user: data.user,
            }),
          )
        } catch {
          // handled in UI
        }
      },
      invalidatesTags: ['Auth'],
    }),
    getProfile: builder.query<User, void>({
      query: () => '/auth/profile',
      providesTags: ['Auth'],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          dispatch(setUser(data))
        } catch {
          // handled by reauth / UI
        }
      },
    }),
    updateProfile: builder.mutation<User, ProfileInput>({
      query: (body) => ({ url: '/auth/profile', method: 'PATCH', body }),
      invalidatesTags: ['Auth'],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          dispatch(setUser(data))
        } catch {
          // handled in UI
        }
      },
    }),
    logout: builder.mutation<void, string>({
      query: (refresh) => ({ url: '/auth/logout', method: 'POST', body: { refresh } }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled
        } finally {
          dispatch(clearCredentials())
        }
      },
    }),
    getDashboardSummary: builder.query<DashboardSummary, void>({
      query: () => '/dashboard/summary',
      providesTags: ['Dashboard'],
    }),
    getCategories: builder.query<Category[], void>({
      query: () => '/categories',
      providesTags: ['Category'],
    }),
    getCourses: builder.query<Course[], { search?: string; category?: string } | void>({
      query: (params) => ({
        url: '/courses',
        params: params ?? undefined,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.map((course) => ({ type: 'Course' as const, id: course.id })),
              { type: 'Course' as const, id: 'LIST' },
            ]
          : [{ type: 'Course' as const, id: 'LIST' }],
    }),
    getCourse: builder.query<Course, number>({
      query: (id) => `/courses/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Course', id }],
    }),
    createCourse: builder.mutation<Course, CourseInput>({
      query: (body) => ({ url: '/courses', method: 'POST', body: toFormData(body) }),
      invalidatesTags: ['Course', 'Dashboard', 'MyCourses'],
    }),
    updateCourse: builder.mutation<Course, { id: number; body: CourseInput }>({
      query: ({ id, body }) => ({ url: `/courses/${id}`, method: 'PUT', body: toFormData(body) }),
      invalidatesTags: ['Course', 'Dashboard', 'MyCourses'],
    }),
    deleteCourse: builder.mutation<void, number>({
      query: (id) => ({ url: `/courses/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Course', 'Dashboard', 'MyCourses', 'Lesson'],
    }),
    getLessons: builder.query<Lesson[], { courseId?: number } | void>({
      query: (params) => ({
        url: '/lessons',
        params: params?.courseId ? { course_id: params.courseId } : undefined,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.map((lesson) => ({ type: 'Lesson' as const, id: lesson.id })),
              { type: 'Lesson' as const, id: 'LIST' },
            ]
          : [{ type: 'Lesson' as const, id: 'LIST' }],
    }),
    createLesson: builder.mutation<Lesson, LessonInput>({
      query: (body) => ({ url: '/lessons', method: 'POST', body: toLessonBody(body) }),
      invalidatesTags: ['Lesson', 'Course', 'Dashboard', 'MyCourses'],
    }),
    updateLesson: builder.mutation<Lesson, { id: number; body: LessonInput }>({
      query: ({ id, body }) => ({ url: `/lessons/${id}`, method: 'PUT', body: toLessonBody(body) }),
      invalidatesTags: ['Lesson', 'Course', 'Dashboard', 'MyCourses'],
    }),
    deleteLesson: builder.mutation<void, number>({
      query: (id) => ({ url: `/lessons/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Lesson', 'Course', 'Dashboard', 'MyCourses'],
    }),
    enrollCourse: builder.mutation<Enrollment, number>({
      query: (courseId) => ({ url: '/enrollments', method: 'POST', body: { course_id: courseId } }),
      invalidatesTags: ['Enrollment', 'Course', 'Dashboard', 'MyCourses'],
    }),
    getMyCourses: builder.query<Course[], void>({
      query: () => '/my-courses',
      providesTags: ['MyCourses'],
    }),
    getEnrollments: builder.query<Enrollment[], void>({
      query: () => '/enrollments/all',
      providesTags: ['Enrollment'],
    }),
  }),
})

export const {
  useLoginMutation,
  useRegisterMutation,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useLogoutMutation,
  useGetDashboardSummaryQuery,
  useGetCategoriesQuery,
  useGetCoursesQuery,
  useGetCourseQuery,
  useCreateCourseMutation,
  useUpdateCourseMutation,
  useDeleteCourseMutation,
  useGetLessonsQuery,
  useCreateLessonMutation,
  useUpdateLessonMutation,
  useDeleteLessonMutation,
  useEnrollCourseMutation,
  useGetMyCoursesQuery,
  useGetEnrollmentsQuery,
} = api
