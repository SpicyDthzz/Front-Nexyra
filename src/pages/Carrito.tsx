import { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '@/shared/store/authStore'
import { useConfirm } from '../hooks/useConfirm'
import {
  getCarrito,
  actualizarCantidad,
  eliminarDelCarrito,
  vaciarCarrito,
  type CarritoResponse,
} from '../services/carritoService'
import { validarCupon } from '../services/adminService'
import Navbar from '../components/Navbar'
import styles from '../styles/Carrito.module.css'

function Carrito() {
  const navigate = useNavigate()
  // Traemos el estado de autenticación solo para ocultar botones exclusivos de usuarios
  const { isAuthenticated } = useAuthStore() 

  const [carrito, setCarrito] = useState<CarritoResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { confirm, ConfirmModal } = useConfirm()

  const [codigoCupon, setCodigoCupon] = useState('')
  const [cuponAplicado, setCuponAplicado] = useState<{ codigo: string; descuentoPorcentaje: number } | null>(() => {
    const raw = sessionStorage.getItem('cupon_aplicado')
    return raw ? JSON.parse(raw) : null
  })
  const [cuponLoading, setCuponLoading] = useState(false)
  const [cuponError, setCuponError] = useState<string | null>(null)

  useEffect(() => {
    cargarCarrito()
  }, [])

  const cargarCarrito = async () => {
    try {
      const data = await getCarrito()
      setCarrito(data)
    } catch {
      setError('Error al cargar el carrito')
    } finally {
      setLoading(false)
    }
  }

  const handleCantidad = async (itemId: number, cantidad: number) => {
    setError(null)
    try {
      const data = await actualizarCantidad(itemId, cantidad)
      setCarrito(data)
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message)
    }
  }

  const handleEliminar = async (itemId: number) => {
    setError(null)
    try {
      const data = await eliminarDelCarrito(itemId)
      setCarrito(data)
    } catch {
      setError('Error al eliminar el producto')
    }
  }

  const handleVaciar = async () => {
    const ok = await confirm('Se eliminarán todos los productos del carrito.', { title: '¿Vaciar carrito?', danger: false })
    if (!ok) return
    try {
      await vaciarCarrito()
      setCarrito({ items: [], total: 0, totalItems: 0 })
    } catch {
      setError('Error al vaciar el carrito')
    }
  }

  const handleAplicarCupon = async () => {
    if (!codigoCupon.trim()) return
    setCuponLoading(true)
    setCuponError(null)
    try {
      const c = await validarCupon(codigoCupon.trim())
      setCuponAplicado(c)
      sessionStorage.setItem('cupon_aplicado', JSON.stringify(c))
      setCodigoCupon('')
    } catch (err: unknown) {
      setCuponError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Cupón no válido')
    } finally {
      setCuponLoading(false)
    }
  }

  const handleQuitarCupon = () => {
    setCuponAplicado(null)
    sessionStorage.removeItem('cupon_aplicado')
  }

  const formatPrecio = (precio: number) =>
    `$${precio.toLocaleString('es-CL')}`

  const totalConDescuento = carrito && cuponAplicado
    ? Math.round(carrito.total * (1 - cuponAplicado.descuentoPorcentaje / 100))
    : carrito?.total ?? 0

  if (loading) return <div className={styles.loading}>Cargando carrito...</div>

  return (
    <div className={styles.wrapper}>
      <Helmet>
        <title>Mi Carrito | Nexyra</title>
      </Helmet>
      {ConfirmModal}
      <Navbar />

      <div className={styles.page}>
        <h1 className={styles.pageTitle}>Mi carrito</h1>

        {error && <p className={styles.error}>{error}</p>}

        {(
          !carrito || carrito.items.length === 0 ? (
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
              <Link to="/tienda" className={styles.shopBtn}>Ir a la tienda</Link>
            </div>
          ) : (
            <div className={styles.content}>
              {/* ─── Lista de items (Tu diseño original) ─── */}
              <div className={styles.items}>
                <div className={styles.itemsHeader}>
                  <span>{carrito.totalItems} producto{carrito.totalItems > 1 ? 's' : ''}</span>
                  <button className={styles.vaciarBtn} onClick={handleVaciar}>
                    Vaciar carrito
                  </button>
                </div>

                {carrito.items.map((item) => (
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

              {/* ─── Resumen (Tu diseño original) ─── */}
              <div className={styles.resumen}>
                <h2 className={styles.resumenTitle}>Resumen del pedido</h2>

                <div className={styles.resumenRows}>
                  <div className={styles.resumenRow}>
                    <span>Subtotal ({carrito.totalItems} items)</span>
                    <span style={cuponAplicado ? { textDecoration: 'line-through', opacity: 0.5 } : undefined}>
                      {formatPrecio(carrito.total)}
                    </span>
                  </div>
                  {cuponAplicado && (
                    <div className={styles.resumenRow} style={{ color: '#4ade80' }}>
                      <span>Cupón {cuponAplicado.codigo} ({cuponAplicado.descuentoPorcentaje}%)</span>
                      <span>-{formatPrecio(carrito.total - totalConDescuento)}</span>
                    </div>
                  )}
                  <div className={styles.resumenRow}>
                    <span>Envío</span>
                    <span className={styles.gratis}>Gratis</span>
                  </div>
                </div>

                {/* ─── Input de cupón ─── */}
                {!cuponAplicado ? (
                  <div className={styles.cuponBox}>
                    <input
                      type="text"
                      className={styles.cuponInput}
                      placeholder="Código de cupón"
                      value={codigoCupon}
                      onChange={e => { setCodigoCupon(e.target.value.toUpperCase()); setCuponError(null) }}
                      onKeyDown={e => e.key === 'Enter' && handleAplicarCupon()}
                    />
                    <button
                      className={styles.cuponBtn}
                      onClick={handleAplicarCupon}
                      disabled={cuponLoading || !codigoCupon.trim()}
                    >
                      {cuponLoading ? '...' : 'Aplicar'}
                    </button>
                    {cuponError && <p className={styles.cuponError}>{cuponError}</p>}
                  </div>
                ) : (
                  <div className={styles.cuponAplicado}>
                    <span>✓ Cupón <strong>{cuponAplicado.codigo}</strong> aplicado</span>
                    <button className={styles.cuponQuitarBtn} onClick={handleQuitarCupon}>Quitar</button>
                  </div>
                )}

                <div className={styles.resumenTotal}>
                  <span>Total</span>
                  <span>{formatPrecio(totalConDescuento)}</span>
                </div>

                <button
                  className={styles.confirmarBtn}
                  onClick={() => navigate('/pago')}
                  disabled={(carrito.items.length === 0)}
                >
                  Ir a pagar →
                </button>

                {/* Si no está logueado, ocultamos este link para no mandarlo al login sin querer */}
                {isAuthenticated && (
                  <Link to="/mis-pedidos" className={styles.historialLink}>
                    Ver historial de pedidos →
                  </Link>
                )}
              </div>
            </div>
          )
        )}
      </div>
    </div>
  )
}

export default Carrito