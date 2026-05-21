import { useMemo, useState } from 'react'
import { updateEstadoPedido, type PedidoAdmin } from '../services/adminService'
import styles from '../styles/AdminPedidosPanel.module.css'

interface AdminPedidosPanelProps {
  pedidos: PedidoAdmin[]
  setPedidos: (pedidos: PedidoAdmin[]) => void
  loading: boolean
}

const ESTADOS = ['PENDIENTE', 'CONFIRMADO', 'EN_PROCESO', 'ENVIADO', 'ENTREGADO', 'CANCELADO']
const ESTADOS_TIMELINE = ['PENDIENTE', 'CONFIRMADO', 'EN_PROCESO', 'ENVIADO', 'ENTREGADO']

const estadoLabel: Record<string, string> = {
  PENDIENTE:  'Pendiente',
  CONFIRMADO: 'Confirmado',
  EN_PROCESO: 'En proceso',
  ENVIADO:    'Enviado',
  ENTREGADO:  'Entregado',
  CANCELADO:  'Cancelado',
}

const estadoBadgeClass: Record<string, string> = {
  PENDIENTE:  styles.badgePendiente,
  CONFIRMADO: styles.badgeConfirmado,
  EN_PROCESO: styles.badgeEnProceso,
  ENVIADO:    styles.badgeEnviado,
  ENTREGADO:  styles.badgeEntregado,
  CANCELADO:  styles.badgeCancelado,
}

const GRUPOS_POR_PAGINA = 10

