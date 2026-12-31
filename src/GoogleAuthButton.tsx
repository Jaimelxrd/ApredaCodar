import { useEffect, useRef, useState } from 'react'

interface GoogleCredentialResponse { credential?: string }
interface GoogleAccountsApi {
  initialize: (options: { client_id: string; callback: (response: GoogleCredentialResponse) => void }) => void
  renderButton: (element: HTMLElement, options: { theme: 'outline'; size: 'large'; text: 'signin_with' | 'signup_with'; shape: 'rectangular'; width: number; locale: string }) => void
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

export default function GoogleAuthButton({ mode, disabled = false, onCredential }: { mode: 'login' | 'register'; disabled?: boolean; onCredential: (credential: string) => void }) {
  const host = useRef<HTMLDivElement>(null)
  const callback = useRef(onCredential)
  const [error, setError] = useState('')
  callback.current = onCredential
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() || ''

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
        text: mode === 'register' ? 'signup_with' : 'signin_with',
        shape: 'rectangular',
        width: Math.min(400, Math.max(220, Math.floor(element.getBoundingClientRect().width))),
        locale: 'pt',
      })
    }).catch(reason => {
      if (active) setError(reason instanceof Error ? reason.message : 'Não foi possível carregar a autenticação do Google.')
    })
    return () => { active = false }
  }, [clientId, mode])

  if (!clientId) return <p className="google-auth-config" role="status">Configure VITE_GOOGLE_CLIENT_ID para ativar o acesso com Google.</p>
  return <div className={`google-auth${disabled ? ' google-auth-disabled' : ''}`} aria-busy={disabled}>
    <div ref={host}/>
    {disabled && <span className="google-auth-busy">A autenticar...</span>}
    {error && <p className="google-auth-error" role="alert">{error}</p>}
  </div>
}
