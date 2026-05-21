import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getTodosPedidos, updateEstadoPedido, type PedidoAdmin } from '../services/adminService'
import Navbar from '../components/Navbar'
import styles from '../styles/AdminPedidos.module.css'

const estadoLabel: Record<string, { label: string; color: string }> = {
  PENDIENTE:   { label: 'Pendiente',   color: 'yellow'  },
  CONFIRMADO:  { label: 'Confirmado',  color: 'blue'    },
  EN_PROCESO:  { label: 'En proceso',  color: 'purple'  },
  ENVIADO:     { label: 'Enviado',     color: 'blue'    },
  ENTREGADO:   { label: 'Entregado',   color: 'green'   },
  CANCELADO:   { label: 'Cancelado',   color: 'red'     },
}

const ESTADOS_ORDEN       = ['PENDIENTE', 'CONFIRMADO', 'EN_PROCESO', 'ENVIADO', 'ENTREGADO']
const ESTADOS_DISPONIBLES = ['PENDIENTE', 'CONFIRMADO', 'EN_PROCESO', 'ENVIADO', 'ENTREGADO', 'CANCELADO']
const estadoTimelineLabel: Record<string, string> = {
  PENDIENTE: 'Pendiente', CONFIRMADO: 'Confirmado', EN_PROCESO: 'En proceso',
  ENVIADO: 'Enviado', ENTREGADO: 'Entregado',
}

interface ClienteGroup {
  key: string
  nombre: string
  email: string
  esInvitado: boolean
  pedidos: PedidoAdmin[]
  totalGastado: number
  pendientes: number
  ultimaFecha: string
}

