import { useEffect, useRef, useState } from 'react'

interface GoogleCredentialResponse { credential?: string }
interface GoogleAccountsApi {
  initialize: (options: { client_id: string; callback: (response: GoogleCredentialResponse) => void }) => void
  renderButton: (element: HTMLElement, options: { theme: 'outline'; size: 'large'; text: 'continue_with'; shape: 'rectangular'; logo_alignment: 'left'; width: number; locale: string }) => void
}

declare global {
  interface Window { google?: { accounts: { id: GoogleAccountsApi } } }
}

let googleScriptPromise: Promise<void> | undefined

function loadGoogleIdentity() {
  if (window.google?.accounts?.id) return Promise.resolve()
  if (!googleScriptPromise) {
    googleScriptPromise = new Promise<void>((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>('script[data-google-identity]')
      const script = existing || document.createElement('script')
      script.src = 'https://accounts.google.com/gsi/client'
      script.async = true
      script.defer = true
      script.dataset.googleIdentity = 'true'
      script.onload = () => window.google?.accounts?.id ? resolve() : reject(new Error('O Google não disponibilizou o botão de autenticação.'))
      script.onerror = () => reject(new Error('Não foi possível carregar a autenticação do Google.'))
      if (!existing) document.head.appendChild(script)
    }).catch(error => {
      googleScriptPromise = undefined
      throw error
    })
  }
  return googleScriptPromise!
}

export default function GoogleAuthButton({ disabled = false, busy = false, onCredential }: { disabled?: boolean; busy?: boolean; onCredential: (credential: string) => void }) {
  const host = useRef<HTMLDivElement>(null)
  const callback = useRef(onCredential)
  const [error, setError] = useState('')
  const [runtimeClientId, setRuntimeClientId] = useState('')
  const buildClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() || ''
  const [configurationLoaded, setConfigurationLoaded] = useState(!!buildClientId)
  callback.current = onCredential
  const clientId = buildClientId || runtimeClientId

  useEffect(() => {
    if (buildClientId) return
    let active = true
    void fetch('/runtime-config', { headers: { Accept: 'application/json' }, cache: 'no-store' })
      .then(response => {
        if (!response.ok) throw new Error('Configuração indisponível.')
        return response.json() as Promise<{ googleClientId?: unknown }>
      })
      .then(config => {
        if (!active) return
        setRuntimeClientId(typeof config.googleClientId === 'string' ? config.googleClientId.trim() : '')
        setConfigurationLoaded(true)
      })
      .catch(() => { if (active) setConfigurationLoaded(true) })
    return () => { active = false }
  }, [buildClientId])

  useEffect(() => {
    let active = true
    if (!clientId || !host.current) return () => { active = false }
    void loadGoogleIdentity().then(() => {
      if (!active || !host.current || !window.google) return
      const element = host.current
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: response => {
          if (response.credential) callback.current(response.credential)
          else setError('O Google não devolveu uma credencial válida. Tente novamente.')
        },
      })
      window.google.accounts.id.renderButton(element, {
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'rectangular',
        logo_alignment: 'left',
        width: Math.min(400, Math.max(220, Math.floor(element.getBoundingClientRect().width))),
        locale: 'pt',
      })
    }).catch(reason => {
      if (active) setError(reason instanceof Error ? reason.message : 'Não foi possível carregar a autenticação do Google.')
    })
    return () => { active = false }
  }, [clientId])

  if (!configurationLoaded) return <p className="google-auth-config" role="status">A carregar acesso com Google...</p>
  if (!clientId) return <p className="google-auth-config" role="status">Configure VITE_GOOGLE_CLIENT_ID para ativar o acesso com Google.</p>
  return <div className={`google-auth${disabled || busy ? ' google-auth-disabled' : ''}`} aria-busy={busy}>
    <div ref={host}/>
    {busy && <span className="google-auth-busy">A autenticar...</span>}
    {error && <p className="google-auth-error" role="alert">{error}</p>}
  </div>
}
