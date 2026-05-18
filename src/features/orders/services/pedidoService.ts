import api from '@/shared/services/api'
import { GUEST_CART_KEY } from '@/features/cart/services/carritoService'
import type { Pedido, GuestPedidoData } from '@/types/order.types'

export async function confirmarPedido(datosInvitado: GuestPedidoData | null = null, itemsCarrito: { productoId: number; cantidad: number }[] = []): Promise<Pedido> {
  const payload = datosInvitado
    ? {
        nombre: datosInvitado.nombre,
        apellido: datosInvitado.apellido,
        rut: datosInvitado.rut,
        correo: datosInvitado.correo,
        telefono: datosInvitado.telefono,
        direccion: datosInvitado.direccion,
        numeroCalle: datosInvitado.numeroCalle,
        deptoOficina: datosInvitado.deptoOficina,
        infoAdicional: datosInvitado.infoAdicional,
        items: itemsCarrito,
      }
    : {}

  const res = await api.post('/pedidos/confirmar', payload)
  if (datosInvitado) localStorage.removeItem(GUEST_CART_KEY)
  return res.data
}

export async function getMisPedidos(): Promise<Pedido[]> {
  const res = await api.get('/pedidos/mis-pedidos')
  return res.data
}

export async function getPedidoInvitado(id: number, correo: string): Promise<Pedido> {
  const res = await api.get(`/pedidos/invitado/${id}?correo=${encodeURIComponent(correo)}`)
  return res.data
}

export async function cancelarPedido(id: number): Promise<Pedido> {
  const res = await api.patch(`/pedidos/${id}/cancelar`)
  return res.data
}

export async function getTodosPedidos(): Promise<Pedido[]> {
  const res = await api.get('/pedidos/admin/todos')
  return res.data
}

export async function updateEstadoPedido(id: number, estado: string): Promise<Pedido> {
  const res = await api.patch(`/pedidos/admin/${id}/estado`, { estado })
  return res.data
}
