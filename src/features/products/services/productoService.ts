import api from '@/shared/services/api'
import type { Producto } from '@/types/product.types'

export async function getProductos(): Promise<Producto[]> {
  const res = await api.get('/productos')
  return res.data
}

export async function getProductoById(id: number): Promise<Producto> {
  const res = await api.get(`/productos/${id}`)
  return res.data
}

export async function buscarProductos(nombre: string): Promise<Producto[]> {
  const res = await api.get(`/productos/buscar?nombre=${encodeURIComponent(nombre)}`)
  return res.data
}

export async function getProductosAdmin(): Promise<Producto[]> {
  const res = await api.get('/productos/admin/todos')
  return res.data
}

export async function toggleProducto(id: number): Promise<void> {
  await api.patch(`/productos/admin/${id}/toggle`)
}

export async function createProducto(formData: FormData): Promise<Producto> {
  const { data } = await api.post('/productos/admin', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function updateProducto(id: number, formData: FormData): Promise<Producto> {
  const { data } = await api.put(`/productos/admin/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}
