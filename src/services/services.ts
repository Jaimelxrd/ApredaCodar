import { api, normalizeStorageDownloadUrl, pageParams, uploadFile } from './api'
import type { AuthResponse, BlogPost, Comment, Course, CourseCertificate, CourseStudent, Enrollment, FinalExamAdmin, FinalExamAttempt, FinalExamResult, LearningProgress, Lesson, Module, Page, Payment, Question, StudentFinalExam, User, UserNotification } from '../types'

export const authService = {
  register: async (body: Record<string, unknown>) => (await api.post<{ message: string }>('/auth/register', body, { timeout: 30000 })).data,
  verifyEmail: async (body: { email: string; code: string }) => (await api.post<AuthResponse>('/auth/verify-email', body)).data,
  resendVerification: async (email: string) => (await api.post<{ message: string }>('/auth/resend-verification', { email })).data,
  login: async (body: { email: string; password: string }) => (await api.post<AuthResponse>('/auth/login', body)).data,
  googleLogin: async (credential: string) => (await api.post<AuthResponse>('/auth/google', { credential })).data,
  refresh: async () => (await api.post<AuthResponse>('/auth/refresh')).data,
  logout: () => api.post('/auth/logout'),
  me: async () => (await api.get<User>('/auth/me')).data,
  forgot: (email: string) => api.post('/auth/forgot-password', { email }, { timeout: 20000 }),
  reset: (body: { token: string; password: string; confirmPassword: string }) => api.post('/auth/reset-password', body),
}
export const userService = { me: async () => (await api.get<User>('/users/me')).data, update: async (body: { firstName: string; lastName: string; phoneNumber?: string; profilePhotoKey?: string }) => (await api.put<User>('/users/me', body)).data, changePassword: (body: { currentPassword: string; newPassword: string; confirmPassword: string }) => api.put('/users/me/password', body), profilePhoto: (file: File) => uploadFile('/uploads/profile-photo', file), list: async (page = 0) => (await api.get<Page<User>>('/admin/users', { params: pageParams(page) })).data, adminUpdate: async (id: string, body: { firstName: string; lastName: string; phoneNumber?: string }) => (await api.put<User>(`/admin/users/${id}`, body)).data, adminEnrollments: async (id: string, page = 0) => (await api.get<Page<Enrollment>>(`/admin/users/${id}/enrollments`, { params: pageParams(page) })).data, adminPayments: async (id: string, page = 0) => (await api.get<Page<Payment>>(`/admin/users/${id}/payments`, { params: pageParams(page) })).data, block: (id: string) => api.patch(`/admin/users/${id}/block`), unblock: (id: string) => api.patch(`/admin/users/${id}/unblock`) }
export const fetchAdminUser = async (id: string) => (await api.get<User>(`/admin/users/${id}`)).data
export const courseService = {
  catalog: async (page = 0, q?: string) => (await api.get<Page<Course>>('/public/courses', { params: { ...pageParams(page, 20), ...(q?.trim() ? { q: q.trim() } : {}) } })).data,
  detail: async (slug: string) => (await api.get<Course>(`/public/courses/${slug}`)).data,
  modules: async (id: string) => (await api.get<Page<Module> | Module[]>(`/courses/${id}/modules`, { params: pageParams() })).data,
  adminModules: async (id: string) => (await api.get<Page<Module> | Module[]>(`/admin/courses/${id}/modules`, { params: pageParams() })).data,
  lessons: async (id: string) => (await api.get<Page<LessonSummary>>(`/courses/${id}/lessons`, { params: pageParams() })).data,
  adminLessons: async (id: string) => (await api.get<Page<LessonSummary>>(`/admin/courses/${id}/lessons`, { params: pageParams() })).data,
  lesson: async (id: string) => (await api.get<Lesson>(`/lessons/${id}`)).data,
  mine: async (page = 0) => (await api.get<Page<Course>>('/teacher/courses', { params: pageParams(page) })).data,
  teacherDetail: async (id: string) => (await api.get<Course>(`/teacher/courses/${id}`)).data,
  students: async (id: string, page = 0) => (await api.get<Page<CourseStudent>>(`/teacher/courses/${id}/students`, { params: pageParams(page) })).data,
  create: async (body: Record<string, unknown>) => (await api.post<Course>('/teacher/courses', body)).data,
  update: async (id: string, body: Record<string, unknown>) => (await api.put<Course>(`/teacher/courses/${id}`, body)).data,
  submit: (id: string) => api.post(`/teacher/courses/${id}/submit`),
  createModule: (id: string, body: unknown) => api.post(`/courses/${id}/modules`, body),
  updateModule: (id: string, body: unknown) => api.put(`/modules/${id}`, body),
  deleteModule: (id: string) => api.delete(`/modules/${id}`),
  reorderModule: (id: string, position: number) => api.patch(`/modules/${id}/reorder`, { position }),
  createLesson: (id: string, body: unknown) => api.post(`/courses/${id}/lessons`, body),
  updateLesson: (id: string, body: unknown) => api.put(`/lessons/${id}`, body),
  deleteLesson: (id: string) => api.delete(`/lessons/${id}`),
  reorderLesson: (id: string, position: number) => api.patch(`/lessons/${id}/reorder`, { position }),
  courseCover: (id: string, file: File) => uploadFile('/uploads/course-cover', file, { courseId: id }),
  lessonResource: (id: string, name: string, file: File) => { const form = new FormData(); form.append('name', name); form.append('file', file); return api.post(`/lessons/${id}/resources`, form) },
  adminList: async (page = 0) => (await api.get<Page<Course>>('/admin/courses', { params: pageParams(page) })).data,
  adminDetail: async (id: string) => (await api.get<Course>(`/admin/courses/${id}`)).data,
  adminUpdate: async (id: string, body: Record<string, unknown>) => (await api.put<Course>(`/admin/courses/${id}`, body)).data,
  approve: (id: string) => api.patch(`/admin/courses/${id}/approve`),
  reject: (id: string, rejectionReason: string) => api.patch(`/admin/courses/${id}/reject`, { rejectionReason }),
  archive: (id: string) => api.patch(`/admin/courses/${id}/archive`),
}
export type LessonSummary = import('../types').LessonSummary
export const enrollmentService = { mine: async () => (await api.get<Page<Enrollment>>('/enrollments/me', { params: pageParams() })).data, detail: async (id: string) => (await api.get<Enrollment>(`/enrollments/${id}`)).data, enroll: async (courseId: string) => (await api.post<Enrollment>(`/courses/${courseId}/enrollments`)).data, grant: (studentId: string, courseId: string, reason: string) => api.post('/admin/enrollments/grant', { studentId, courseId, reason }), revoke: (id: string, reason: string) => api.patch(`/admin/enrollments/${id}/revoke`, { reason }), list: async () => (await api.get<Page<Enrollment>>('/admin/enrollments', { params: pageParams() })).data }
export const learningProgressService = { get: async (enrollmentId: string) => (await api.get<LearningProgress>(`/enrollments/${enrollmentId}/progress`)).data, completeLesson: async (enrollmentId: string, lessonId: string) => (await api.post<LearningProgress>(`/enrollments/${enrollmentId}/lessons/${lessonId}/complete`)).data }
export const paymentService = { mine: async () => (await api.get<Page<Payment>>('/payments/me', { params: pageParams() })).data, submit: (enrollmentId: string, body: { method: string; payerContact: string; proofFileKey?: string }) => api.post(`/enrollments/${enrollmentId}/payments`, body), proof: (enrollmentId: string, file: File) => uploadFile('/uploads/payment-proof', file, { enrollmentId }), proofUrl: async (id: string, admin = false) => normalizeStorageDownloadUrl((await api.get<{ downloadUrl: string }>(`${admin ? '/admin' : ''}/payments/${id}/proof`)).data.downloadUrl), list: async (page = 0) => (await api.get<Page<Payment>>('/admin/payments', { params: pageParams(page) })).data, detail: async (id: string) => (await api.get<Payment>(`/admin/payments/${id}`)).data, approve: (id: string) => api.patch(`/admin/payments/${id}/approve`), reject: (id: string, rejectionReason: string) => api.patch(`/admin/payments/${id}/reject`, { rejectionReason }) }
export const blogService = { posts: async (page = 0) => (await api.get<Page<BlogPost>>('/public/blog/posts', { params: pageParams(page) })).data, adminPosts: async (page = 0) => (await api.get<Page<BlogPost>>('/admin/blog/posts', { params: pageParams(page) })).data, post: async (slug: string) => (await api.get<BlogPost>(`/public/blog/posts/${slug}`)).data, comments: async (id: string) => (await api.get<Page<Comment>>(`/blog/posts/${id}/comments`, { params: pageParams() })).data, comment: (id: string, content: string) => api.post(`/blog/posts/${id}/comments`, { content }), createPost: (body: unknown) => api.post('/admin/blog/posts', body), updatePost: (id: string, body: unknown) => api.put(`/admin/blog/posts/${id}`, body), publishPost: (id: string) => api.patch(`/admin/blog/posts/${id}/publish`), deletePost: (id: string) => api.delete(`/admin/blog/posts/${id}`), adminComments: async (id: string, page = 0) => (await api.get<Page<Comment>>(`/admin/blog/posts/${id}/comments`, { params: pageParams(page) })).data, updateComment: (id: string, content: string) => api.put<Comment>(`/admin/blog/comments/${id}`, { content }), deleteComment: (id: string) => api.delete(`/admin/blog/comments/${id}`), hideComment: (id: string) => api.patch(`/admin/blog/comments/${id}/hide`), uploadCover: (file: File) => uploadFile('/uploads/blog-cover', file) }
export const questionService = { list: async (lessonId: string) => (await api.get<Page<Question>>(`/lessons/${lessonId}/questions`, { params: pageParams() })).data, adminList: async (page = 0, filters: { status?: string; courseId?: string; studentId?: string } = {}) => (await api.get<Page<Question>>('/admin/questions', { params: { ...pageParams(page), ...filters } })).data, ask: (lessonId: string, content: string) => api.post(`/lessons/${lessonId}/questions`, { content }), reply: (id: string, content: string) => api.post(`/questions/${id}/replies`, { content }), close: (id: string) => api.patch(`/questions/${id}/close`) }
export const adminService = { teachers: async (page = 0) => (await api.get<Page<User>>('/admin/teachers', { params: pageParams(page) })).data, createTeacher: (body: unknown) => api.post('/admin/teachers', body), teacher: async (id: string) => (await api.get<User & Record<string, unknown>>(`/admin/teachers/${id}`)).data, teacherCourses: async (id: string, page = 0) => (await api.get<Page<Course>>(`/admin/teachers/${id}/courses`, { params: pageParams(page) })).data, updateTeacher: (id: string, body: unknown) => api.put(`/admin/teachers/${id}`, body), activateTeacher: (id: string) => api.patch(`/admin/teachers/${id}/activate`), deactivateTeacher: (id: string) => api.patch(`/admin/teachers/${id}/deactivate`), dashboard: async () => (await api.get<Record<string, unknown>>('/admin/dashboard')).data, settings: async () => (await api.get<Record<string, string>>('/public/settings')).data, updateSettings: (body: Record<string, string>) => api.put('/admin/settings', body), audit: async () => (await api.get<Page<import('../types').AuditLog>>('/admin/audit-logs', { params: pageParams() })).data }

