export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

export interface PagoRequest {
  numeroTarjeta: string
  fechaVencimiento: string
  cvv: string
  titular: string
}

export interface PagoResponse {
  id: number
  pedidoId: number
  monto: number
  estado: string
  ultimosDigitos: string
  codigoAutorizacion: string | null
  metodoPago: string
  fechaPago: string
  mensaje: string
}

export interface AdminResumen {
  totalUsuarios: number
  totalProductos: number
  totalPedidos: number
  pedidosPendientes: number
  totalVentas: number
}
