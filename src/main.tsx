import React from 'react'
import ReactDOM from 'react-dom/client'
import axios from 'axios'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './state/AuthContext'
import App from './App'
import './styles.css'

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: (failureCount, error) => axios.isAxiosError(error) ? [429, 502, 503, 504].includes(error.response?.status ?? 0) && failureCount < 1 : failureCount < 1, staleTime: 30_000, refetchOnWindowFocus: false } } })

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter><AuthProvider><App /></AuthProvider></BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
)
