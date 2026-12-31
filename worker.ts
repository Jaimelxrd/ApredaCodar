interface RateLimitBinding {
  limit: (options: { key: string }) => Promise<{ success: boolean }>
}

interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> }
  API_ORIGIN: string
  VITE_GOOGLE_CLIENT_ID?: string
  AUTH_RATE_LIMITER: RateLimitBinding
  RECOVERY_RATE_LIMITER: RateLimitBinding
}

const securityHeaders: Record<string, string> = {
  'Content-Security-Policy': [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "script-src 'self' https://accounts.google.com https://www.youtube.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' https: data:",
    "connect-src 'self' https://accounts.google.com",
    "frame-src 'self' https://accounts.google.com https://www.youtube.com https://www.youtube-nocookie.com",
    'upgrade-insecure-requests',
  ].join('; '),
  'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
}

function secureResponse(response: Response): Response {
  const headers = new Headers(response.headers)
  for (const [name, value] of Object.entries(securityHeaders)) headers.set(name, value)
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
}

const authPaths = new Set([
  '/api/v1/auth/login',
  '/api/v1/auth/google',
  '/api/v1/auth/verify-email',
  '/api/v1/auth/reset-password',
])
const recoveryPaths = new Set([
  '/api/v1/auth/register',
  '/api/v1/auth/resend-verification',
  '/api/v1/auth/forgot-password',
])

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const incomingUrl = new URL(request.url)

    if (request.method === 'POST' && (authPaths.has(incomingUrl.pathname) || recoveryPaths.has(incomingUrl.pathname))) {
      const limiter = recoveryPaths.has(incomingUrl.pathname) ? env.RECOVERY_RATE_LIMITER : env.AUTH_RATE_LIMITER
      const clientIp = request.headers.get('cf-connecting-ip') || 'unknown'
      const { success } = await limiter.limit({ key: `${clientIp}:${incomingUrl.pathname}` })
      if (!success) {
        return secureResponse(Response.json(
          { message: 'Demasiados pedidos. Aguarde um minuto e tente novamente.' },
          { status: 429, headers: { 'Cache-Control': 'no-store', 'Retry-After': '60' } },
        ))
      }
    }

    if (incomingUrl.pathname === '/runtime-config' && request.method === 'GET') {
      return secureResponse(Response.json(
        { googleClientId: env.VITE_GOOGLE_CLIENT_ID || '' },
        { headers: { 'Cache-Control': 'no-store' } },
      ))
    }

    if (incomingUrl.pathname === '/api/v1' || incomingUrl.pathname.startsWith('/api/v1/')) {
      const upstreamUrl = new URL(`${incomingUrl.pathname}${incomingUrl.search}`, env.API_ORIGIN)
      const headers = new Headers(request.headers)

      // The Worker makes a server-to-server request; browser CORS headers do not apply.
      headers.delete('origin')
      headers.delete('referer')
      headers.delete('host')
      headers.delete('sec-fetch-site')
      headers.delete('sec-fetch-mode')
      headers.delete('sec-fetch-dest')

      const init: RequestInit = {
        method: request.method,
        headers,
        redirect: 'manual',
      }

      if (request.method !== 'GET' && request.method !== 'HEAD') {
        init.body = request.body
      }

      return secureResponse(await fetch(new Request(upstreamUrl, init)))
    }

    return secureResponse(await env.ASSETS.fetch(request))
  },
}
