import api from '@/shared/services/api'
import type { AuthResponse, LoginData, RegisterData } from '@/types/auth.types'

export async function register(data: RegisterData): Promise<AuthResponse> {
  const res = await api.post('/auth/register', data)
  return res.data
}

export async function login(data: LoginData): Promise<AuthResponse> {
  const res = await api.post('/auth/login', data)
  return res.data
}

export async function recuperarPassword(email: string): Promise<void> {
  await api.post('/auth/recuperar-password', { email })
}

export async function loginWithGoogle(credential: string): Promise<AuthResponse> {
  const res = await api.post('/auth/google', { credential })
  return res.data
}
