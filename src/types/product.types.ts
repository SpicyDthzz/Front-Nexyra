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

export interface ResenaResponse {
  id: number
  productoId: number
  usuarioNombre: string
  calificacion: number
  comentario: string
  visible: boolean
  fechaCreacion: string
}

export interface ResenaRequest {
  productoId: number
  calificacion: number
  comentario: string
}
