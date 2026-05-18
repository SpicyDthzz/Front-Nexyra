export type EstadoPedido = 'PENDIENTE' | 'EN_PROCESO' | 'ENVIADO' | 'ENTREGADO' | 'CANCELADO'

export interface PedidoItem {
  productoId: number
  productoNombre: string
  cantidad: number
  precioUnitario: number
  subtotal: number
}

export interface Pedido {
  id: number
  numeroPedido: number
  total: number
  estado: EstadoPedido
  fechaPedido: string
  usuarioNombre?: string
  usuarioEmail?: string
  items: PedidoItem[]
  nombreInvitado?: string
  apellidoInvitado?: string
  correoInvitado?: string
}

export interface GuestPedidoData {
  nombre: string
  apellido: string
  rut: string
  correo: string
  telefono: string
  direccion: string
  numeroCalle: string
  deptoOficina?: string
  infoAdicional?: string
}