function AdminPedidos() {
  const [pedidos, setPedidos]               = useState<PedidoAdmin[]>([])
  const [loading, setLoading]               = useState(true)
  const [clienteExp, setClienteExp]         = useState<string | null>(null)
  const [pedidoExp, setPedidoExp]           = useState<number | null>(null)
  const [cambiando, setCambiando]           = useState<number | null>(null)

  useEffect(() => {
    getTodosPedidos()
      .then(data => setPedidos(data.sort((a, b) =>
        new Date(b.fechaPedido).getTime() - new Date(a.fechaPedido).getTime()
      )))
      .finally(() => setLoading(false))
  }, [])

  const clientes: ClienteGroup[] = useMemo(() => {
    const map = new Map<string, ClienteGroup>()
    for (const p of pedidos) {
      const key = p.clienteEmail || p.clienteNombre || `invitado-${p.id}`
      if (!map.has(key)) {
        map.set(key, {
          key,
          nombre: p.clienteNombre || 'Sin nombre',
          email:  p.clienteEmail  || '—',
          esInvitado: !!p.esInvitado,
          pedidos: [],
          totalGastado: 0,
          pendientes: 0,
          ultimaFecha: p.fechaPedido,
        })
      }
      const g = map.get(key)!
      g.pedidos.push(p)
      g.totalGastado += p.total
      if (p.estado === 'PENDIENTE') g.pendientes++
      if (new Date(p.fechaPedido) > new Date(g.ultimaFecha)) g.ultimaFecha = p.fechaPedido
    }
    return [...map.values()].sort(
      (a, b) => new Date(b.ultimaFecha).getTime() - new Date(a.ultimaFecha).getTime()
    )
  }, [pedidos])

  const handleCambiarEstado = async (id: number, nuevoEstado: string) => {
    setCambiando(id)
    try {
      const actualizado = await updateEstadoPedido(id, nuevoEstado)
      setPedidos(prev => prev.map(p => p.id === id ? { ...p, estado: actualizado.estado } : p))
    } catch {
      // noop
    } finally {
      setCambiando(null)
    }
  }

  const toggleCliente = (key: string) => {
    setClienteExp(prev => prev === key ? null : key)
    setPedidoExp(null)
  }

  const formatPrecio = (v: number) => `$${v.toLocaleString('es-CL')}`
  const formatFecha  = (f: string) =>
    new Date(f).toLocaleDateString('es-CL', { year: 'numeric', month: 'long', day: 'numeric' })

  if (loading) return <div className={styles.loading}>Cargando...</div>

  return (
    <>
      <Navbar />
      <div className={styles.page}>
        <div className={styles.header}>
          <h1 className={styles.title}>Gestión de pedidos</h1>
          <Link to="/admin" className={styles.backBtn}>← Volver al panel</Link>
        </div>

        {clientes.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
            </div>
            <h2>Sin pedidos</h2>
            <p>No hay pedidos registrados aún</p>
          </div>
        ) : (
          <div className={styles.pedidos}>
            {clientes.map(cliente => {
              const abierto = clienteExp === cliente.key
              return (
                <div key={cliente.key} className={styles.pedido}>

                  {/* ── Tarjeta de cliente ── */}
                  <div
                    className={styles.pedidoHeader}
                    onClick={() => toggleCliente(cliente.key)}
                  >
                    <div className={styles.clienteLeft}>
                      <div className={styles.clienteAvatar}>
                        {cliente.nombre.charAt(0).toUpperCase()}
                      </div>
                      <div className={styles.pedidoInfo}>
                        <span className={styles.pedidoId}>{cliente.nombre}</span>
                        <span className={styles.pedidoFecha}>{cliente.email}</span>
                      </div>
                    </div>
                    <div className={styles.pedidoMeta}>
                      {cliente.pendientes > 0 && (
                        <span className={`${styles.badge} ${styles.badge_yellow}`}>
                          {cliente.pendientes} pendiente{cliente.pendientes > 1 ? 's' : ''}
                        </span>
                      )}
                      {cliente.esInvitado && (
                        <span className={`${styles.badge} ${styles.badge_gray}`}>Invitado</span>
                      )}
                      <span className={styles.clienteCount}>
                        {cliente.pedidos.length} pedido{cliente.pedidos.length !== 1 ? 's' : ''}
                      </span>
                      <span className={styles.pedidoTotal}>{formatPrecio(cliente.totalGastado)}</span>
                      <span className={styles.chevron}>{abierto ? '▲' : '▼'}</span>
                    </div>
                  </div>

                  {/* ── Lista de pedidos del cliente ── */}
                  {abierto && (
                    <div className={styles.subPedidos}>
                      {cliente.pedidos.map(pedido => {
                        const estado    = estadoLabel[pedido.estado] ?? { label: pedido.estado, color: 'gray' }
                        const pedAbierto = pedidoExp === pedido.id
                        const idxActual  = ESTADOS_ORDEN.indexOf(pedido.estado)

                        return (
                          <div key={pedido.id} className={styles.subPedido}>
                            <div
                              className={styles.subPedidoHeader}
                              onClick={() => setPedidoExp(pedAbierto ? null : pedido.id)}
                            >
                              <div className={styles.pedidoInfo}>
                                <span className={styles.pedidoId}>Pedido #{pedido.numeroPedido ?? pedido.id}</span>
                                <span className={styles.pedidoFecha}>{formatFecha(pedido.fechaPedido)}</span>
                              </div>
                              <div className={styles.pedidoMeta}>
                                <span className={`${styles.badge} ${styles[`badge_${estado.color}`]}`}>
                                  {estado.label}
                                </span>
                                <span className={styles.pedidoTotal}>{formatPrecio(pedido.total)}</span>
                                <span className={styles.chevron}>{pedAbierto ? '▲' : '▼'}</span>
                              </div>
                            </div>

                            {pedAbierto && (
                              <>
                                <div className={styles.timeline}>
                                  {ESTADOS_ORDEN.map((est, idx) => {
                                    const done    = idxActual > idx && pedido.estado !== 'CANCELADO'
                                    const current = idxActual === idx && pedido.estado !== 'CANCELADO'
                                    return (
                                      <div key={est} className={`${styles.timelineStep} ${done ? styles.timelineStepDone : current ? styles.timelineStepCurrent : styles.timelineStepFuture}`}>
                                        <div className={`${styles.timelineDot} ${done ? styles.timelineDotDone : current ? styles.timelineDotCurrent : styles.timelineDotFuture}`}>
                                          {done ? '✓' : idx + 1}
                                        </div>
                                        <span className={`${styles.timelineLabel} ${done ? styles.timelineLabelDone : current ? styles.timelineLabelCurrent : styles.timelineLabelFuture}`}>
                                          {estadoTimelineLabel[est]}
                                        </span>
                                      </div>
                                    )
                                  })}
                                </div>

                                {pedido.estado === 'CANCELADO' && (
                                  <div className={styles.timelineCancelado}>✕ Pedido cancelado</div>
                                )}

                                <div className={styles.pedidoItems}>
                                  {pedido.items.map(item => (
                                    <div key={item.productoId} className={styles.pedidoItem}>
                                      <span className={styles.itemNombre}>{item.productoNombre}</span>
                                      <span className={styles.itemCantidad}>x{item.cantidad}</span>
                                      <span className={styles.itemPrecio}>{formatPrecio(item.precioUnitario)} c/u</span>
                                      <span className={styles.itemSubtotal}>{formatPrecio(item.subtotal)}</span>
                                    </div>
                                  ))}
                                  <div className={styles.pedidoFooter}>
                                    <span>Total del pedido</span>
                                    <span className={styles.totalFinal}>{formatPrecio(pedido.total)}</span>
                                  </div>
                                </div>

                                <div className={styles.adminEstadoRow}>
                                  <span className={styles.adminEstadoLabel}>Cambiar estado:</span>
                                  <select
                                    className={styles.adminEstadoSelect}
                                    value={pedido.estado}
                                    disabled={cambiando === pedido.id}
                                    onChange={e => handleCambiarEstado(pedido.id, e.target.value)}
                                  >
                                    {ESTADOS_DISPONIBLES.map(e => (
                                      <option key={e} value={e}>{estadoLabel[e]?.label ?? e}</option>
                                    ))}
                                  </select>
                                </div>
                              </>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}

export default AdminPedidos
