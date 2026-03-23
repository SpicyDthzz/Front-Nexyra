const API_URL = 'http://localhost:8080/api/productos'

export interface Producto {
  id: number
  nombre: string
  descripcion: string
  precio: number
  stock: number
  categoria: string
  imagen: string | null
  activo: boolean
  fechaCreacion: string
}

export async function getProductos(): Promise<Producto[]> {
  const res = await fetch(API_URL)
  if (!res.ok) throw new Error('Error al obtener productos')
  return res.json()
}

export async function getProductoById(id: number): Promise<Producto> {
  const res = await fetch(`${API_URL}/${id}`)
  if (!res.ok) throw new Error('Producto no encontrado')
  return res.json()
}

export async function buscarProductos(nombre: string): Promise<Producto[]> {
  const res = await fetch(`${API_URL}/buscar?nombre=${encodeURIComponent(nombre)}`)
  if (!res.ok) throw new Error('Error al buscar productos')
  return res.json()
}
