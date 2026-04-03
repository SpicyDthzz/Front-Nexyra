import api from './api';

export interface UsuarioAdmin {
  id: number
  nombre: string
  email: string
  telefono: string
  activo: boolean
  fechaRegistro: string
  roles: string[]
}

export interface ProductoAdmin {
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

export interface ProductoForm {
  nombre: string
  descripcion: string
  precio: number
  stock: number
  categoria: string
  imagen: string | null
}

export interface PedidoAdmin {
  id: number
  total: number
  estado: string
  fechaPedido: string
  usuarioNombre?: string
  usuarioEmail?: string
  items: {
    productoId: number
    productoNombre: string
    cantidad: number
    precioUnitario: number
    subtotal: number
  }[]
}

// ─── Usuarios ───
export async function getUsuarios(): Promise<UsuarioAdmin[]> {
  const res = await api.get('/admin/usuarios');
  return res.data;
}

export async function updateUsuario(id: number, data: { nombre: string; telefono: string }): Promise<UsuarioAdmin> {
  const res = await api.put(`/admin/usuarios/${id}`, data);
  return res.data;
}

export async function toggleUsuario(id: number): Promise<void> {
  await api.patch(`/admin/usuarios/${id}/toggle`);
}

export async function deleteUsuario(id: number): Promise<void> {
  await api.delete(`/admin/usuarios/${id}`);
}

// ─── Productos ───
export async function getProductosAdmin(): Promise<ProductoAdmin[]> {
  const res = await api.get('/productos/admin/todos');
  return res.data;
}

export async function createProducto(data: ProductoForm): Promise<ProductoAdmin> {
  const res = await api.post('/productos/admin', data);
  return res.data;
}

export async function updateProducto(id: number, data: ProductoForm): Promise<ProductoAdmin> {
  const res = await api.put(`/productos/admin/${id}`, data);
  return res.data;
}

export async function toggleProducto(id: number): Promise<void> {
  await api.patch(`/productos/admin/${id}/toggle`);
}

// ─── Pedidos ───
export async function getTodosPedidos(): Promise<PedidoAdmin[]> {
  const res = await api.get('/pedidos/admin/todos');
  return res.data;
}

export async function updateEstadoPedido(id: number, estado: string): Promise<PedidoAdmin> {
  const res = await api.patch(`/pedidos/admin/${id}/estado`, { estado });
  return res.data;
}

export const actualizarEstadoPedido = async (id: number, nuevoEstado: string) => {
  const res = await api.put(`/pedidos/${id}/estado`, { estado: nuevoEstado });
  return res.data;
};