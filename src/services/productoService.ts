import api from './api';

export interface Producto {
  id: number
  nombre: string
  descripcion: string
  precio: number
  stock: number
  categoria: string
  imagen: string | null
  galeria?: string[] 
  activo: boolean
  fechaCreacion: string
}

export async function getProductos(): Promise<Producto[]> {
  const res = await api.get('/productos');
  return res.data;
}

export async function getProductoById(id: number): Promise<Producto> {
  const res = await api.get(`/productos/${id}`);
  return res.data;
}

export async function buscarProductos(nombre: string): Promise<Producto[]> {
  const res = await api.get(`/productos/buscar?nombre=${encodeURIComponent(nombre)}`);
  return res.data;
}