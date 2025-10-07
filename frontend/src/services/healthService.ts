import { http } from './http'

export const healthService = {
  check: async (): Promise<{ status: string; message: string; timestamp: string }> => {
    const res = await http.get('/api/health')
    return res.data
  },
}