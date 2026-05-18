import api from '@/shared/services/api'
import type { Equipo, Intervencion } from '@/types/equipment.types'

export async function getMisEquipos(): Promise<Equipo[]> {
  const res = await api.get('/equipos/mis-equipos')
  return res.data
}

export async function buscarEquipoPorCodigo(codigo: string): Promise<Equipo> {
  const res = await api.get(`/equipos/codigo/${codigo}`)
  return res.data
}

export async function getAllEquipos(): Promise<Equipo[]> {
  const res = await api.get('/equipos')
  return res.data
}

export async function createEquipo(data: Partial<Equipo>): Promise<Equipo> {
  const res = await api.post('/equipos', data)
  return res.data
}

export async function updateEquipo(id: number, data: Partial<Equipo>): Promise<Equipo> {
  const res = await api.put(`/equipos/${id}`, data)
  return res.data
}

export async function updateEstadoEquipo(id: number, estado: string): Promise<Equipo> {
  const res = await api.patch(`/equipos/${id}/estado`, { estado })
  return res.data
}

export async function deleteEquipo(id: number): Promise<void> {
  await api.delete(`/equipos/${id}`)
}

export async function getIntervenciones(equipoId: number): Promise<Intervencion[]> {
  const res = await api.get(`/equipos/${equipoId}/intervenciones`)
  return res.data
}

export async function addIntervencion(equipoId: number, data: Partial<Intervencion>): Promise<Intervencion> {
  const res = await api.post(`/equipos/${equipoId}/intervenciones`, data)
  return res.data
}

export async function updateIntervencion(intervencionId: number, data: Partial<Intervencion>): Promise<Intervencion> {
  const res = await api.put(`/equipos/intervenciones/${intervencionId}`, data)
  return res.data
}

export async function deleteIntervencion(intervencionId: number): Promise<void> {
  await api.delete(`/equipos/intervenciones/${intervencionId}`)
}
