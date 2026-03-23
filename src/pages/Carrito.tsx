import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '../lib/authStore'
import {
  getCarrito,
  actualizarCantidad,
  eliminarDelCarrito,
  vaciarCarrito,
  confirmarPedido,
  type CarritoResponse,
} from '../services/carritoService'
import styles from '../styles/Carrito.module.css'

function Carrito() {
  const navigate = useNavigate()
  const { token, isAuthenticated } = useAuthStore()

  const [carrito, setCarrito] = useState<CarritoResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [confirmando, setConfirmando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [exito, setExito] = useState<string | null>(null)

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    cargarCarrito()
  }, [])

  const cargarCarrito = async () => {
    if (!token) return
    try {
      const data = await getCarrito(token)
      setCarrito(data)
    } catch {
      setError('Error al cargar el carrito')
    } finally {
      setLoading(false)
    }
  }

  const handleCantidad = async (itemId: number, cantidad: number) => {
    if (!token) return
    setError(null)
    try {
      const data = await actualizarCantidad(token, itemId, cantidad)
      setCarrito(data)
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message)
    }
  }

  const handleEliminar = async (itemId: number) => {
    if (!token) return
    setError(null)
    try {
      const data = await eliminarDelCarrito(token, itemId)
      setCarrito(data)
    } catch {
      setError('Error al eliminar el producto')
    }
  }

  const handleVaciar = async () => {
    if (!token || !confirm('¿Vaciar todo el carrito?')) return
    try {
      await vaciarCarrito(token)
      setCarrito({ items: [], total: 0, totalItems: 0 })
    } catch {
      setError('Error al vaciar el carrito')
    }
  }

  const handleConfirmar = async () => {
    if (!token) return
    setConfirmando(true)
    setError(null)
    try {
      const pedido = await confirmarPedido(token)
      setCarrito({ items: [], total: 0, totalItems: 0 })
      setExito(`¡Pedido #${pedido.id} confirmado! Total: $${pedido.total.toLocaleString('es-CL')}`)
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message)
    } finally {
      setConfirmando(false)
    }
  }

  const formatPrecio = (precio: number) =>
    `$${precio.toLocaleString('es-CL')}`

  if (loading) return <div className={styles.loading}>Cargando carrito...</div>

  return (
    <div className={styles.page}>
      {/* ─── Header ─── */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Link to="/" className={styles.logo}>
            Spicy<span className={styles.accent}>Techzz</span>
          </Link>
          <h1 className={styles.title}>Mi carrito</h1>
        </div>
        <Link to="/" className={styles.backBtn}>← Seguir comprando</Link>
      </div>

      {error && <p className={styles.error}>{error}</p>}
      {exito && (
        <div className={styles.exito}>
          <p>{exito}</p>
          <button onClick={() => navigate('/mis-pedidos')} className={styles.verPedidosBtn}>
            Ver mis pedidos →
          </button>
        </div>
      )}

      {!exito && (
        carrito?.items.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                <line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 0 1-8 0"/>
              </svg>
            </div>
            <h2>Tu carrito está vacío</h2>
            <p>Agrega productos desde la tienda para comenzar</p>
            <Link to="/" className={styles.shopBtn}>Ir a la tienda</Link>
          </div>
        ) : (
          <div className={styles.content}>
            {/* ─── Lista de items ─── */}
            <div className={styles.items}>
              <div className={styles.itemsHeader}>
                <span>{carrito?.totalItems} producto{(carrito?.totalItems ?? 0) > 1 ? 's' : ''}</span>
                <button className={styles.vaciarBtn} onClick={handleVaciar}>
                  Vaciar carrito
                </button>
              </div>

              {carrito?.items.map((item) => (
                <div key={item.id} className={styles.item}>
                  <div className={styles.itemImg}>
                    {item.productoImagen ? (
                      <img src={item.productoImagen} alt={item.productoNombre} />
                    ) : (
                      <div className={styles.imgPlaceholder}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="3" width="18" height="18" rx="2"/>
                          <circle cx="8.5" cy="8.5" r="1.5"/>
                          <polyline points="21 15 16 10 5 21"/>
                        </svg>
                      </div>
                    )}
                  </div>

                  <div className={styles.itemInfo}>
                    <h3 className={styles.itemNombre}>{item.productoNombre}</h3>
                    <p className={styles.itemPrecio}>{formatPrecio(item.precioUnitario)} c/u</p>
                    <p className={styles.itemStock}>
                      {item.stockDisponible > 0
                        ? `${item.stockDisponible} disponibles`
                        : 'Sin stock'}
                    </p>
                  </div>

                  <div className={styles.itemCantidad}>
                    <button
                      className={styles.cantBtn}
                      onClick={() => handleCantidad(item.id, item.cantidad - 1)}
                      disabled={item.cantidad <= 1}
                    >−</button>
                    <span className={styles.cantNum}>{item.cantidad}</span>
                    <button
                      className={styles.cantBtn}
                      onClick={() => handleCantidad(item.id, item.cantidad + 1)}
                      disabled={item.cantidad >= item.stockDisponible}
                    >+</button>
                  </div>

                  <div className={styles.itemSubtotal}>
                    {formatPrecio(item.subtotal)}
                  </div>

                  <button
                    className={styles.deleteBtn}
                    onClick={() => handleEliminar(item.id)}
                    aria-label="Eliminar"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                      <path d="M10 11v6M14 11v6"/>
                      <path d="M9 6V4h6v2"/>
                    </svg>
                  </button>
                </div>
              ))}
            </div>

            {/* ─── Resumen ─── */}
            <div className={styles.resumen}>
              <h2 className={styles.resumenTitle}>Resumen del pedido</h2>

              <div className={styles.resumenRows}>
                <div className={styles.resumenRow}>
                  <span>Subtotal ({carrito?.totalItems} items)</span>
                  <span>{formatPrecio(carrito?.total ?? 0)}</span>
                </div>
                <div className={styles.resumenRow}>
                  <span>Envío</span>
                  <span className={styles.gratis}>Gratis</span>
                </div>
              </div>

              <div className={styles.resumenTotal}>
                <span>Total</span>
                <span>{formatPrecio(carrito?.total ?? 0)}</span>
              </div>

              <button
                className={styles.confirmarBtn}
                onClick={() => navigate('/pago')}
                disabled={(carrito?.items.length === 0)}
              >
                Ir a pagar →
              </button>

              <Link to="/mis-pedidos" className={styles.historialLink}>
                Ver historial de pedidos →
              </Link>
            </div>
          </div>
        )
      )}
    </div>
  )
}

export default Carrito