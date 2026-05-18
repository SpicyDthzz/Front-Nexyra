import { useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { useAuthStore } from '@/shared/store/authStore'
import { getMisPedidos, type Pedido } from '../services/carritoService'
import { getPedidoInvitado } from '@/features/orders/services/pedidoService'
import styles from '../styles/EstadoEnvio.module.css'

const PASOS = [
  { estado: 'PENDIENTE',   label: 'Pendiente',   desc: 'Pedido recibido, en espera de procesamiento' },
  { estado: 'CONFIRMADO',  label: 'Confirmado',  desc: 'Pago confirmado, preparando tu pedido'       },
  { estado: 'EN_PROCESO',  label: 'En proceso',  desc: 'Tu pedido está siendo preparado en taller'   },
  { estado: 'ENVIADO',     label: 'Enviado',     desc: 'Tu pedido está en camino'                    },
  { estado: 'ENTREGADO',   label: 'Entregado',   desc: '¡Pedido entregado con éxito!'                },
]

function getPasoActual(estado: string): number {
  const idx = PASOS.findIndex(p => p.estado === estado)
  return idx === -1 ? 0 : idx
}

function EstadoEnvio() {
  const { isAuthenticated } = useAuthStore()
  const [orderId, setOrderId] = useState('')
  const [guestEmail, setGuestEmail] = useState('')
  const [pedido, setPedido] = useState<Pedido | null>(null)
  const [buscando, setBuscando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleBuscar = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!orderId.trim()) return
    setBuscando(true)
    setError(null)
    setPedido(null)
    try {
      const pedidos = await getMisPedidos()
      const encontrado = pedidos.find(p => p.numeroPedido === Number(orderId.trim()))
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

  const handleBuscarInvitado = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!orderId.trim() || !guestEmail.trim()) return
    setBuscando(true)
    setError(null)
    setPedido(null)
    try {
      const resultado = await getPedidoInvitado(Number(orderId.trim()), guestEmail.trim())
      setPedido(resultado as unknown as Pedido)
    } catch {
      setError('No encontramos ese pedido. Verifica el número y el correo ingresado.')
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
      <Navbar />
      <main className={styles.main}>
        {/* Contenedor de encabezado centrado */}
        <div className={styles.headerCentered}>
          <p className={styles.sectionTag}>Seguimiento</p>
          <h1 className={styles.sectionTitle}>Estado de tu Pedido</h1>
          <p className={styles.sectionSub}>
            Ingresa el número de tu pedido para ver su estado actual en tiempo real.
          </p>
        </div>

        {/* ─── Invitado: buscar por ID + correo ─── */}
        {!isAuthenticated ? (
          <>
            <form onSubmit={handleBuscarInvitado} className={styles.searchBox}>
              <input
                type="number"
                placeholder="Número de pedido (ej: 12)"
                value={orderId}
                onChange={e => setOrderId(e.target.value)}
                className={styles.input}
                min="1"
                required
              />
              <input
                type="email"
                placeholder="Correo electrónico usado al comprar"
                value={guestEmail}
                onChange={e => setGuestEmail(e.target.value)}
                className={styles.input}
                required
              />
              <button type="submit" className={styles.searchBtn} disabled={buscando}>
                {buscando ? 'Buscando...' : 'Rastrear pedido'}
              </button>
            </form>
            <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem', color: 'var(--text-muted, #71717a)' }}>
              ¿Tienes cuenta? <Link to="/login" style={{ color: 'var(--purple-light, #a78bfa)' }}>Inicia sesión</Link> para ver todos tus pedidos.
            </p>
            {error && (
              <div className={styles.errorBox}><p>{error}</p></div>
            )}
            {pedido && (
              <div className={styles.resultCard}>
                <div className={styles.resultHeader}>
                  <div>
                    <h2 className={styles.resultTitle}>Pedido #{pedido.numeroPedido ?? pedido.id}</h2>
                    <p className={styles.resultFecha}>{formatFecha(pedido.fechaPedido)}</p>
                  </div>
                  <div className={styles.resultTotal}>
                    <span className={styles.totalLabel}>Total</span>
                    <span className={styles.totalVal}>{formatPrecio(pedido.total)}</span>
                  </div>
                </div>
                {pedido.estado === 'CANCELADO' ? (
                  <div className={styles.cancelBox}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
                    </svg>
                    <div>
                      <p className={styles.cancelTitle}>Pedido cancelado</p>
                      <p className={styles.cancelDesc}>Este pedido fue cancelado. Si tienes dudas, contáctanos.</p>
                    </div>
                  </div>
                ) : (
                  <div className={styles.timeline}>
                    {PASOS.map((paso, idx) => {
                      const pasoIdx = getPasoActual(pedido.estado)
                      const activo = idx === pasoIdx
                      const completado = idx < pasoIdx
                      return (
                        <div key={paso.estado} className={styles.timelineItem}>
                          <div className={styles.timelineLeft}>
                            <div className={`${styles.dot} ${completado ? styles.dotDone : activo ? styles.dotActive : styles.dotPending}`}>
                              {completado ? (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                              ) : activo ? <div className={styles.dotPulse} /> : null}
                            </div>
                            {idx < PASOS.length - 1 && (
                              <div className={`${styles.line} ${completado ? styles.lineDone : styles.linePending}`} />
                            )}
                          </div>
                          <div className={styles.timelineContent}>
                            <p className={`${styles.pasoLabel} ${activo ? styles.pasoLabelActive : completado ? styles.pasoLabelDone : styles.pasoLabelPending}`}>{paso.label}</p>
                            {(activo || completado) && <p className={styles.pasoDesc}>{paso.desc}</p>}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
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
              </div>
            )}
          </>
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
                <div className={styles.resultHeader}>
                  <div>
                    <h2 className={styles.resultTitle}>Pedido #{pedido.numeroPedido ?? pedido.id}</h2>
                    <p className={styles.resultFecha}>{formatFecha(pedido.fechaPedido)}</p>
                  </div>
                  <div className={styles.resultTotal}>
                    <span className={styles.totalLabel}>Total</span>
                    <span className={styles.totalVal}>{formatPrecio(pedido.total)}</span>
                  </div>
                </div>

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
    </>
  )
}

export default EstadoEnvio