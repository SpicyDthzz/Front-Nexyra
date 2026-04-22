import { useState } from 'react'
import { updateEstadoPedido, type PedidoAdmin } from '../services/adminService'
import styles from '../styles/AdminPedidosPanel.module.css'

interface AdminPedidosPanelProps {
  pedidos: PedidoAdmin[]
  setPedidos: (pedidos: PedidoAdmin[]) => void
  loading: boolean
}

const ESTADOS = ['PENDIENTE', 'CONFIRMADO', 'EN_PROCESO', 'ENTREGADO', 'CANCELADO']

const estadoLabel: Record<string, string> = {
  PENDIENTE:  'Pendiente',
  CONFIRMADO: 'Confirmado',
  EN_PROCESO: 'En proceso',
  ENTREGADO:  'Entregado',
  CANCELADO:  'Cancelado',
}

const estadoBadgeClass: Record<string, string> = {
  PENDIENTE:  styles.badgePendiente,
  CONFIRMADO: styles.badgeConfirmado,
  EN_PROCESO: styles.badgeEnProceso,
  ENTREGADO:  styles.badgeEntregado,
  CANCELADO:  styles.badgeCancelado,
}

const ITEMS_POR_PAGINA = 10

export default function AdminPedidosPanel({ pedidos, setPedidos, loading }: AdminPedidosPanelProps) {
  const [page, setPage] = useState(1)
  const [expandido, setExpandido] = useState<number | null>(null)

  const totalPages = Math.ceil(pedidos.length / ITEMS_POR_PAGINA) || 1
  const paginados = pedidos.slice((page - 1) * ITEMS_POR_PAGINA, page * ITEMS_POR_PAGINA)

  const handleEstado = async (id: number, estado: string) => {
    const updated = await updateEstadoPedido(id, estado)
    setPedidos(pedidos.map(p => p.id === updated.id ? { ...p, estado: updated.estado } : p))
  }

  const toggleExpandido = (id: number) => {
    setExpandido(prev => prev === id ? null : id)
  }

  if (loading) return <div className={styles.loading}>Cargando pedidos...</div>
  if (!pedidos.length) return <div className={styles.empty}>No hay pedidos registrados aún.</div>

  return (
    <div className={styles.wrapper}>
      <div className={styles.list}>
        {paginados.map(pedido => (
          <div key={pedido.id} className={styles.card}>

            {/* ─── Header clickable ─── */}
            <div className={styles.cardHeader} onClick={() => toggleExpandido(pedido.id)}>
              <div className={styles.cardLeft}>
                <span className={styles.cardId}>Pedido #{pedido.id}</span>
                <span className={styles.cardCliente}>
                  {pedido.usuarioNombre} · {pedido.usuarioEmail}
                </span>
                <span className={styles.cardFecha}>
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
                <span className={`${styles.chevron} ${expandido === pedido.id ? styles.chevronOpen : ''}`}>
                  ▼
                </span>
              </div>
            </div>

            {/* ─── Body expandido ─── */}
            {expandido === pedido.id && (
              <div className={styles.cardBody}>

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
                        disabled={pedido.estado === est}
                      >
                        {estadoLabel[est]}
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            )}
          </div>
        ))}
      </div>

      {pedidos.length > ITEMS_POR_PAGINA && (
        <div className={styles.pagination}>
          <button className={styles.pageBtn} disabled={page === 1} onClick={() => setPage(p => p - 1)}>
            ← Anterior
          </button>
          <span className={styles.pageInfo}>Página {page} de {totalPages}</span>
          <button className={styles.pageBtn} disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>
            Siguiente →
          </button>
        </div>
      )}
    </div>
  )
}