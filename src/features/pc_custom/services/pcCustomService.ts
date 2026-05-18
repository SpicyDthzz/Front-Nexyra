import api from '@/shared/services/api'
import type { PcCustomSolicitud, PcCustomRequest } from '@/types/equipment.types'

export async function enviarSolicitudPcCustom(data: PcCustomRequest): Promise<PcCustomSolicitud> {
  const res = await api.post('/pc-custom', data)
  return res.data
}

export async function getAllSolicitudes(): Promise<PcCustomSolicitud[]> {
  const res = await api.get('/pc-custom')
  return res.data
}

export async function getSolicitudesPendientes(): Promise<PcCustomSolicitud[]> {
  const res = await api.get('/pc-custom/pendientes')
  return res.data
}

export async function marcarGestionada(id: number): Promise<PcCustomSolicitud> {
  const res = await api.patch(`/pc-custom/${id}/gestionar`)
  return res.data
}

export async function eliminarSolicitud(id: number): Promise<void> {
  await api.delete(`/pc-custom/${id}`)
}
