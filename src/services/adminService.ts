const API_URL = 'http://localhost:8080/api/admin'
const PRODUCTOS_URL = 'http://localhost:8080/api/productos'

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

function authHeaders(token: string) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }
}

// ─── Usuarios ───
export async function getUsuarios(token: string): Promise<UsuarioAdmin[]> {
  const res = await fetch(`${API_URL}/usuarios`, { headers: authHeaders(token) })
  if (!res.ok) throw new Error('Error al obtener usuarios')
  return res.json()
}

export async function updateUsuario(
  token: string,
  id: number,
  data: { nombre: string; telefono: string }
): Promise<UsuarioAdmin> {
  const res = await fetch(`${API_URL}/usuarios/${id}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Error al actualizar usuario')
  return res.json()
}

export async function toggleUsuario(token: string, id: number): Promise<void> {
  const res = await fetch(`${API_URL}/usuarios/${id}/toggle`, {
    method: 'PATCH',
    headers: authHeaders(token),
  })
  if (!res.ok) throw new Error('Error al cambiar estado del usuario')
}

export async function deleteUsuario(token: string, id: number): Promise<void> {
  const res = await fetch(`${API_URL}/usuarios/${id}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  })
  if (!res.ok) throw new Error('Error al eliminar usuario')
}

// ─── Productos ───
export async function getProductosAdmin(token: string): Promise<ProductoAdmin[]> {
  const res = await fetch(`${PRODUCTOS_URL}/admin/todos`, { headers: authHeaders(token) })
  if (!res.ok) throw new Error('Error al obtener productos')
  return res.json()
}

export async function createProducto(token: string, data: ProductoForm): Promise<ProductoAdmin> {
  const res = await fetch(`${PRODUCTOS_URL}/admin`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Error al crear producto')
  return res.json()
}

export async function updateProducto(
  token: string,
  id: number,
  data: ProductoForm
): Promise<ProductoAdmin> {
  const res = await fetch(`${PRODUCTOS_URL}/admin/${id}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Error al actualizar producto')
  return res.json()
}

export async function toggleProducto(token: string, id: number): Promise<void> {
  const res = await fetch(`${PRODUCTOS_URL}/admin/${id}/toggle`, {
    method: 'PATCH',
    headers: authHeaders(token),
  })
  if (!res.ok) throw new Error('Error al cambiar estado del producto')
}

// ─── Pedidos ───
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

export async function getTodosPedidos(token: string): Promise<PedidoAdmin[]> {
  const res = await fetch('http://localhost:8080/api/pedidos/admin/todos', {
    headers: authHeaders(token),
  })
  if (!res.ok) throw new Error('Error al obtener pedidos')
  return res.json()
}

export async function updateEstadoPedido(
  token: string,
  id: number,
  estado: string
): Promise<PedidoAdmin> {
  const res = await fetch(`http://localhost:8080/api/pedidos/admin/${id}/estado`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({ estado }),
  })
  if (!res.ok) throw new Error('Error al actualizar estado del pedido')
  return res.json()
}

export const actualizarEstadoPedido = async (token: string, id: number, nuevoEstado: string) => {
  const res = await fetch(`http://localhost:8080/api/pedidos/${id}/estado`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}` // Importante para la seguridad @PreAuthorize
    },
    body: JSON.stringify({ estado: nuevoEstado }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => null);
    throw new Error(errorData?.error || 'Error al actualizar el estado');
  }

  return res.json();
};