import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import type { AuthResponse } from '../types'

export const api = axios.create({ baseURL: '/api/v1', withCredentials: true, headers: { 'Content-Type': 'application/json' } })
let accessToken: string | null = null
let onSessionExpired: (() => void) | null = null
export const setAccessToken = (token: string | null) => { accessToken = token }
export const setSessionExpiredHandler = (handler: (() => void) | null) => { onSessionExpired = handler }
const sessionHintKey = 'aprendaacodar.session'
export const setSessionHint = (active: boolean) => {
  try {
    if (active) window.localStorage.setItem(sessionHintKey, '1')
    else window.localStorage.removeItem(sessionHintKey)
  } catch { /* Storage may be unavailable; authentication still works in memory. */ }
}
const hasSessionHint = () => {
  try { return window.localStorage.getItem(sessionHintKey) === '1' }
  catch { return true }
}

let refreshPromise: Promise<AuthResponse | null> | null = null
export const refreshSession = () => {
  if (!hasSessionHint()) return Promise.resolve(null)
  if (!refreshPromise) {
    refreshPromise = api.post<AuthResponse>('/auth/refresh').then(({ data }) => {
      accessToken = data.accessToken
      window.dispatchEvent(new CustomEvent('session-refreshed', { detail: data }))
      return data
    }).catch(() => {
      accessToken = null
      onSessionExpired?.()
      return null
    }).finally(() => { refreshPromise = null })
  }
  return refreshPromise
}

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    config.headers.delete('Content-Type')
  }
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  return config
})

api.interceptors.response.use(response => response, async (error: AxiosError) => {
  const original = error.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined
  const url = original?.url ?? ''
  if (error.response?.status !== 401 || !original || original._retried || /\/auth\/(login|register|refresh|logout)/.test(url)) return Promise.reject(error)
  original._retried = true
  const refreshed = await refreshSession()
  const token = refreshed?.accessToken ?? null
  if (!token) return Promise.reject(error)
  original.headers.Authorization = `Bearer ${token}`
  return api(original)
})

export const errorMessage = (error: unknown) => {
  if (axios.isAxiosError(error)) return error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT' ? 'O servidor demorou demasiado tempo para responder. Tente novamente mais tarde.' : error.response?.data?.message || (error.response?.status === 403 ? 'Não tem permissão para realizar esta ação.' : error.response?.status === 404 ? 'O conteúdo pedido não foi encontrado.' : 'Não foi possível concluir o pedido. Tente novamente.')
  return 'Ocorreu um erro inesperado.'
}

export const normalizeStorageDownloadUrl = (value: string) => {
  try {
    const url = new URL(value, window.location.origin)
    if (url.pathname.startsWith('/object/sign/')) url.pathname = `/storage/v1${url.pathname}`
    return url.toString()
  } catch {
    return value
  }
}

export const pageParams = (page = 0, size = 12) => ({ page, size })
export const uploadFile = async (url: string, file: File, params?: Record<string, string>) => {
  const form = new FormData(); form.append('file', file)
  const { data } = await api.post(url, form, { params })
  return data as { fileKey: string; url: string | null }
}
