import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export const registerSchema = loginSchema.extend({
  full_name: z.string().min(2, 'Full name is required'),
  role: z.enum(['student', 'instructor']),
})

export const profileSchema = z.object({
  full_name: z.string().min(2, 'Full name is required'),
  email: z.string().min(1, 'Email is required').email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters').optional().or(z.literal('')),
})

export const courseSchema = z.object({
  title: z.string().min(3, 'Course title is required'),
  description: z.string().min(10, 'Course description is required'),
  category_id: z.coerce.number().int().positive().optional(),
  category_name: z.string().optional(),
  thumbnail: z.any().optional(),
})

export const lessonSchema = z.object({
  course: z.coerce.number().int().positive(),
  title: z.string().min(3, 'Lesson title is required'),
  content: z.string().min(10, 'Lesson content is required'),
  video_url: z.string().url('Enter a valid video URL').or(z.literal('')).default(''),
  order: z.coerce.number().int().positive(),
})

export function toFieldErrors(error: z.ZodError) {
  return error.issues.reduce<Record<string, string>>((acc, issue) => {
    const key = issue.path.join('.') || 'form'
    acc[key] = issue.message
    return acc
  }, {})
}
