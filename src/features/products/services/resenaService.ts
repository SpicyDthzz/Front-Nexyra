import api from '@/shared/services/api'
import type { ResenaResponse, ResenaRequest } from '@/types/product.types'

export async function getResenasPorProducto(productoId: number): Promise<ResenaResponse[]> {
  const res = await api.get(`/resenas/producto/${productoId}`)
  return res.data
}

export async function crearResena(data: ResenaRequest): Promise<ResenaResponse> {
  const res = await api.post('/resenas', data)
  return res.data
}

export async function toggleVisibilidadResena(id: number): Promise<ResenaResponse> {
  const res = await api.patch(`/resenas/admin/${id}/toggle-visibilidad`)
  return res.data
}
