import api from '@/shared/services/api'
import type { Usuario } from '@/types/auth.types'
import type { AdminResumen } from '@/types/common.types'

export async function getAdminResumen(): Promise<AdminResumen> {
  const res = await api.get('/admin/resumen')
  return res.data
}

export async function getUsuarios(nombre?: string): Promise<Usuario[]> {
  const params = nombre ? `?nombre=${encodeURIComponent(nombre)}` : ''
  const res = await api.get(`/admin/usuarios${params}`)
  return res.data
}

export async function toggleUsuario(id: number): Promise<Usuario> {
  const res = await api.patch(`/admin/usuarios/${id}/toggle-activo`)
  return res.data
}

export async function deleteUsuario(id: number): Promise<void> {
  await api.delete(`/admin/usuarios/${id}`)
}
