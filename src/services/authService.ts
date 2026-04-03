import api from './api';

export interface RegisterData {
  nombre: string
  email: string
  password: string
  telefono?: string
}

export interface LoginData {
  email: string
  password: string
}

export interface AuthResponse {
  token: string
  tipo: string
  id: number
  nombre: string
  email: string
  roles: string[]
}

export async function register(data: RegisterData): Promise<AuthResponse> {
  const res = await api.post('/auth/register', data);
  return res.data;
}

export async function login(data: LoginData): Promise<AuthResponse> {
  try {
    const res = await api.post('/auth/login', data);
    return res.data;
  } catch (error: any) {
    throw new Error(error.message || 'Credenciales incorrectas');
  }
}

export const recuperarPassword = async (email: string) => {
  const res = await api.post('/auth/recuperar-password', { email });
  return res.data;
};