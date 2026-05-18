export interface Usuario {
  id: number
  nombre: string
  email: string
  telefono?: string | null
  direccion?: string | null
  activo?: boolean
  fechaRegistro?: string
  roles: string[]
}

export interface AuthResponse {
  token: string
  tipo: string
  id: number
  nombre: string
  email: string
  roles: string[]
}

export interface LoginData {
  email: string
  password: string
}

export interface RegisterData {
  nombre: string
  email: string
  password: string
  telefono?: string
}

export interface CambiarPasswordData {
  passwordActual: string
  passwordNueva: string
}

export interface PerfilUpdateData {
  nombre: string
  telefono: string
  direccion: string
}
