import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, ArrowRight, BookOpen, Download, Search } from 'lucide-react'
import { api, errorMessage, normalizeStorageDownloadUrl, uploadFile } from './services/api'
import { useAuth } from './state/AuthContext'
import { adminService } from './services/services'
import PaymentSupportFaq from './PaymentSupportFaq'

type Ebook = { id: string; title: string; slug: string; description: string; price: number; currency: string; fileKey?: string; coverImageUrl?: string | null; previewUrl?: string | null }
type Page<T> = { content: T[]; totalElements: number }
const price = (value: number, currency = 'MZN') => value <= 0 ? 'Grátis' : new Intl.NumberFormat('pt-MZ', { style: 'currency', currency }).format(value)
const excerpt = (value: string, limit = 120) => value.length > limit ? `${value.slice(0, limit).trimEnd()}…` : value
const ebookCover = (book: Ebook, iconSize = 40) => book.coverImageUrl ? <img className="ebook-cover-image" src={book.coverImageUrl} alt={`Capa de ${book.title}`} /> : <BookOpen size={iconSize} />
const listBooks = async () => (await api.get<Page<Ebook>>('/public/ebooks')).data

export function EbooksPage() {
  const [search, setSearch] = useState('')
  const q = useQuery({ queryKey: ['ebooks'], queryFn: listBooks })
  const rows = (q.data?.content || []).filter(x => `${x.title} ${x.description}`.toLowerCase().includes(search.toLowerCase()))
  return (
    <div className="page-wrap">
      <div className="container">
        <div className="page-intro">
          <span className="section-kicker">BIBLIOTECA DIGITAL</span>
          <h1>E-books para<br/><em>continuar a aprender.</em></h1>
          <p>Encontre guias práticos para estudar ao seu ritmo.</p>
        </div>
        <div className="list-toolbar">
          <div className="search-box">
            <Search size={17}/>
            <input placeholder="Pesquisar e-books" value={search} onChange={e => setSearch(e.target.value)}/>
          </div>
          <span>{rows.length} e-books</span>
        </div>
        {q.isLoading ? <p>A carregar...</p> : q.error ? <p>{errorMessage(q.error)}</p> : (
          <div className="course-grid">
            {rows.map(book => (
              <Link className="course-card" key={book.id} to={`/ebooks/${book.slug}`}>
                <div className="course-image ebook-image-container">{ebookCover(book)}</div>
                <div className="course-card-body">
                  <h2>{book.title}</h2>
                  <p>{excerpt(book.description)}</p>
                  <strong>{price(book.price, book.currency)}</strong>
                </div>
              </Link>
            ))}
          </div>
        )}
        {!rows.length && !q.isLoading && <p>Nenhum e-book encontrado.</p>}
        <PaymentSupportFaq/>
      </div>
    </div>
  )
}

