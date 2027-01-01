import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight, FileText, LoaderCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { blogService } from './services/services'
import { errorMessage } from './services/api'
import type { BlogPost } from './types'
import { ContentLabelBadges } from './ContentLabels'

const features = [
  { title: 'Programação', text: 'Transforma ideias em soluções através do código.', image: 'photo-1515879218367-8466d910aaa4', alt: 'Código de programação num ecrã' },
  { title: 'Desenvolvimento Web', text: 'Cria experiências e produtos digitais para a Web.', image: 'photo-1498050108023-c5249f4df085', alt: 'Computador num espaço de desenvolvimento web' },
  { title: 'Inteligência Artificial', text: 'Descobre como a tecnologia está a abrir novas possibilidades.', image: 'photo-1485827404703-89b55fcc595e', alt: 'Robô humanoide representando inteligência artificial' },
]
const visual = (id: string, width = 1000) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`
const formatDate = (value?: string) => value ? new Intl.DateTimeFormat('pt-MZ', { dateStyle: 'medium' }).format(new Date(value)) : '--'

export default function BlogPage() {
  const [page, setPage] = useState(0)
  const q = useQuery({ queryKey: ['blog', page], queryFn: () => blogService.posts(page) })

  return <div className="blog-editorial-page">
    <section className="blog-future-hero">
      <div className="blog-hero-image" aria-hidden="true"/><div className="blog-hero-shade"/>
      <div className="blog-hero-orbit blog-hero-orbit-one"/><div className="blog-hero-orbit blog-hero-orbit-two"/>
      <div className="container blog-hero-inner">
        <div className="blog-hero-topline"><span>APRENDA A CODAR · BLOG</span><a href="#artigos">ARTIGOS <ArrowDown size={13}/></a></div>
        <div className="blog-hero-copy"><span className="blog-eyebrow">[ CONHECIMENTO EM MOVIMENTO ]</span><h1>Aprende<br/>a criar o<br/><em>futuro.</em></h1><p>Ideias, ferramentas e histórias para quem quer compreender tecnologia e construir com ela.</p><a className="blog-explore-button" href="#artigos">Explorar artigos <ArrowDown size={15}/></a></div>
        <p className="blog-hero-sidecopy">DESCOBRE NOVAS IDEIAS.<br/>APRENDE COMPETÊNCIAS.<br/>TRANSFORMA CURIOSIDADE<br/>EM PROJETOS REAIS.</p>
        <span className="blog-orb blog-orb-one"/><span className="blog-orb blog-orb-two"/><span className="blog-particle blog-particle-one"/><span className="blog-particle blog-particle-two"/>
        <div className="blog-hero-bottom"><span>IDEIAS QUE ABREM CAMINHO</span><i/></div>
      </div>
    </section>
    <section className="blog-featured-section"><div className="container">
      <div className="blog-featured-heading"><span>[ EM DESTAQUE ]</span><h2>Tecnologias que<br/><em>moldam o futuro.</em></h2></div>
      <div className="blog-topic-grid">{features.map((item, index) => <article className={`blog-topic-card blog-topic-${index + 1}`} key={item.title}><img src={visual(item.image, 700)} alt={item.alt}/><div><span>0{index + 1} / APRENDER</span><h3>{item.title}</h3><p>{item.text}</p></div></article>)}</div>
      <div className="blog-tech-banner"><img src={visual('photo-1485827404703-89b55fcc595e', 1800)} alt="Robô humanoide associado à inovação tecnológica"/><div className="blog-tech-banner-overlay"/><div className="blog-tech-label blog-tech-label-a">IDEIAS <i/> CÓDIGO <i/> INOVAÇÃO</div><div className="blog-tech-banner-copy"><span>O FUTURO CONSTRÓI-SE A APRENDER</span><strong>Da curiosidade<br/>à criação.</strong></div><span className="blog-tech-callout callout-a">TECNOLOGIA</span><span className="blog-tech-callout callout-b">POSSIBILIDADES</span><span className="blog-tech-glow"/></div>
    </div></section>
    <section className="blog-evolution-section"><div className="container blog-evolution-grid"><div className="blog-evolution-art"><img src={visual('photo-1518770660439-4636190af475', 1000)} alt="Componentes de tecnologia e hardware"/><span className="blog-evolution-ring"/><span className="blog-evolution-orb"/></div><div className="blog-evolution-copy"><span>[ APRENDIZAGEM CONTÍNUA ]</span><h2>Desenvolvimento<br/>e <em>evolução.</em></h2><p>O mundo digital está sempre a mudar. Aqui reunimos conteúdos para aprender novas ferramentas, aprofundar conceitos e acompanhar as ideias que estão a transformar a tecnologia.</p><p>Cada artigo é um ponto de partida: explora, experimenta e leva o conhecimento para os teus próprios projetos.</p><a href="#artigos">Ler os artigos <ArrowDown size={14}/></a></div></div></section>
    <section className="blog-articles-section" id="artigos"><div className="container"><header className="blog-articles-heading"><div><span>[ DA COMUNIDADE APRENDACODAR ]</span><h2>Ideias para<br/><em>continuar a avançar.</em></h2></div><p>Artigos, guias e perspetivas para a tua jornada em tecnologia.</p></header>{q.isLoading ? <div className="loading"><LoaderCircle className="spin" size={20}/>A carregar...</div> : q.error ? <div className="notice">{errorMessage(q.error)}</div> : q.data?.content.length ? <><div className="blog-grid">{q.data.content.map(post => <BlogCard post={post} key={post.id}/>)}</div><Pager page={page} total={q.data.totalPages} onChange={setPage}/></> : <div className="empty"><strong>Ainda não há artigos publicados</strong></div>}</div></section>
  </div>
}

function BlogCard({ post }: { post: BlogPost }) { return <article className="blog-card"><Link className="blog-image" to={`/blog/${post.slug}`} style={post.coverImageUrl ? { backgroundImage: `url('${post.coverImageUrl}')` } : undefined}><FileText size={34}/></Link><div className="blog-card-body"><div className="blog-date">{formatDate(post.publishedAt)}</div><ContentLabelBadges labels={post.labels}/><Link to={`/blog/${post.slug}`}><h2>{post.title}</h2></Link><p>{post.excerpt}</p><Link className="under-link" to={`/blog/${post.slug}`}>Ler artigo <ArrowRight size={14}/></Link></div></article> }
function Pager({ page, total, onChange }: { page: number; total: number; onChange: (page: number) => void }) { return <div className="pager"><button disabled={page <= 0} onClick={() => onChange(page - 1)} aria-label="Página anterior"><ChevronLeft size={17}/></button><span>{page + 1} / {Math.max(total, 1)}</span><button disabled={page + 1 >= total} onClick={() => onChange(page + 1)} aria-label="Página seguinte"><ChevronRight size={17}/></button></div> }
