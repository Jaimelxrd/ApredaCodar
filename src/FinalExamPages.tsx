import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, ArrowRight, Award, Clock3, Plus, Printer, Trash2 } from 'lucide-react'
import { errorMessage } from './services/api'
import { enrollmentService, finalExamService } from './services/services'
import type { CourseCertificate, FinalExamQuestion, StudentFinalExam } from './types'

type DraftQuestion = { prompt: string; optionA: string; optionB: string; optionC: string; optionD: string; correctOption: string }
const emptyQuestion = (): DraftQuestion => ({ prompt: '', optionA: '', optionB: '', optionC: '', optionD: '', correctOption: 'A' })

export function TeacherFinalExamEditor({ courseId }: { courseId: string }) {
  const client = useQueryClient()
  const query = useQuery({ queryKey: ['teacher-final-exam', courseId], queryFn: () => finalExamService.teacherExam(courseId) })
  const [duration, setDuration] = useState('30')
  const [questions, setQuestions] = useState<DraftQuestion[]>([emptyQuestion()])
  useEffect(() => {
    if (!query.data) return
    setDuration(query.data.durationMinutes ? String(query.data.durationMinutes) : '30')
    setQuestions(query.data.questions.length ? query.data.questions.map(question => ({ prompt: question.prompt, optionA: question.options[0] || '', optionB: question.options[1] || '', optionC: question.options[2] || '', optionD: question.options[3] || '', correctOption: question.correctOption || 'A' })) : [emptyQuestion()])
  }, [query.data])
  const save = useMutation({ mutationFn: () => finalExamService.saveTeacherExam(courseId, { durationMinutes: Number(duration), questions }), onSuccess: async () => { await client.invalidateQueries({ queryKey: ['teacher-final-exam', courseId] }) } })
  const update = (index: number, field: keyof DraftQuestion, value: string) => setQuestions(current => current.map((question, i) => i === index ? { ...question, [field]: value } : question))
  if (query.isLoading) return <section className="dash-panel"><p>A carregar o exame final...</p></section>
  if (query.error) return <section className="dash-panel"><p>{errorMessage(query.error)}</p></section>
  const locked = query.data?.locked || false
  return <section className="dash-panel final-exam-editor">
    <div className="panel-heading"><div><h2>Exame final e certificado</h2><p>O exame fica disponível depois de o estudante concluir todas as aulas. A aprovação exige 16/20.</p></div></div>
    {locked ? <div className="exam-locked-note">Um estudante já iniciou o exame. A configuração está bloqueada para preservar as tentativas e os certificados emitidos.</div> : <form className="form-stack" onSubmit={event => { event.preventDefault(); save.mutate() }}>
      <label>Tempo para realizar o exame (minutos)<input type="number" min="1" max="240" value={duration} onChange={event => setDuration(event.target.value)} required/><small>O cronómetro começa quando o estudante inicia uma tentativa. Cada estudante tem até 5 tentativas.</small></label>
      {questions.map((question, index) => <fieldset className="exam-question-editor" key={index}><legend>Pergunta {index + 1}</legend><button className="exam-remove-question" type="button" aria-label={`Remover pergunta ${index + 1}`} disabled={questions.length <= 1} onClick={() => setQuestions(current => current.filter((_, i) => i !== index))}><Trash2 size={15}/></button><label>Enunciado<textarea maxLength={3000} value={question.prompt} onChange={event => update(index, 'prompt', event.target.value)} required/></label><div className="form-row">{(['A', 'B', 'C', 'D'] as const).map(letter => { const field = `option${letter}` as keyof DraftQuestion; return <label key={letter}>Opção {letter}<input maxLength={500} value={question[field]} onChange={event => update(index, field, event.target.value)} required/></label> })}</div><label>Resposta correta<select value={question.correctOption} onChange={event => update(index, 'correctOption', event.target.value)}>{['A', 'B', 'C', 'D'].map(letter => <option key={letter} value={letter}>Opção {letter}</option>)}</select></label></fieldset>)}
      <button className="button button-outline" type="button" onClick={() => setQuestions(current => [...current, emptyQuestion()])}><Plus size={15}/> Adicionar pergunta</button>
      {save.error && <p className="notice">{errorMessage(save.error)}</p>}{save.isSuccess && <p className="notice notice-success">Exame guardado. Os estudantes verão o exame depois de concluir todas as aulas.</p>}
      <button className="button button-primary" disabled={save.isPending}>{save.isPending ? 'A guardar...' : 'Guardar exame final'}</button>
    </form>}
  </section>
}

