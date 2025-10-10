import axios, { AxiosError, AxiosInstance } from 'axios'

const baseURL = process.env.NEXT_PUBLIC_API_BASE ? process.env.NEXT_PUBLIC_API_BASE.replace(/\/$/, '') : 'http://localhost:8080'

export interface ApiError {
  status: number
  message: string
  details?: unknown
}

function extractErrorMessage(data: unknown, fallback: string): string {
  if (data && typeof data === 'object' && 'message' in data) {
    const maybe = (data as { message?: unknown }).message
    if (typeof maybe === 'string' && maybe.trim()) return maybe
  }
  return fallback
}

const http: AxiosInstance = axios.create({
  baseURL,
  timeout: 15000,
  withCredentials: false, // flip to true if backend starts using cookies/sessions
  headers: { Accept: 'application/json' },
})

http.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    const data: unknown = error.response?.data
    const apiErr: ApiError = {
      status: error.response?.status || 0,
      message: extractErrorMessage(data, error.message || 'Request failed'),
      details: data,
    }
    return Promise.reject(apiErr)
  }
)

export { http }
