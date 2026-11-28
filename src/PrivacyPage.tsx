import { ArrowRight, Cookie, LockKeyhole, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'

const dataTypes = [
  ['Dados da conta', 'Nome, apelido, endereço de e-mail, telefone e credenciais de acesso fornecidos no registo.'],
  ['Utilização da formação', 'Cursos e inscrições, aulas concluídas, perguntas enviadas aos professores e comentários publicados.'],
  ['Pagamentos', 'Método, referência da transação e comprovativo submetidos para validar uma inscrição.'],
  ['Perfil', 'Dados de perfil e fotografias que o utilizador decide adicionar.'],
]

export default function PrivacyPage() {
  return <div className="page-wrap privacy-page"><div className="container">
    <header className="privacy-header"><span className="section-kicker">PRIVACIDADE E DADOS</span><h1>Política de Privacidade</h1><p>Explicamos que informações a plataforma utiliza, para que servem e como podes contactar-nos sobre os teus dados.</p><div className="privacy-updated">Última revisão: Novembro de 2026</div></header>

    <div className="privacy-layout"><nav className="privacy-toc" aria-label="Índice da Política de Privacidade"><strong>Nesta política</strong><a href="#dados">Dados utilizados</a><a href="#finalidades">Finalidades</a><a href="#cookies">Cookies e armazenamento</a><a href="#seguranca">Segurança e conservação</a><a href="#direitos">Os teus direitos</a><a href="#contacto">Contacto</a></nav>
      <main className="privacy-content">
        <section id="dados" className="privacy-section"><span className="privacy-icon"><ShieldCheck size={18}/></span><h2>Que dados utilizamos</h2><p>Recolhemos as informações necessárias para criar e manter contas, gerir cursos e prestar os serviços da plataforma.</p><div className="privacy-data-grid">{dataTypes.map(([title, text]) => <article key={title}><h3>{title}</h3><p>{text}</p></article>)}</div></section>

        <section id="finalidades" className="privacy-section"><h2>Para que utilizamos os dados</h2><ul><li>Criar e proteger contas e autenticar utilizadores.</li><li>Gerir inscrições, pagamentos e permissões de acesso às aulas.</li><li>Responder a perguntas e prestar apoio relacionado com os cursos.</li><li>Manter a plataforma operacional, diagnosticar falhas e prevenir abusos.</li><li>Cumprir obrigações legais aplicáveis e responder a pedidos do titular.</li></ul><p>Não usamos os dados da conta para publicidade comportamental. Não vendemos dados pessoais.</p></section>

        <section id="cookies" className="privacy-section privacy-cookie-section"><span className="privacy-icon"><Cookie size={18}/></span><h2>Cookies e armazenamento no dispositivo</h2><p>A sessão autenticada utiliza um cookie técnico de renovação, gerido pelo backend, para manter o acesso e renovar a sessão. É necessário para a autenticação e não é utilizado para publicidade.</p><p>O navegador também guarda um indicador local simples para saber se deve tentar restaurar uma sessão e uma confirmação de que leste este aviso, para não o mostrar em cada visita. Esses valores não contêm a palavra-passe nem o token de acesso. O token de acesso permanece em memória enquanto a aplicação está aberta.</p><p>Na análise do código frontend não encontrei ferramentas de analytics ou cookies publicitários. O leitor do YouTube pode comunicar com o YouTube e aplicar as políticas próprias do serviço quando uma aula é carregada.</p></section>

        <section id="seguranca" className="privacy-section"><span className="privacy-icon"><LockKeyhole size={18}/></span><h2>Segurança e conservação</h2><p>O frontend mantém o token de acesso em memória e não guarda palavras-passe no armazenamento local. O cookie de renovação é tratado pelo backend; as suas flags de segurança, validade e rotação dependem da configuração desse serviço.</p><p>Conservamos as informações enquanto forem necessárias para gerir a conta, as inscrições, os pagamentos e obrigações relacionadas. Os prazos concretos de retenção e eliminação são controlados pelo backend e pela administração.</p><p>Usa uma palavra-passe exclusiva, não partilhes as credenciais e contacta-nos se suspeitares de acesso indevido.</p></section>

        <section id="direitos" className="privacy-section"><h2>Os teus direitos e pedidos</h2><p>Podes pedir acesso, correção ou atualização dos teus dados e solicitar esclarecimentos sobre o seu tratamento. Pedidos de eliminação serão avaliados tendo em conta registos que possam ter de ser conservados por motivos legais, financeiros ou de segurança.</p><p>Para proteger a conta, poderemos precisar de confirmar a tua identidade antes de responder.</p><Link className="privacy-terms-link" to="/termos-de-utilizacao">Consultar os Termos e Condições <ArrowRight size={14}/></Link></section>

        <section id="contacto" className="privacy-contact"><span className="section-kicker">RESPONSÁVEL</span><h2>AprendaCodar</h2><a href="mailto:aprendacodar.mz@gmail.com">aprendacodar.mz@gmail.com</a><a href="tel:+258841689177">+258 841689177</a><a href="https://aprendacodar.devlpr.workers.dev" target="_blank" rel="noreferrer">aprendacodar.devlpr.workers.dev</a></section>
      </main>
    </div>
  </div></div>
}
