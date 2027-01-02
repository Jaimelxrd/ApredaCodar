export type Role = 'STUDENT' | 'TEACHER' | 'ADMIN'
export type UserStatus = 'ACTIVE' | 'BLOCKED' | 'INACTIVE'
export interface User { id: string; firstName: string; lastName: string; email: string; phoneNumber?: string; profilePhotoUrl?: string; role: Role; status: UserStatus }
export interface AuthResponse { accessToken: string; tokenType: string; expiresIn: number; user: User }
export interface Page<T> { content: T[]; page: number; size: number; totalElements: number; totalPages: number; first: boolean; last: boolean }
export type CourseStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'PUBLISHED' | 'REJECTED' | 'ARCHIVED'
export type CurriculumMode = 'MODULES' | 'DIRECT_LESSONS'
export type ContentLabel = 'NEW' | 'PROMOTION' | 'LAUNCH_PRICE' | 'FEATURED' | 'BESTSELLER' | 'GUIDE' | 'TUTORIAL' | 'TIPS'
export interface TeacherSummary { id?: string; firstName?: string; lastName?: string; name?: string; professionalTitle?: string }
export interface Course { id: string; title: string; slug: string; shortDescription: string; description?: string; coverImageUrl?: string; price: number; currency: string; durationHours?: number; prerequisites?: string; learningOutcomes?: string; teacher?: TeacherSummary; curriculumMode: CurriculumMode; status?: CourseStatus; labels?: ContentLabel[] }
export interface LessonSummary { id: string; title: string; description?: string; position: number; moduleId?: string }
export interface Lesson extends LessonSummary { courseId: string; youtubeVideoId: string; videoDurationSeconds?: number; resources?: Resource[] }
export interface Module { id: string; title: string; description?: string; position: number; lessons?: LessonSummary[] }
export interface Resource { id: string; name: string; description?: string; fileName?: string; mimeType?: string; fileSizeBytes?: number }
export type EnrollmentStatus = 'PENDING_PAYMENT' | 'UNDER_REVIEW' | 'ACTIVE' | 'REJECTED' | 'REVOKED'
export interface Enrollment { id: string; course?: Course; courseId?: string; courseTitle?: string; student?: User; status: EnrollmentStatus; source: 'PAYMENT' | 'ADMIN' | 'FREE'; agreedPrice: number; enrolledAt: string; activatedAt?: string }
export interface LearningProgress { enrollmentId: string; courseId: string; completedLessonIds: string[]; completedLessons: number; totalLessons: number; progressPercent: number }
export interface Payment { id: string; enrollmentId: string; amount: number; currency: string; method: 'MPESA' | 'EMOLA'; transactionReference?: string; payerContact?: string; status: 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED'; submittedAt: string; reviewedAt?: string; rejectionReason?: string }
export interface BlogPost { id: string; title: string; slug: string; excerpt: string; content: string; coverImageUrl?: string; authorId?: string; authorName?: string; publishedAt?: string; status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED' | string; labels?: ContentLabel[] }
export interface CourseStudent { enrollmentId: string; studentId: string; firstName: string; lastName: string; email: string; enrolledAt: string; status: EnrollmentStatus }
export interface Comment { id: string; authorId?: string; authorName?: string; author?: { firstName?: string; lastName?: string; name?: string }; content: string; createdAt: string; status?: 'VISIBLE' | 'HIDDEN' | string }
export interface Question { id: string; courseId?: string; courseTitle?: string; lessonId: string; lessonTitle?: string; videoUrl?: string; studentId: string; studentName: string; content: string; status: 'OPEN' | 'ANSWERED' | 'CLOSED'; replies: Reply[]; createdAt: string }
export interface Reply { id: string; authorId: string; authorName: string; content: string; createdAt: string }
export interface AuditLog { id: string; actorId: string; action: string; entityType: string; entityId: string; details: Record<string, unknown>; createdAt: string }

export interface UserNotification { id: string; type: string; title: string; message: string; link?: string; createdAt: string; readAt?: string }

export interface FinalExamQuestion { id?: string; prompt: string; options: string[]; correctOption?: string }
export interface FinalExamAdmin { id?: string | null; courseId: string; courseTitle: string; durationMinutes: number; questions: FinalExamQuestion[]; locked: boolean }
export interface FinalExamAttempt { id: string; attemptNumber: number; startedAt: string; endsAt: string; submittedAt?: string; score?: number; passed: boolean }
export interface StudentFinalExam { examId?: string | null; courseTitle: string; durationMinutes: number; attemptsUsed: number; attemptsRemaining: number; lessonsCompleted: number; lessonsTotal: number; passed: boolean; currentAttempt?: FinalExamAttempt | null; lastAttempt?: FinalExamAttempt | null; questions: FinalExamQuestion[] }
export interface FinalExamResult { attemptId: string; attemptNumber: number; score: number; passed: boolean; attemptsRemaining: number; timeExpired: boolean; certificateCode?: string | null }
export interface CourseCertificate { verificationCode: string; studentName: string; courseTitle: string; score: number; issuedAt: string; valid: boolean }
