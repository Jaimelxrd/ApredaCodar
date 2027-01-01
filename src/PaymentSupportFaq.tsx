import { Link } from 'react-router-dom'
import { Mail, PhoneCall } from 'lucide-react'

const entries = [
  { q: 'Que métodos de pagamento posso usar?', a: 'Os pagamentos disponíveis são M-Pesa e e-Mola. O número e as instruções aparecem no ecrã de pagamento.' },
  { q: 'O acesso fica disponível imediatamente depois de pagar?', a: 'Não. Depois de submeter os dados do pagamento, a equipa verifica a transação. O estado da inscrição ou compra fica visível na sua conta.' },
  { q: 'Quanto tempo demora a validação?', a: 'A plataforma não apresenta um prazo de validação publicado. Pode consultar o estado na sua conta ou contactar o apoio se precisar de ajuda.' },
  { q: 'Como peço ajuda sobre um pagamento?', a: 'Envie o e-mail da sua conta, o curso ou e-book e o contacto usado para pagar. Não envie a sua palavra-passe.' },
  { q: 'Qual é a política de reembolso?', a: 'As condições de reembolso não estão especificadas na plataforma. Contacte a equipa antes de pagar para esclarecer as condições da compra.' },
]

export default function PaymentSupportFaq() {
  return <section className="payment-support-faq" aria-labelledby="payment-support-title">
    <div className="payment-support-heading"><span className="section-kicker">AJUDA E PAGAMENTOS</span><h2 id="payment-support-title">Perguntas frequentes</h2><p>Precisa de ajuda? Fale com a equipa pelos contactos da plataforma.</p></div>
    <div className="payment-support-questions">{entries.map(item => <details key={item.q}><summary>{item.q}</summary><p>{item.a}</p></details>)}</div>
    <div className="payment-support-contact"><a href="mailto:aprendacodar.mz@gmail.com"><Mail size={16}/> aprendacodar.mz@gmail.com</a><a href="tel:+258841689177"><PhoneCall size={16}/> +258 841689177</a><Link to="/contactos">Enviar uma mensagem</Link></div>
  </section>
}
