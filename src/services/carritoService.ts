import api from './api';
import { useAuthStore } from '@/shared/store/authStore';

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
  numeroPedido: number
  total: number
  estado: string
  fechaPedido: string
  items: PedidoItem[]
}

// --- LÓGICA DE INVITADO (LOCAL STORAGE) ---
const GUEST_CART_KEY = 'spicy_guest_cart';

function isAuth() {
  return useAuthStore.getState().isAuthenticated;
}

function getGuestCarrito(): CarritoResponse {
  const cartStr = localStorage.getItem(GUEST_CART_KEY);
  const items: CarritoItem[] = cartStr ? JSON.parse(cartStr) : [];
  const total = items.reduce((acc, item) => acc + item.subtotal, 0);
  const totalItems = items.reduce((acc, item) => acc + item.cantidad, 0);
  return { items, total, totalItems };
}

// ─── Carrito Híbrido ───
export async function getCarrito(): Promise<CarritoResponse> {
  if (isAuth()) {
    const res = await api.get('/carrito');
    return res.data;
  }
  // Si no está logueado, lee los datos del navegador, sin consultar la API
  return getGuestCarrito();
}

export async function agregarAlCarrito(productoId: number, cantidad: number = 1): Promise<CarritoResponse> {
  if (isAuth()) {
    const res = await api.post('/carrito/agregar', { productoId, cantidad });
    return res.data;
  } else {
    // Modo Invitado
    let cart = getGuestCarrito().items;
    const existingIndex = cart.findIndex(i => i.productoId === productoId);
    
    if (existingIndex >= 0) {
        const res = await api.get(`/productos/${productoId}`);
        cart[existingIndex].cantidad += cantidad;
        cart[existingIndex].subtotal = cart[existingIndex].cantidad * cart[existingIndex].precioUnitario;
        cart[existingIndex].stockDisponible = res.data.stock;
    } else {
        // Pedimos los datos del producto a la API para agregarlo localmente
        const res = await api.get(`/productos/${productoId}`);
        const prod = res.data;
        cart.push({
            id: Date.now(),
            productoId: prod.id,
            productoNombre: prod.nombre,
            productoImagen: prod.imagen,
            precioUnitario: prod.precio,
            cantidad: cantidad,
            subtotal: prod.precio * cantidad,
            stockDisponible: prod.stock
        });
    }
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(cart));
    return getGuestCarrito();
  }
}

export async function actualizarCantidad(itemId: number, cantidad: number): Promise<CarritoResponse> {
  if (isAuth()) {
    const res = await api.put(`/carrito/${itemId}`, { cantidad });
    return res.data;
  } else {
    let cart = getGuestCarrito().items;
    const index = cart.findIndex(i => i.id === itemId);
    if (index >= 0) {
        cart[index].cantidad = cantidad;
        cart[index].subtotal = cart[index].cantidad * cart[index].precioUnitario;
        localStorage.setItem(GUEST_CART_KEY, JSON.stringify(cart));
    }
    return getGuestCarrito();
  }
}

export async function eliminarDelCarrito(itemId: number): Promise<CarritoResponse> {
  if (isAuth()) {
    const res = await api.delete(`/carrito/${itemId}`);
    return res.data;
  } else {
    let cart = getGuestCarrito().items;
    cart = cart.filter(i => i.id !== itemId);
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(cart));
    return getGuestCarrito();
  }
}

export async function vaciarCarrito(): Promise<void> {
  if (isAuth()) {
    await api.delete('/carrito/vaciar');
  } else {
    localStorage.removeItem(GUEST_CART_KEY);
  }
}

// ─── Pedidos ───
export async function confirmarPedido(datosInvitado: any = null, itemsCarrito: any[] = [], codigoCupon?: string): Promise<Pedido> {
  const payload = datosInvitado ? {
    nombre: datosInvitado.nombre,
    apellido: datosInvitado.apellido,
    rut: datosInvitado.rut,
    correo: datosInvitado.correo,
    telefono: datosInvitado.telefono,
    direccion: datosInvitado.direccion,
    numeroCalle: datosInvitado.numeroCalle,
    deptoOficina: datosInvitado.deptoOficina,
    infoAdicional: datosInvitado.infoAdicional,
    items: itemsCarrito.map((item: any) => ({
      productoId: item.productoId,
      cantidad: item.cantidad
    })),
    ...(codigoCupon ? { codigoCupon } : {}),
  } : { ...(codigoCupon ? { codigoCupon } : {}) };

  const res = await api.post('/pedidos/confirmar', payload);
  
  // Limpiamos el carrito local tras el pago exitoso
  if (datosInvitado) {
    localStorage.removeItem(GUEST_CART_KEY);
  }
  
  return res.data;
}

export async function getMisPedidos(): Promise<Pedido[]> {
  const res = await api.get('/pedidos/mis-pedidos');
  return res.data;
}