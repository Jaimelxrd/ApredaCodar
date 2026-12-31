interface Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> }
  API_ORIGIN: string
  VITE_GOOGLE_CLIENT_ID?: string
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const incomingUrl = new URL(request.url)

    if (incomingUrl.pathname === '/runtime-config' && request.method === 'GET') {
      return Response.json(
        { googleClientId: env.VITE_GOOGLE_CLIENT_ID || '' },
        { headers: { 'Cache-Control': 'no-store' } },
      )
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

      return fetch(new Request(upstreamUrl, init))
    }

    return env.ASSETS.fetch(request)
  },
}
