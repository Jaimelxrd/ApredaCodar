import { ArrowRight, BookOpen, Check, Code2, Database, Globe2, GraduationCap, Lightbulb, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import ScrollReveal from './ScrollReveal'

const pillars = [
  { title: 'Missão', icon: <GraduationCap/>, text: 'Democratizar o acesso à educação tecnológica com formação de qualidade, prática e acompanhamento.' },
  { title: 'Visão', icon: <Globe2/>, text: 'Contribuir para uma nova geração de profissionais que usa tecnologia para resolver problemas e criar oportunidades em Moçambique.' },
  { title: 'Valores', icon: <Lightbulb/>, text: 'Acessibilidade, qualidade, prática, inovação, compromisso e crescimento em comunidade.' },
]

const areas = [
  { title: 'Programação', text: 'Aprende a transformar ideias em instruções e soluções funcionais.', icon: <Code2/>, image: 'photo-1515879218367-8466d910aaa4', alt: 'Editor de código num computador durante uma sessão de programação' },
  { title: 'Desenvolvimento Web', text: 'Explora a criação de experiências e aplicações para a Web.', icon: <Globe2/>, image: 'photo-1498050108023-c5249f4df085', alt: 'Portátil aberto num ambiente de desenvolvimento web' },
  { title: 'Bases de Dados', text: 'Organiza informação e aprende a trabalhar com dados.', icon: <Database/>, image: 'https://assets.st-note.com/img/1763013547-NhbiB0pf7JgH6duFkxzAa3qK.png?width=1200', alt: 'Ilustração de uma base de dados ligada a documentos' },
  { title: 'Engenharia de Software', text: 'Conhece ferramentas e práticas usadas para construir software.', icon: <Lightbulb/>, image: 'photo-1522071820081-009f0129c71c', alt: 'Equipa a colaborar na construção de um projecto de software' },
]

const learningSteps = [
  ['01', 'Cria uma conta'],
  ['02', 'Escolhe uma formação'],
  ['03', 'Efectua o pagamento e envia o comprovativo'],
  ['04', 'Com o acesso confirmado, começa a aprender'],
]

const image = (id: string, width = 1000) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`

export default function AboutPage() {
  return <ScrollReveal className="about-v3 about-scroll-reveal" selector=".about-v3-hero-copy,.about-v3-hero-image,.about-v3-who .about-v3-photo,.about-v3-who .about-v3-copy,.about-v3-section-head,.about-v3-pillar-grid article,.about-v3-area-grid article,.about-v3-learning-grid>*,.about-v3-community-grid>*,.about-v3-cta-content">
    <section className="about-v3-hero">
      <div className="container about-v3-hero-grid">
        <div className="about-v3-hero-copy"><span className="about-v3-eyebrow">SOBRE O APRENDA A CODAR</span><h1>Aprender tecnologia.<br/><em>Construir o futuro.</em></h1><p>Formação tecnológica acessível e prática para transformar conhecimento em competências e ideias em soluções reais.</p><Link className="button button-lime" to="/cursos">Explorar cursos <ArrowRight size={16}/></Link></div>
        <figure className="about-v3-hero-image"><img src={image('photo-1522202176988-66273c2fd55f', 1200)} alt="Estudantes a aprender e colaborar em torno de um computador"/><figcaption><span><i/> APRENDIZAGEM COM PROPÓSITO</span><strong>Conhecimento para criar novas possibilidades.</strong></figcaption></figure>
      </div>
    </section>

    <section className="section about-v3-who"><div className="container about-v3-split">
      <figure className="about-v3-photo"><img src={image('photo-1516321318423-f06f85e504b3')} alt="Jovem estudante a aprender com um portátil"/><figcaption>Aprender é o primeiro passo para construir.</figcaption></figure>
      <div className="about-v3-copy"><span className="section-kicker">QUEM SOMOS</span><h2>Tecnologia mais próxima, prática e <em>acessível.</em></h2><p>O Aprenda a Codar é uma iniciativa de formação tecnológica dedicada à programação e ao desenvolvimento de software, com conteúdos próximos das necessidades do mercado.</p><p>Criamos um ambiente onde podes adquirir conhecimentos, desenvolver projectos, esclarecer dúvidas e evoluir ao teu ritmo, com uma experiência organizada e orientada para a prática.</p><Link className="about-v3-inline-link" to="/cursos">Conhece as formações <ArrowRight size={15}/></Link></div>
    </div></section>

    <section className="section about-v3-pillars"><div className="container"><div className="about-v3-section-head"><span className="section-kicker">O QUE NOS MOVE</span><h2>Uma direcção clara.<br/><em>Um compromisso real.</em></h2><p>É assim que trabalhamos para tornar a aprendizagem tecnológica mais significativa.</p></div><div className="about-v3-pillar-grid">{pillars.map(p => <article key={p.title}><span className="about-v3-pillar-icon">{p.icon}</span><span className="about-v3-card-label">APRENDA A CODAR · {p.title.toUpperCase()}</span><h3>{p.title}</h3><p>{p.text}</p></article>)}</div></div></section>

    <section className="section about-v3-offer"><div className="container"><div className="about-v3-section-head about-v3-offer-head"><div><span className="section-kicker">O QUE OFERECEMOS</span><h2>Competências para<br/><em>o mundo digital.</em></h2></div><p>A oferta formativa poderá incluir estas e outras áreas relacionadas com a informática e tecnologia. Consulta os cursos disponíveis na plataforma.</p></div><div className="about-v3-area-grid">{areas.map(a => <article key={a.title}><div className="about-v3-area-image"><img src={a.image.startsWith('https://') ? a.image : image(a.image, 700)} alt={a.alt}/><span>{a.icon}</span></div><div className="about-v3-area-copy"><h3>{a.title}</h3><p>{a.text}</p></div></article>)}</div><div className="about-v3-area-note">Também exploramos Backend, Frontend, linguagens de programação e ferramentas de desenvolvimento.</div></div></section>

    <section className="section about-v3-learning"><div className="container about-v3-split about-v3-learning-grid"><div className="about-v3-copy"><span className="section-kicker">COMO FUNCIONA A APRENDIZAGEM</span><h2>Passos simples para começares a <em>aprender.</em></h2><p>As formações são organizadas em aulas e, quando aplicável, módulos. Podes acompanhar os conteúdos online segundo a tua disponibilidade e as condições de acesso do curso.</p><ol className="about-v3-steps">{learningSteps.map(([n, text]) => <li key={n}><span>{n}</span>{text}</li>)}</ol><div className="about-v3-support"><BookOpen size={17}/><span>Pratica com exercícios e projectos. Se surgir uma dúvida sobre as aulas, podes pedir esclarecimento ao professor.</span></div></div><figure className="about-v3-photo about-v3-learning-photo"><img src={image('photo-1519389950473-47ba0277781c')} alt="Equipa a aprender e trabalhar em conjunto com computadores"/><figcaption>Aprender, praticar e avançar ao teu ritmo.</figcaption></figure></div></section>

    <section className="about-v3-community"><div className="container about-v3-community-grid"><figure><img src={image('photo-1523240795612-9a054b0db644', 900)} alt="Estudantes a colaborar e partilhar ideias"/></figure><div><span className="section-kicker">COMUNIDADE E APRENDIZAGEM CONTÍNUA</span><h2>Aprender também é <em>crescer em conjunto.</em></h2><p>Queremos construir uma comunidade onde estudantes, professores e entusiastas possam partilhar conhecimentos, experiências, ideias e oportunidades.</p><p>No blog, publicamos conteúdos sobre tecnologia, programação, educação e desenvolvimento profissional. Continuamos comprometidos em melhorar os cursos, a experiência de aprendizagem e os serviços da plataforma.</p><div className="about-v3-community-tags"><span><Users size={14}/> PARTILHA</span><span><Check size={14}/> EVOLUÇÃO CONTÍNUA</span></div></div></div></section>

    <section className="about-v3-cta"><img src="https://admin.mycoloradolawfirm.com/assets/0bbbe553-50a5-448f-a872-06857dd3f134?height=1962&width=3000" alt="" aria-hidden="true"/><div className="about-v3-cta-overlay"/><div className="container about-v3-cta-content"><span>APRENDA A CODAR</span><h2>O teu futuro na tecnologia<br/>começa <em>aqui.</em></h2><Link className="button button-lime" to="/cursos">Explorar cursos <ArrowRight size={16}/></Link></div></section>
  </ScrollReveal>
}