export function EbookDetailPage() {
  const { slug = '' } = useParams(); const { user } = useAuth(); const nav = useNavigate()
  const q = useQuery({ queryKey: ['ebooks'], queryFn: listBooks }); const book = q.data?.content.find(x => x.slug === slug); const location = useLocation()
  const purchaseState = useQuery({ queryKey: ['ebook-purchase', book?.id], queryFn: async () => (await api.get<{id:string;status:string;amount:number;currency:string} | null>(`/ebooks/${book!.id}/purchase`)).data, enabled: !!user && !!book && book.price > 0 })
  const [message, setMessage] = useState('')
  const download = async () => { if (!user && book?.price) { nav('/login', { state: { from: location.pathname } }); return } try { const url = normalizeStorageDownloadUrl((await api.get<string>(`/ebooks/${book!.id}/download`)).data); window.open(url, '_blank', 'noopener,noreferrer') } catch (e) { setMessage(errorMessage(e)) } }
  if (q.isLoading) return <div className="container page-space">A carregar...</div>
  if (!book) return <div className="container page-space">E-book não encontrado.</div>
  return (
    <div className="page-wrap">
      <div className="container">
        <Link className="back-link" to="/ebooks"><ArrowLeft size={15}/> Todos os e-books</Link>
        <div className="course-detail-hero">
          <div>
            <span className="section-kicker">E-BOOK</span>
            <h1>{book.title}</h1>
            <p>{book.description}</p>
            {book.previewUrl && <a className="button button-outline ebook-preview-link" href={book.previewUrl} target="_blank" rel="noreferrer"><BookOpen size={16}/> Ver amostra gratuita (PDF)</a>}
            <div className="detail-price"><strong>{price(book.price, book.currency)}</strong></div>
            {book.price <= 0 || purchaseState.data?.status === 'ACTIVE' ? (
              <button className="button button-primary" onClick={() => void download()}><Download size={16}/> Descarregar</button>
            ) : user && purchaseState.data?.status === 'UNDER_REVIEW' ? (
              <p>Pagamento recebido e aguarda validação do admin.</p>
            ) : user ? (
              <Link className="button button-primary" to={`/ebooks/${book.slug}/pagamento`}>
                Comprar e enviar pagamento <ArrowRight size={15}/>
              </Link>
            ) : (
              <button className="button button-primary" onClick={() => nav('/login', { state: { from: location.pathname } })}>
                Entrar para comprar
              </button>
            )}
            {message && <p>{message}</p>}
          </div>
          <div className="detail-cover">{ebookCover(book, 48)}</div>
        </div>
        <h2>Outros e-books</h2>
        <div className="course-grid">
          {(q.data?.content || []).filter(x => x.slug !== slug).map(x => (
            <Link className="course-card" key={x.id} to={`/ebooks/${x.slug}`}>
              <div className="course-image ebook-image-container">{ebookCover(x)}</div>
              <div className="course-card-body">
                <h3>{x.title}</h3>
                <p>{excerpt(x.description)}</p>
                <strong>{price(x.price, x.currency)}</strong>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

export function AdminEbooksPage() {
  const qc = useQueryClient(); const q = useQuery({ queryKey: ['admin-ebooks'], queryFn: async () => (await api.get<Page<Ebook>>('/admin/ebooks')).data })
  const purchases = useQuery({ queryKey: ['admin-ebook-purchases'], queryFn: async () => (await api.get<Array<{id:string;status:string;amount:number;currency:string;ebook:{title:string};student:{firstName:string;lastName:string};reference?:string;payerContact?:string;proofKey?:string}>>('/admin/ebook-purchases')).data })
  const [editing, setEditing] = useState<Ebook | null>(null); const [title,setTitle]=useState(''); const [slug,setSlug]=useState(''); const [description,setDescription]=useState(''); const [amount,setAmount]=useState('0'); const [file,setFile]=useState<File|null>(null); const [coverFile,setCoverFile]=useState<File|null>(null); const [previewFile,setPreviewFile]=useState<File|null>(null); const [error,setError]=useState('')
  const save = useMutation({
    mutationFn: async () => {
      let fileKey = editing?.fileKey
      if (file) fileKey = (await uploadFile('/admin/ebooks/upload', file)).fileKey
      let coverImageKey: string | undefined
      if (coverFile) coverImageKey = (await uploadFile('/admin/ebooks/cover-upload', coverFile)).fileKey
      let previewFileKey: string | undefined
      if (previewFile) previewFileKey = (await uploadFile('/admin/ebooks/preview-upload', previewFile)).fileKey
      const body = { title, slug, description, price: Number(amount), fileKey, coverImageKey, previewFileKey }
      return editing ? api.put(`/admin/ebooks/${editing.id}`, body) : api.post('/admin/ebooks', body)
    },
    onSuccess: () => {
      setEditing(null); setTitle(''); setSlug(''); setDescription(''); setAmount('0'); setFile(null); setCoverFile(null); setPreviewFile(null)
      void qc.invalidateQueries({ queryKey: ['admin-ebooks'] }); void qc.invalidateQueries({ queryKey: ['ebooks'] })
    },
  })
  const remove=useMutation({mutationFn:(id:string)=>api.delete(`/admin/ebooks/${id}`),onSuccess:()=>void qc.invalidateQueries({queryKey:['admin-ebooks']})})
  const approve=useMutation({mutationFn:(id:string)=>api.patch(`/admin/ebook-purchases/${id}/approve`),onSuccess:()=>void qc.invalidateQueries({queryKey:['admin-ebook-purchases']})})
  const reject=useMutation({mutationFn:(id:string)=>api.patch(`/admin/ebook-purchases/${id}/reject`),onSuccess:()=>void qc.invalidateQueries({queryKey:['admin-ebook-purchases']})})
  const openProof=async(id:string)=>{try{const url=(await api.get<{downloadUrl:string}>(`/admin/ebook-purchases/${id}/proof`)).data.downloadUrl;window.open(url,'_blank','noopener,noreferrer')}catch(e){setError(errorMessage(e))}}
  return (
    <>
      <div className="dash-page-title">
        <div><span className="section-kicker">BIBLIOTECA</span><h1>E-books</h1><p>Adicione e gira os e-books disponíveis.</p></div>
        <Link className="button button-outline" to="/ebooks">Ver página pública <ArrowRight size={14}/></Link>
      </div>
      <section className="dash-panel">
        <h2>{editing ? 'Editar e-book' : 'Adicionar e-book'}</h2>
        <form className="form-stack" onSubmit={e => { e.preventDefault(); setError(''); save.mutate() }}>
          <label>Nome<input value={title} onChange={e => setTitle(e.target.value)} required/></label>
          <label>Slug<input value={slug} onChange={e => setSlug(e.target.value)} required/></label>
          <label>Descrição<textarea value={description} onChange={e => setDescription(e.target.value)} required/></label>
          <label>Preço (MZN; zero = grátis)<input type="number" min="0" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} required/></label>
          <label>Imagem da capa (opcional)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setCoverFile(e.target.files?.[0] || null)}/></label>
          {editing?.coverImageUrl && <img className="ebook-admin-cover" src={editing.coverImageUrl} alt={`Capa de ${editing.title}`}/>}
          <label>Ficheiro PDF<input type="file" accept="application/pdf" onChange={e => setFile(e.target.files?.[0] || null)} required={!editing}/></label>
          <label>Amostra gratuita (PDF curto)<input type="file" accept="application/pdf" onChange={e => setPreviewFile(e.target.files?.[0] || null)} required={!editing?.previewUrl}/><small>Envie algumas páginas ou um excerto para o visitante conhecer o conteúdo. A amostra fica disponível antes da compra.</small></label>
          {editing?.previewUrl && <a className="under-link" href={editing.previewUrl} target="_blank" rel="noreferrer">Abrir amostra atual</a>}
          <button className="button button-primary" disabled={save.isPending}>Guardar</button>
          {error && <p>{error}</p>}
          {save.error && <p>{errorMessage(save.error)}</p>}
        </form>
      </section>
      <section className="dash-panel">
        <h2>Pagamentos de e-books</h2>
        {purchases.data?.filter(x => x.status === 'UNDER_REVIEW').map(x => (
          <div className="resource-row" key={x.id}>
            <strong>{x.ebook.title} · {x.student.firstName} {x.student.lastName} · {price(x.amount, x.currency)} · {x.payerContact || x.reference || '--'}</strong>
            <button className="table-action" onClick={() => void openProof(x.id)} disabled={!x.proofKey}>Ver comprovativo</button>
            <button className="table-action" onClick={() => approve.mutate(x.id)}>Aprovar</button>
            <button className="table-action" onClick={() => reject.mutate(x.id)}>Rejeitar</button>
          </div>
        ))}
      </section>
      <section className="dash-panel">
        <h2>Catálogo</h2>
        {q.data?.content.map(b => (
          <div className="resource-row" key={b.id}>
            <strong>{b.title} · {price(b.price, b.currency)}</strong>
            <button className="table-action" onClick={() => { setEditing(b); setTitle(b.title); setSlug(b.slug); setDescription(b.description); setAmount(String(b.price)); setFile(null); setCoverFile(null); setPreviewFile(null) }}>Editar</button>
            <button className="table-action" onClick={() => remove.mutate(b.id)}>Eliminar</button>
          </div>
        ))}
      </section>
    </>
  )
}

export function EbookPaymentPage() {
  const { slug = '' } = useParams()
  const { user } = useAuth()
  const location = useLocation()
  const nav = useNavigate()
  const qc = useQueryClient()
  const q = useQuery({ queryKey: ['ebooks'], queryFn: listBooks })
  const book = q.data?.content.find(item => item.slug === slug)
  const settings = useQuery({ queryKey: ['public-settings'], queryFn: adminService.settings })
  const purchase = useQuery({
    queryKey: ['ebook-purchase', book?.id],
    queryFn: async () => (await api.get<{ id: string; status: string; amount: number; currency: string } | null>(`/ebooks/${book!.id}/purchase`)).data,
    enabled: !!user && !!book && book.price > 0,
  })
  const [method, setMethod] = useState('MPESA')
  const [payerContact, setPayerContact] = useState('')
  const [proof, setProof] = useState<File | null>(null)
  const [message, setMessage] = useState('')
  const submit = useMutation({
    mutationFn: async () => {
      const current = (await api.post<{ id: string; status: string }>(`/ebooks/${book!.id}/purchase`)).data
      if (current.status === 'ACTIVE') return current
      let proofFileKey: string | undefined
      if (proof) {
        const form = new FormData()
        form.append('file', proof)
        proofFileKey = (await api.post<{ fileKey: string }>('/ebooks/payment-proof', form)).data.fileKey
      }
      return (await api.post<{ id: string; status: string }>(`/ebook-purchases/${current.id}/payment`, { method, payerContact, proofFileKey })).data
    },
    onSuccess: async result => {
      setMessage(result.status === 'ACTIVE' ? 'E-book pronto para descarregar.' : 'Pagamento enviado para validação.')
      await qc.invalidateQueries({ queryKey: ['ebook-purchase', book?.id] })
    },
  })
  const download = async () => {
    try {
      const url = normalizeStorageDownloadUrl((await api.get<string>(`/ebooks/${book!.id}/download`)).data)
      window.open(url, '_blank', 'noopener,noreferrer')
    } catch (error) { setMessage(errorMessage(error)) }
  }

  if (q.isLoading) return <div className="container page-space">A carregar...</div>
  if (!book) return <div className="container page-space">E-book não encontrado.</div>
  if (book.price <= 0) return <div className="page-wrap"><div className="container"><Link className="back-link" to={`/ebooks/${slug}`}><ArrowLeft size={15}/> Voltar ao e-book</Link><section className="dash-panel free-enrollment-panel"><h2>Este e-book é grátis</h2><p>Não precisa de pagamento. Pode descarregar o e-book na página do produto.</p><Link className="button button-primary" to={`/ebooks/${slug}`}>Ver e-book <ArrowRight size={15}/></Link></section></div></div>
  return (
    <div className="page-wrap">
      <div className="container">
        <Link className="back-link" to={`/ebooks/${slug}`}><ArrowLeft size={15}/> Voltar ao e-book</Link>
        {!user ? <section className="dash-panel payment-form-panel"><h2>Entre para continuar</h2><p>Precisa de uma conta para comprar este e-book.</p><button className="button button-primary" onClick={() => nav('/login', { state: { from: location.pathname } })}>Entrar para pagar <ArrowRight size={15}/></button></section> : (
          <>
            <div className="ebook-payment-heading"><span className="section-kicker">PAGAMENTO DE E-BOOK</span><h1>{book.title}</h1><p>Envie os dados do pagamento para análise. O download fica disponível depois da aprovação.</p></div>
            {purchase.data?.status === 'ACTIVE' ? <section className="dash-panel payment-form-panel"><h2>Pagamento aprovado</h2><p>O seu e-book está pronto para descarregar.</p><button className="button button-primary" onClick={() => void download()}><Download size={16}/> Descarregar e-book</button></section> : purchase.data?.status === 'UNDER_REVIEW' ? <section className="dash-panel payment-form-panel"><h2>Pagamento em validação</h2><p>Recebemos o pagamento. O download será liberado assim que o administrador o aprovar.</p></section> : (
              <div className="enrollment-layout ebook-payment-layout">
                <section className="dash-panel payment-instructions">
                  <h2>Como pagar</h2>
                  <p>Escolha o m?todo, pague para o n?mero indicado e informe o contacto de onde enviou a transfer?ncia. O comprovativo ? opcional.</p>
                  <div className="payment-methods">{['MPESA', 'EMOLA'].map(option => <button type="button" className={method === option ? 'method selected' : 'method'} key={option} onClick={() => setMethod(option)}><span className={`method-logo ${option.toLowerCase()}`}>{option === 'MPESA' ? 'M' : 'e'}</span><span><strong>{option === 'MPESA' ? 'M-Pesa' : 'e-Mola'}</strong><small>Pagamento móvel</small></span>{method === option && <span aria-hidden="true">✓</span>}</button>)}</div>
                  <div className="payment-number-card"><span>NÚMERO PARA PAGAR · {method === 'MPESA' ? 'M-Pesa' : 'e-Mola'}</span><strong>{(method === 'MPESA' ? settings.data?.mpesaNumber : settings.data?.emolaNumber) || 'Número não configurado'}</strong><small>Titular: {settings.data?.accountHolderName || 'Aprenda a Codar'}</small></div><div className="payment-config">{settings.data?.paymentInstructions && <p>{settings.data.paymentInstructions}</p>}{settings.error && <p>{errorMessage(settings.error)}</p>}</div>
                  <div className="form-stack ebook-payment-fields">
                    <label className="ebook-payment-field">Contacto usado para pagar<input type="tel" inputMode="tel" autoComplete="tel" placeholder="N?mero M-Pesa/e-Mola usado para enviar o pagamento" value={payerContact} onChange={event => setPayerContact(event.target.value)} required maxLength={30}/></label>
                    <label className="ebook-payment-field">Comprovativo <span className="optional">(opcional)</span><input type="file" accept="image/*,application/pdf" onChange={event => setProof(event.target.files?.[0] || null)}/><small>Imagem ou PDF.</small></label>
                  </div>
                  {message && <p className="notice notice-success">{message}</p>}{purchase.error && <p className="notice">{errorMessage(purchase.error)}</p>}{submit.error && <p className="notice">{errorMessage(submit.error)}</p>}
                  <button className="button button-primary" disabled={!payerContact.trim() || submit.isPending || purchase.isLoading} onClick={() => submit.mutate()}>{submit.isPending ? 'A enviar...' : 'Submeter para validação'} <ArrowRight size={15}/></button>
                </section>
                <aside className="dash-panel order-summary"><span className="section-kicker">RESUMO</span><h3>{book.title}</h3><div className="summary-row"><span>Tipo</span><strong>E-book digital</strong></div><div className="summary-row"><span>Download</span><strong>Após aprovação</strong></div><div className="summary-total"><span>Total</span><strong>{price(book.price, book.currency)}</strong></div></aside>
              </div>
            )}
            <PaymentSupportFaq/>
          </>
        )}
      </div>
    </div>
  )
}
