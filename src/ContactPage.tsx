import { useState, type FormEvent } from 'react'
import { ArrowUpRight, Globe2, Mail, PhoneCall } from 'lucide-react'
import PaymentSupportFaq from './PaymentSupportFaq'

const photos = [
  { src: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=850&q=85', alt: 'Equipa a colaborar com computadores', className: 'contact-photo contact-photo-main' },
  { src: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=650&q=85', alt: 'Pessoa a aprender tecnologia num computador', className: 'contact-photo contact-photo-top' },
  { src: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=650&q=85', alt: 'Grupo a trabalhar em conjunto', className: 'contact-photo contact-photo-bottom' },
]

export default function ContactPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  const sendMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const subject = encodeURIComponent(`Contacto pelo site — ${name}`)
    const body = encodeURIComponent(`Nome: ${name}\nE-mail: ${email}\n\nMensagem:\n${message}`)
    window.location.href = `mailto:aprendacodar.mz@gmail.com?subject=${subject}&body=${body}`
  }

  return <div className="contact-page">
    <section className="contact-hero">
      <div className="container contact-grid">
        <div className="contact-visual" aria-label="Imagens de colaboração e aprendizagem tecnológica">
          <div className="contact-circuit contact-circuit-one"/><div className="contact-circuit contact-circuit-two"/>
          {photos.map(photo => <img key={photo.className} className={photo.className} src={photo.src} alt={photo.alt}/>)}
          <span className="contact-orb contact-orb-one"/><span className="contact-orb contact-orb-two"/><span className="contact-orb contact-orb-three"/>
          <span className="contact-spark contact-spark-one"/><span className="contact-spark contact-spark-two"/>
        </div>

        <div className="contact-content">
          <span className="section-kicker">CONTACTOS · APRENDACODAR</span>
          <h1>Vamos conversar<br/><em>e encontrar soluções.</em></h1>
          <p className="contact-intro">Tens dúvidas sobre cursos, inscrições ou pagamentos? Envia-nos uma mensagem. A nossa equipa está disponível para ajudar.</p>

          <form className="contact-form" onSubmit={sendMessage}>
            <div className="contact-form-row">
              <label>Nome<input value={name} onChange={event => setName(event.target.value)} autoComplete="name" placeholder="O teu nome" required/></label>
              <label>E-mail<input type="email" value={email} onChange={event => setEmail(event.target.value)} autoComplete="email" placeholder="nome@exemplo.com" required/></label>
            </div>
            <label>Mensagem<textarea value={message} onChange={event => setMessage(event.target.value)} placeholder="Como podemos ajudar?" rows={5} required/></label>
            <div className="contact-submit-row"><small>O teu programa de e-mail será aberto para enviares a mensagem.</small><button className="button button-primary" type="submit">Enviar mensagem <ArrowUpRight size={16}/></button></div>
          </form>

          <div className="contact-details">
            <a href="mailto:aprendacodar.mz@gmail.com"><span><Mail size={16}/></span><div><small>E-MAIL</small><strong>aprendacodar.mz@gmail.com</strong></div></a>
            <a href="tel:+258841689177"><span><PhoneCall size={16}/></span><div><small>TELEFONE</small><strong>+258 841689177</strong></div></a>
            <a href="https://aprendacodar.devlpr.workers.dev" target="_blank" rel="noreferrer"><span><Globe2 size={16}/></span><div><small>WEBSITE</small><strong>AprendaCodar</strong></div></a>
          </div>
        </div>
      </div>
    </section>
    <PaymentSupportFaq/>
  </div>
}
