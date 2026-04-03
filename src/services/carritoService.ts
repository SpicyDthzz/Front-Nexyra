import api from './api';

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

export interface PedidoItem {
  productoId: number
  productoNombre: string
  cantidad: number
  precioUnitario: number
  subtotal: number
}

export interface Pedido {
  id: number
  total: number
  estado: string
  fechaPedido: string
  items: PedidoItem[]
}

// ─── Carrito ───
export async function getCarrito(): Promise<CarritoResponse> {
  const res = await api.get('/carrito');
  return res.data;
}

export async function agregarAlCarrito(productoId: number, cantidad: number = 1): Promise<CarritoResponse> {
  const res = await api.post('/carrito/agregar', { productoId, cantidad });
  return res.data;
}

export async function actualizarCantidad(itemId: number, cantidad: number): Promise<CarritoResponse> {
  const res = await api.put(`/carrito/${itemId}`, { cantidad });
  return res.data;
}

export async function eliminarDelCarrito(itemId: number): Promise<CarritoResponse> {
  const res = await api.delete(`/carrito/${itemId}`);
  return res.data;
}

export async function vaciarCarrito(): Promise<void> {
  await api.delete('/carrito/vaciar');
}

// ─── Pedidos ───
export async function confirmarPedido(): Promise<Pedido> {
  const res = await api.post('/pedidos/confirmar');
  return res.data;
}

export async function getMisPedidos(): Promise<Pedido[]> {
  const res = await api.get('/pedidos/mis-pedidos');
  return res.data;
}