export default function AdminPedidosPanel({ pedidos, setPedidos, loading }: AdminPedidosPanelProps) {
  const [clienteExpandido, setClienteExpandido] = useState<string | null>(null)
  const [pedidoExpandido, setPedidoExpandido] = useState<number | null>(null)
  const [estadoCargando, setEstadoCargando] = useState<number | null>(null)
  const [estadoError, setEstadoError] = useState<{ id: number; msg: string } | null>(null)
  const [page, setPage] = useState(1)

  // Agrupar pedidos por cliente
  const grupos = useMemo(() => {
    const map = new Map<string, {
      key: string
      nombre: string
      email: string
      esInvitado: boolean
      pedidos: PedidoAdmin[]
    }>()

    pedidos.forEach(p => {
      const key = p.clienteEmail || p.clienteNombre || 'sin-datos'
      if (!map.has(key)) {
        map.set(key, {
          key,
          nombre: p.clienteNombre ?? '—',
          email: p.clienteEmail ?? '',
          esInvitado: p.esInvitado ?? false,
          pedidos: [],
        })
      }
      map.get(key)!.pedidos.push(p)
    })

    // Ordenar: primero los que tienen pedidos más recientes
    return Array.from(map.values()).sort((a, b) => {
      const aLast = a.pedidos[0]?.fechaPedido ?? ''
      const bLast = b.pedidos[0]?.fechaPedido ?? ''
      return bLast.localeCompare(aLast)
    })
  }, [pedidos])

  const totalPages = Math.ceil(grupos.length / GRUPOS_POR_PAGINA) || 1
  const gruposPaginados = grupos.slice((page - 1) * GRUPOS_POR_PAGINA, page * GRUPOS_POR_PAGINA)

  const handleEstado = async (id: number, estado: string) => {
    setEstadoCargando(id)
    setEstadoError(null)
    try {
      const updated = await updateEstadoPedido(id, estado)
      setPedidos(pedidos.map(p => p.id === updated.id ? { ...p, estado: updated.estado } : p))
    } catch (err: unknown) {
      const msg = (err as Error).message || 'Error al cambiar el estado'
      setEstadoError({ id, msg })
    } finally {
      setEstadoCargando(null)
    }
  }

  const toggleCliente = (key: string) => {
    setClienteExpandido(prev => prev === key ? null : key)
    setPedidoExpandido(null)
  }

  const togglePedido = (id: number) => {
    setPedidoExpandido(prev => prev === id ? null : id)
  }

  const exportarCSV = () => {
    const headers = ['Pedido', 'Cliente', 'Email', 'Fecha', 'Estado', 'Total', 'Productos']
    const rows = pedidos.map(p => [
      p.numeroPedido ?? p.id,
      p.clienteNombre ?? '—',
      p.clienteEmail ?? '—',
      new Date(p.fechaPedido).toLocaleDateString('es-CL'),
      estadoLabel[p.estado] ?? p.estado,
      p.total,
      p.items.map(i => `${i.productoNombre} x${i.cantidad}`).join(' | '),
    ])
    const csv = [headers, ...rows]
      .map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pedidos_${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (loading) return <div className={styles.loading}>Cargando pedidos...</div>
  if (!pedidos.length) return <div className={styles.empty}>No hay pedidos registrados aún.</div>

  return (
    <div className={styles.wrapper}>
      <div className={styles.csvRow}>
        <span style={{ fontSize: '0.82rem', color: 'var(--gray)' }}>
          {pedidos.length} pedido{pedidos.length !== 1 ? 's' : ''} en total
        </span>
        <button className={styles.csvBtn} onClick={exportarCSV}>
          ↓ Exportar CSV
        </button>
      </div>
      <div className={styles.clienteList}>
        {gruposPaginados.map(grupo => {
          const totalGastado = grupo.pedidos.reduce((acc, p) => acc + p.total, 0)
          const isOpen = clienteExpandido === grupo.key
          const inicial = grupo.nombre.charAt(0).toUpperCase()

          return (
            <div key={grupo.key} className={`${styles.clienteCard} ${isOpen ? styles.clienteCardOpen : ''}`}>

              {/* ─── Fila del cliente ─── */}
              <div className={styles.clienteHeader} onClick={() => toggleCliente(grupo.key)}>
                <div className={styles.clienteAvatar}>{inicial}</div>

                <div className={styles.clienteInfo}>
                  <span className={styles.clienteNombre}>
                    {grupo.nombre}
                    {grupo.esInvitado && <span className={styles.clienteInvitadoBadge}>Invitado</span>}
                  </span>
                  {grupo.email && <span className={styles.clienteEmail}>{grupo.email}</span>}
                </div>

                <div className={styles.clienteMeta}>
                  <span className={styles.clienteOrderCount}>
                    {grupo.pedidos.length} pedido{grupo.pedidos.length !== 1 ? 's' : ''}
                  </span>
                  <span className={styles.clienteTotalGastado}>
                    ${totalGastado.toLocaleString('es-CL')}
                  </span>
                  <span className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`}>▼</span>
                </div>
              </div>

              {/* ─── Lista de pedidos del cliente ─── */}
              {isOpen && (
                <div className={styles.clientePedidos}>
                  {grupo.pedidos.map(pedido => {
                    const expandido = pedidoExpandido === pedido.id
                    return (
                      <div key={pedido.id} className={styles.pedidoSubCard}>

                        {/* Header del pedido */}
                        <div className={styles.pedidoSubHeader} onClick={() => togglePedido(pedido.id)}>
                          <div className={styles.pedidoSubLeft}>
                            <span className={styles.pedidoSubId}>
                              Pedido #{pedido.numeroPedido ?? pedido.id}
                            </span>
                            <span className={styles.pedidoSubFecha}>
                              {new Date(pedido.fechaPedido).toLocaleDateString('es-CL', {
                                year: 'numeric', month: 'long', day: 'numeric'
                              })}
                            </span>
                          </div>
                          <div className={styles.cardRight}>
                            <span className={`${styles.badge} ${estadoBadgeClass[pedido.estado] || styles.badgePendiente}`}>
                              {estadoLabel[pedido.estado] || pedido.estado}
                            </span>
                            <span className={styles.cardTotal}>
                              ${pedido.total.toLocaleString('es-CL')}
                            </span>
                            <span className={`${styles.chevron} ${expandido ? styles.chevronOpen : ''}`}>▼</span>
                          </div>
                        </div>

                        {/* Body expandido del pedido */}
                        {expandido && (
                          <div className={styles.cardBody}>

                            {/* Timeline */}
                            {pedido.estado !== 'CANCELADO' ? (
                              <div className={styles.timeline}>
                                {ESTADOS_TIMELINE.map((est, idx) => {
                                  const idxActual = ESTADOS_TIMELINE.indexOf(pedido.estado)
                                  const done = idxActual > idx
                                  const current = idxActual === idx
                                  const stepCls = done ? styles.timelineStepDone : current ? styles.timelineStepCurrent : styles.timelineStepFuture
                                  const dotCls = done ? styles.timelineDotDone : current ? styles.timelineDotCurrent : styles.timelineDotFuture
                                  const lblCls = done ? styles.timelineLabelDone : current ? styles.timelineLabelCurrent : styles.timelineLabelFuture
                                  return (
                                    <div key={est} className={`${styles.timelineStep} ${stepCls}`}>
                                      <div className={`${styles.timelineDot} ${dotCls}`}>
                                        {done ? '✓' : idx + 1}
                                      </div>
                                      <span className={`${styles.timelineLabel} ${lblCls}`}>
                                        {estadoLabel[est]}
                                      </span>
                                    </div>
                                  )
                                })}
                              </div>
                            ) : (
                              <div className={styles.timelineCancelado}>✕ Pedido cancelado</div>
                            )}

                            {/* Ítems */}
                            <div>
                              <p className={styles.itemsTitle}>Productos del pedido</p>
                              <div className={styles.items}>
                                {pedido.items.map(item => (
                                  <div key={item.productoId} className={styles.item}>
                                    <span className={styles.itemNombre}>{item.productoNombre}</span>
                                    <span className={styles.itemCant}>x{item.cantidad}</span>
                                    <span className={styles.itemPrecio}>${item.precioUnitario.toLocaleString('es-CL')} c/u</span>
                                    <span className={styles.itemSubtotal}>${item.subtotal.toLocaleString('es-CL')}</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Cambiar estado */}
                            <div className={styles.estadoSection}>
                              <span className={styles.estadoLabel}>Cambiar estado</span>
                              <div className={styles.estadoBtns}>
                                {ESTADOS.map(est => (
                                  <button
                                    key={est}
                                    className={`${styles.estadoBtn} ${pedido.estado === est ? styles.estadoBtnActive : ''}`}
                                    onClick={() => handleEstado(pedido.id, est)}
                                    disabled={pedido.estado === est || estadoCargando === pedido.id}
                                  >
                                    {estadoCargando === pedido.id && pedido.estado !== est
                                      ? '...'
                                      : estadoLabel[est]}
                                  </button>
                                ))}
                              </div>
                              {estadoError?.id === pedido.id && (
                                <span style={{ fontSize: '0.78rem', color: '#f87171', marginTop: '0.4rem' }}>
                                  {estadoError.msg}
                                </span>
                              )}
                            </div>

                          </div>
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

      {totalPages > 1 && (
        <div className={styles.pagination}>
          <button className={styles.pageBtn} onClick={() => setPage(p => p - 1)} disabled={page === 1}>
            ← Anterior
          </button>
          <span style={{ fontSize: '0.85rem', color: 'var(--gray)' }}>
            Página {page} de {totalPages}
          </span>
          <button className={styles.pageBtn} onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>
            Siguiente →
          </button>
        </div>
      )}
    </div>
  )
}
