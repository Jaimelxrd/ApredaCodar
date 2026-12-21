import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, ArrowRight, BookOpen, Download, Search } from 'lucide-react'
import { api, errorMessage, normalizeStorageDownloadUrl, uploadFile } from './services/api'
import { useAuth } from './state/AuthContext'

type Ebook = { id: string; title: string; slug: string; description: string; price: number; currency: string; fileKey?: string; coverImageUrl?: string | null }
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
      </div>
    </div>
  )
}

export function EbookDetailPage() {
  const { slug = '' } = useParams(); const { user } = useAuth(); const nav = useNavigate(); const qc = useQueryClient()
  const q = useQuery({ queryKey: ['ebooks'], queryFn: listBooks }); const book = q.data?.content.find(x => x.slug === slug)
  const purchaseState = useQuery({ queryKey: ['ebook-purchase', book?.id], queryFn: async () => (await api.get<{id:string;status:string;amount:number;currency:string} | null>(`/ebooks/${book!.id}/purchase`)).data, enabled: !!user && !!book && book.price > 0 })
  const [reference, setReference] = useState(''); const [method, setMethod] = useState('MPESA'); const [proof, setProof] = useState<File | null>(null); const [message, setMessage] = useState('')
  const buy = useMutation({ mutationFn: async () => { const purchase = (await api.post<{id:string;status:string}>(`/ebooks/${book!.id}/purchase`)).data; if (purchase.status === 'ACTIVE') return purchase; let proofFileKey: string | undefined; if (proof) { const form = new FormData(); form.append('file', proof); proofFileKey = (await api.post<{fileKey:string}>('/ebooks/payment-proof', form)).data.fileKey } await api.post(`/ebook-purchases/${purchase.id}/payment`, { method, reference, proofFileKey }); return purchase }, onSuccess: result => { setMessage(result.status === 'ACTIVE' ? 'E-book pronto para descarregar.' : 'Pagamento enviado para validação.'); void qc.invalidateQueries({ queryKey: ['ebook-purchase', book?.id] }) } })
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
            <div className="detail-price"><strong>{price(book.price, book.currency)}</strong></div>
            {book.price <= 0 || purchaseState.data?.status === 'ACTIVE' ? (
              <button className="button button-primary" onClick={() => void download()}><Download size={16}/> Descarregar</button>
            ) : user && purchaseState.data?.status === 'UNDER_REVIEW' ? (
              <p>Pagamento recebido e aguarda validação do admin.</p>
            ) : user ? (
              <>
                <p>Pagamento por M-Pesa ou e-Mola, sujeito a validação.</p>
                <select value={method} onChange={e => setMethod(e.target.value)}>
                  <option value="MPESA">M-Pesa</option>
                  <option value="EMOLA">e-Mola</option>
                </select>
                <input placeholder="Referência da transação" value={reference} onChange={e => setReference(e.target.value)}/>
                <input type="file" accept="image/*,application/pdf" onChange={e => setProof(e.target.files?.[0] || null)}/>
                <button className="button button-primary" disabled={!reference || buy.isPending} onClick={() => buy.mutate()}>
                  Comprar e enviar pagamento <ArrowRight size={15}/>
                </button>
              </>
            ) : (
              <button className="button button-primary" onClick={() => nav('/login', { state: { from: location.pathname } })}>
                Entrar para comprar
              </button>
            )}
            {message && <p>{message}</p>}
            {buy.error && <p>{errorMessage(buy.error)}</p>}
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
  const purchases = useQuery({ queryKey: ['admin-ebook-purchases'], queryFn: async () => (await api.get<Array<{id:string;status:string;amount:number;currency:string;ebook:{title:string};student:{firstName:string;lastName:string};reference?:string;proofKey?:string}>>('/admin/ebook-purchases')).data })
  const [editing, setEditing] = useState<Ebook | null>(null); const [title,setTitle]=useState(''); const [slug,setSlug]=useState(''); const [description,setDescription]=useState(''); const [amount,setAmount]=useState('0'); const [file,setFile]=useState<File|null>(null); const [coverFile,setCoverFile]=useState<File|null>(null); const [error,setError]=useState('')
  const save = useMutation({
    mutationFn: async () => {
      let fileKey = editing?.fileKey
      if (file) fileKey = (await uploadFile('/admin/ebooks/upload', file)).fileKey
      let coverImageKey: string | undefined
      if (coverFile) coverImageKey = (await uploadFile('/admin/ebooks/cover-upload', coverFile)).fileKey
      const body = { title, slug, description, price: Number(amount), fileKey, coverImageKey }
      return editing ? api.put(`/admin/ebooks/${editing.id}`, body) : api.post('/admin/ebooks', body)
    },
    onSuccess: () => {
      setEditing(null); setTitle(''); setSlug(''); setDescription(''); setAmount('0'); setFile(null); setCoverFile(null)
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
          <button className="button button-primary" disabled={save.isPending}>Guardar</button>
          {error && <p>{error}</p>}
          {save.error && <p>{errorMessage(save.error)}</p>}
        </form>
      </section>
      <section className="dash-panel">
        <h2>Pagamentos de e-books</h2>
        {purchases.data?.filter(x => x.status === 'UNDER_REVIEW').map(x => (
          <div className="resource-row" key={x.id}>
            <strong>{x.ebook.title} · {x.student.firstName} {x.student.lastName} · {price(x.amount, x.currency)} · {x.reference}</strong>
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
            <button className="table-action" onClick={() => { setEditing(b); setTitle(b.title); setSlug(b.slug); setDescription(b.description); setAmount(String(b.price)); setFile(null); setCoverFile(null) }}>Editar</button>
            <button className="table-action" onClick={() => remove.mutate(b.id)}>Eliminar</button>
          </div>
        ))}
      </section>
    </>
  )
}