function CertificateCard({ certificate }: { certificate: CourseCertificate }) {
  const issued = new Intl.DateTimeFormat('pt-MZ', { dateStyle: 'long' }).format(new Date(certificate.issuedAt))
  return <section className="certificate-paper" aria-label="Certificado de conclusão">
    <div className="certificate-brand">APRENDA A CODAR</div><Award className="certificate-award" size={42}/><span className="certificate-kicker">CERTIFICADO DE CONCLUSÃO</span>
    <h1>Certificamos que</h1><h2>{certificate.studentName}</h2><p>concluiu todas as aulas e foi aprovado no exame final do curso</p><h3>{certificate.courseTitle}</h3>
    <div className="certificate-score">Nota final <strong>{Number(certificate.score).toLocaleString('pt-MZ')}/20</strong></div>
    <div className="certificate-footer"><span>Emitido em {issued}</span><span>Código de verificação: <strong>{certificate.verificationCode}</strong></span></div>
    <Link className="certificate-verify-link" to={`/certificados/verificar/${certificate.verificationCode}`}>Verificar autenticidade</Link>
    <button className="button button-primary certificate-print" onClick={() => window.print()}><Printer size={16}/> Imprimir ou guardar como PDF</button>
  </section>
}

export function StudentFinalExamPage() {
  const { courseId = '' } = useParams()
  const client = useQueryClient()
  const enrollments = useQuery({ queryKey: ['enrollments'], queryFn: () => enrollmentService.mine() })
  const enrollment = enrollments.data?.content.find(item => (item.course?.id || item.courseId) === courseId && item.status === 'ACTIVE')
  const query = useQuery({ queryKey: ['student-final-exam', enrollment?.id], queryFn: () => finalExamService.studentExam(enrollment!.id), enabled: !!enrollment?.id })
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [secondsLeft, setSecondsLeft] = useState(0)
  const autoSubmitted = useRef('')
  const start = useMutation({ mutationFn: () => finalExamService.start(enrollment!.id), onSuccess: async () => { setAnswers({}); await client.invalidateQueries({ queryKey: ['student-final-exam', enrollment?.id] }) } })
  const submit = useMutation({ mutationFn: (values: Record<string, string>) => finalExamService.submit(enrollment!.id, query.data!.currentAttempt!.id, Object.entries(values).map(([questionId, option]) => ({ questionId, option }))), onSuccess: async () => { await client.invalidateQueries({ queryKey: ['student-final-exam', enrollment?.id] }); await client.invalidateQueries({ queryKey: ['course-certificate', enrollment?.id] }) } })
  const attempt = query.data?.currentAttempt
  useEffect(() => { setAnswers({}); autoSubmitted.current = '' }, [attempt?.id])
  useEffect(() => {
    if (!attempt) { setSecondsLeft(0); return }
    const update = () => {
      const left = Math.max(0, Math.ceil((new Date(attempt.endsAt).getTime() - Date.now()) / 1000))
      setSecondsLeft(left)
      if (left === 0 && autoSubmitted.current !== attempt.id && !submit.isPending) {
        autoSubmitted.current = attempt.id
        submit.mutate(answers)
      }
    }
    update()
    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [attempt?.id, attempt?.endsAt, answers, submit.isPending])
  const certificate = useQuery({ queryKey: ['course-certificate', enrollment?.id], queryFn: () => finalExamService.certificate(enrollment!.id), enabled: !!enrollment?.id && !!query.data?.passed })
  if (enrollments.isLoading || (enrollment && query.isLoading)) return <div className="container page-space">A carregar o exame...</div>
  if (!enrollment) return <div className="container page-space"><Link className="back-link" to="/estudante/cursos"><ArrowLeft size={15}/> Os meus cursos</Link><p>Não foi encontrada uma inscrição ativa neste curso.</p></div>
  if (query.error) return <div className="container page-space"><p className="notice">{errorMessage(query.error)}</p></div>
  const exam = query.data as StudentFinalExam
  const allAnswered = exam.questions.length > 0 && exam.questions.every(question => !!answers[question.id || ''])
  return <div className="page-wrap"><div className="container final-exam-page"><Link className="back-link" to={`/estudante/cursos/${courseId}/aprender`}><ArrowLeft size={15}/> Voltar ao curso</Link>
    <header className="final-exam-heading"><span className="section-kicker">ETAPA FINAL DO CURSO</span><h1>{exam.courseTitle}</h1><p>Conclua todas as aulas e alcance pelo menos 16/20 no exame para receber o certificado.</p></header>
    {exam.passed ? certificate.data ? <CertificateCard certificate={certificate.data}/> : <p>A preparar o certificado...</p> : !exam.examId ? <section className="dash-panel"><h2>Exame ainda não disponível</h2><p>O professor ainda não adicionou o exame final deste curso.</p></section> : !exam.lessonsTotal || exam.lessonsCompleted < exam.lessonsTotal ? <section className="dash-panel exam-readiness"><h2>Continue as aulas para desbloquear o exame</h2><p>{exam.lessonsCompleted} de {exam.lessonsTotal} aulas concluídas.</p><div className="progress-track"><span style={{ width: `${exam.lessonsTotal ? Math.round(exam.lessonsCompleted * 100 / exam.lessonsTotal) : 0}%` }}/></div><Link className="button button-primary" to={`/estudante/cursos/${courseId}/aprender`}>Continuar a aprender <ArrowRight size={15}/></Link></section> : attempt ? <section className="dash-panel exam-taking"><div className="exam-taking-head"><div><span className="section-kicker">TENTATIVA {attempt.attemptNumber} DE 5</span><h2>Exame final</h2></div><div className={secondsLeft <= 60 ? 'exam-timer is-urgent' : 'exam-timer'}><Clock3 size={17}/>{Math.floor(secondsLeft / 60).toString().padStart(2, '0')}:{(secondsLeft % 60).toString().padStart(2, '0')}</div></div><p>Responda às perguntas. O exame é submetido automaticamente quando o tempo terminar.</p>{exam.questions.map((question: FinalExamQuestion, index: number) => <fieldset className="exam-student-question" key={question.id}><legend>{index + 1}. {question.prompt}</legend>{question.options.map((option, optionIndex) => { const value = ['A', 'B', 'C', 'D'][optionIndex]; return <label key={value} className={answers[question.id || ''] === value ? 'exam-answer is-selected' : 'exam-answer'}><input type="radio" name={question.id} value={value} checked={answers[question.id || ''] === value} onChange={() => setAnswers(current => ({ ...current, [question.id || '']: value }))}/><span><strong>{value}.</strong> {option}</span></label> })}</fieldset>)}{submit.error && <p className="notice">{errorMessage(submit.error)}</p>}<button className="button button-primary" disabled={!allAnswered || submit.isPending} onClick={() => submit.mutate(answers)}>{submit.isPending ? 'A corrigir...' : 'Submeter exame'}</button></section> : <section className="dash-panel exam-readiness"><h2>Está pronto para o exame final</h2><p>{exam.attemptsRemaining} tentativas disponíveis. Tempo: {exam.durationMinutes} minutos. A nota mínima é 16/20.</p>{exam.lastAttempt && <p className="exam-last-score">Última tentativa: {Number(exam.lastAttempt.score || 0).toLocaleString('pt-MZ')}/20.</p>}<button className="button button-primary" disabled={start.isPending || exam.attemptsRemaining <= 0} onClick={() => start.mutate()}>{start.isPending ? 'A iniciar...' : 'Iniciar exame'} <ArrowRight size={15}/></button>{start.error && <p className="notice">{errorMessage(start.error)}</p>}</section>}
  </div></div>
}

export function CertificateVerificationPage() {
  const { code = '' } = useParams()
  const query = useQuery({ queryKey: ['verify-certificate', code], queryFn: () => finalExamService.verify(code), enabled: !!code })
  return <div className="page-wrap"><div className="container final-exam-page"><header className="final-exam-heading"><span className="section-kicker">VERIFICAÇÃO PÚBLICA</span><h1>Certificado de conclusão</h1><p>Confirme a autenticidade de um certificado Aprenda a Codar.</p></header>{query.isLoading ? <p>A verificar...</p> : query.error ? <section className="dash-panel"><h2>Certificado não encontrado</h2><p>O código não corresponde a um certificado emitido pela plataforma.</p></section> : query.data && <CertificateCard certificate={query.data}/>}</div></div>
}
