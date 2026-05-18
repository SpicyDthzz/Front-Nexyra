import api from '@/shared/services/api'
import type { Usuario, CambiarPasswordData, PerfilUpdateData } from '@/types/auth.types'

export async function getPerfil(): Promise<Usuario> {
  const res = await api.get('/perfil')
  return res.data
}

export async function updatePerfil(data: PerfilUpdateData): Promise<Usuario> {
  const res = await api.put('/perfil', data)
  return res.data
}

export async function cambiarPassword(data: CambiarPasswordData): Promise<void> {
  await api.patch('/perfil/password', data)
}

export async function eliminarCuenta(): Promise<void> {
  await api.delete('/perfil')
}
