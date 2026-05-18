export interface CarritoItem {
  id: number
  productoId: number
  productoNombre: string
  productoImagen: string | null
  precioUnitario: number
  cantidad: number
  subtotal: number
  stockDisponible: number
}

export interface CarritoResponse {
  items: CarritoItem[]
  total: number
  totalItems: number
}
