import { useState } from 'react'
import { Link } from 'react-router-dom'
import Topbar from '../components/Topbar'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { useAuthStore } from '../lib/authStore'
import { getMisPedidos, type Pedido } from '../services/carritoService'
import styles from '../styles/EstadoEnvio.module.css'

const PASOS = [
  { estado: 'PENDIENTE',   label: 'Pendiente',   desc: 'Pedido recibido, en espera de procesamiento' },
  { estado: 'CONFIRMADO',  label: 'Confirmado',  desc: 'Pago confirmado, preparando tu pedido'       },
  { estado: 'EN_PROCESO',  label: 'En proceso',  desc: 'Tu pedido está siendo preparado en taller'   },
  { estado: 'ENTREGADO',   label: 'Entregado',   desc: '¡Pedido entregado con éxito!'                },
]

function getPasoActual(estado: string): number {
  const idx = PASOS.findIndex(p => p.estado === estado)
  return idx === -1 ? 0 : idx
}

function EstadoEnvio() {
  const { isAuthenticated, token } = useAuthStore()
  const [orderId, setOrderId] = useState('')
  const [pedido, setPedido] = useState<Pedido | null>(null)
  const [buscando, setBuscando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleBuscar = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token || !orderId.trim()) return

    setBuscando(true)
    setError(null)
    setPedido(null)

    try {
      const pedidos = await getMisPedidos(token)
      const encontrado = pedidos.find(p => p.id === Number(orderId.trim()))
      if (encontrado) {
        setPedido(encontrado)
      } else {
        setError(`No encontramos el pedido #${orderId} en tu cuenta.`)
      }
    } catch {
      setError('Error al buscar el pedido. Intenta nuevamente.')
    } finally {
      setBuscando(false)
    }
  }

  const formatPrecio = (p: number) => `$${p.toLocaleString('es-CL')}`
  const formatFecha = (f: string) =>
    new Date(f).toLocaleDateString('es-CL', { year: 'numeric', month: 'long', day: 'numeric' })

  const pasoActual = pedido ? getPasoActual(pedido.estado) : -1
  const cancelado = pedido?.estado === 'CANCELADO'

  return (
    <>
      <Topbar />
      <Navbar />
      <main className={styles.main}>
        <p className="section-tag">Seguimiento</p>
        <h1 className="section-title">Estado de tu Pedido</h1>
        <p className="section-sub" style={{ marginBottom: '2.5rem' }}>
          Ingresa el número de tu pedido para ver su estado actual en tiempo real.
        </p>

        {/* ─── No autenticado ─── */}
        {!isAuthenticated ? (
          <div className={styles.loginBox}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
            <h3>Inicia sesión para rastrear tu pedido</h3>
            <p>Necesitas una cuenta para ver el estado de tus pedidos.</p>
            <Link to="/login" className={styles.loginBtn}>Iniciar sesión</Link>
          </div>
        ) : (
          <>
            {/* ─── Buscador ─── */}
            <form onSubmit={handleBuscar} className={styles.searchBox}>
              <input
                type="number"
                placeholder="Ej: 12"
                value={orderId}
                onChange={e => setOrderId(e.target.value)}
                className={styles.input}
                min="1"
              />
              <button type="submit" className={styles.searchBtn} disabled={buscando}>
                {buscando ? 'Buscando...' : 'Rastrear pedido'}
              </button>
            </form>

            {/* ─── Error ─── */}
            {error && (
              <div className={styles.errorBox}>
                <p>{error}</p>
                <Link to="/mis-pedidos" className={styles.linkSub}>
                  Ver todos mis pedidos →
                </Link>
              </div>
            )}

            {/* ─── Resultado ─── */}
            {pedido && (
              <div className={styles.resultCard}>
                {/* Header */}
                <div className={styles.resultHeader}>
                  <div>
                    <h2 className={styles.resultTitle}>Pedido #{pedido.id}</h2>
                    <p className={styles.resultFecha}>{formatFecha(pedido.fechaPedido)}</p>
                  </div>
                  <div className={styles.resultTotal}>
                    <span className={styles.totalLabel}>Total</span>
                    <span className={styles.totalVal}>{formatPrecio(pedido.total)}</span>
                  </div>
                </div>

                {/* ─── Cancelado ─── */}
                {cancelado ? (
                  <div className={styles.cancelBox}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10"/>
                      <line x1="15" y1="9" x2="9" y2="15"/>
                      <line x1="9" y1="9" x2="15" y2="15"/>
                    </svg>
                    <div>
                      <p className={styles.cancelTitle}>Pedido cancelado</p>
                      <p className={styles.cancelDesc}>Este pedido fue cancelado. Si tienes dudas, contáctanos por WhatsApp.</p>
                    </div>
                  </div>
                ) : (
                  /* ─── Timeline de pasos ─── */
                  <div className={styles.timeline}>
                    {PASOS.map((paso, idx) => {
                      const activo = idx === pasoActual
                      const completado = idx < pasoActual
                      return (
                        <div key={paso.estado} className={styles.timelineItem}>
                          <div className={styles.timelineLeft}>
                            <div className={`${styles.dot} ${completado ? styles.dotDone : activo ? styles.dotActive : styles.dotPending}`}>
                              {completado ? (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="20 6 9 17 4 12"/>
                                </svg>
                              ) : activo ? (
                                <div className={styles.dotPulse} />
                              ) : null}
                            </div>
                            {idx < PASOS.length - 1 && (
                              <div className={`${styles.line} ${completado ? styles.lineDone : styles.linePending}`} />
                            )}
                          </div>
                          <div className={styles.timelineContent}>
                            <p className={`${styles.pasoLabel} ${activo ? styles.pasoLabelActive : completado ? styles.pasoLabelDone : styles.pasoLabelPending}`}>
                              {paso.label}
                            </p>
                            {(activo || completado) && (
                              <p className={styles.pasoDesc}>{paso.desc}</p>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}

                {/* ─── Items del pedido ─── */}
                <div className={styles.itemsSection}>
                  <h3 className={styles.itemsTitle}>Productos</h3>
                  {pedido.items.map(item => (
                    <div key={item.productoId} className={styles.item}>
                      <span className={styles.itemNombre}>{item.productoNombre}</span>
                      <span className={styles.itemCant}>x{item.cantidad}</span>
                      <span className={styles.itemSubtotal}>{formatPrecio(item.subtotal)}</span>
                    </div>
                  ))}
                </div>

                <Link to="/mis-pedidos" className={styles.linkSub}>
                  ← Ver todos mis pedidos
                </Link>
              </div>
            )}
          </>
        )}
      </main>
      <Footer />
    </>
  )
}

export default EstadoEnvio