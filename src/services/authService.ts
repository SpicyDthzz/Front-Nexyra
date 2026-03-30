const API_URL = 'http://localhost:8080/api/auth'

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
  const res = await fetch(`${API_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

  if (!res.ok) {
    const error = await res.text()
    throw new Error(error || 'Error al registrarse')
  }

  return res.json()
}

export async function login(data: LoginData): Promise<AuthResponse> {
  const res = await fetch(`${API_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })

  if (!res.ok) {
    const error = await res.text()
    throw new Error(error || 'Credenciales incorrectas')
  }

  return res.json()
}

export const recuperarPassword = async (email: string) => {
  const res = await fetch('http://localhost:8080/api/auth/recuperar-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => null);
    throw new Error(errorData?.message || 'No se pudo procesar la solicitud');
  }

  return res.json();
};