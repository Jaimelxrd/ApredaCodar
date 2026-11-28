import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Cookie, X } from 'lucide-react'

const noticeKey = 'aprendacodar.cookie-notice.v1'

export default function CookieNotice() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    try { setVisible(window.localStorage.getItem(noticeKey) !== 'accepted') }
    catch { setVisible(true) }
  }, [])

  const accept = () => {
    try { window.localStorage.setItem(noticeKey, 'accepted') }
    catch { /* The acknowledgement still dismisses this notice for the current visit. */ }
    finally { setVisible(false) }
  }

  if (!visible) return null

  return <aside className="cookie-notice" role="region" aria-label="Aviso sobre cookies" aria-live="polite">
    <span className="cookie-notice-icon"><Cookie size={19}/></span>
    <div className="cookie-notice-copy"><strong>Este site utiliza cookies</strong><p>Usamos um cookie necessário para manter a tua sessão. Os vídeos do YouTube podem utilizar cookies próprios quando são carregados. <Link to="/politica-de-privacidade">Lê a Política de Privacidade.</Link></p></div>
    <button className="cookie-notice-accept" onClick={accept}>Aceitar e continuar</button>
    <button className="cookie-notice-close" onClick={() => setVisible(false)} aria-label="Fechar aviso" title="Fechar aviso"><X size={18}/></button>
  </aside>
}
