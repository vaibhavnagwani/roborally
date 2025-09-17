import { http } from './http'
import type { User } from '@/types/api'

export const userService = {
  create: async (nickName: string): Promise<User> => {
    const res = await http.post<User>('/api/user', { nickName })
    return res.data
  },
}

export type { User }