export const notificationService = {
  mine: async () => (await api.get<Page<UserNotification>>('/notifications/me', { params: pageParams(0, 8) })).data,
  unreadCount: async () => (await api.get<{ count: number }>('/notifications/me/unread-count')).data.count,
  markRead: (id: string) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/me/read-all'),
}

export const finalExamService = {
  teacherExam: async (courseId: string) => (await api.get<FinalExamAdmin>(`/teacher/courses/${courseId}/final-exam`)).data,
  saveTeacherExam: async (courseId: string, body: { durationMinutes: number; questions: Array<{ prompt: string; optionA: string; optionB: string; optionC: string; optionD: string; correctOption: string }> }) => (await api.put<FinalExamAdmin>(`/teacher/courses/${courseId}/final-exam`, body)).data,
  studentExam: async (enrollmentId: string) => (await api.get<StudentFinalExam>(`/enrollments/${enrollmentId}/final-exam`)).data,
  start: async (enrollmentId: string) => (await api.post<FinalExamAttempt>(`/enrollments/${enrollmentId}/final-exam/attempts`)).data,
  submit: async (enrollmentId: string, attemptId: string, answers: Array<{ questionId: string; option: string }>) => (await api.post<FinalExamResult>(`/enrollments/${enrollmentId}/final-exam/attempts/${attemptId}/submit`, { answers })).data,
  certificate: async (enrollmentId: string) => (await api.get<CourseCertificate>(`/enrollments/${enrollmentId}/certificate`)).data,
  verify: async (code: string) => (await api.get<CourseCertificate>(`/public/certificates/${encodeURIComponent(code)}`)).data,
}
