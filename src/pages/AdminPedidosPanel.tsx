import { useState } from 'react'
import { updateEstadoPedido, type PedidoAdmin } from '../services/adminService'
import styles from '../styles/AdminDashboard.module.css'

interface AdminPedidosPanelProps {
  pedidos: PedidoAdmin[]
  setPedidos: (pedidos: PedidoAdmin[]) => void
  loading: boolean
}

const ESTADOS = ['PENDIENTE', 'CONFIRMADO', 'EN_PROCESO', 'ENTREGADO', 'CANCELADO']

const estadoColor: Record<string, string> = {
  PENDIENTE: styles.badgeWarn,
  CONFIRMADO: styles.badgeBlue,
  EN_PROCESO: styles.badgeAdmin,
  ENTREGADO: styles.badgeActive,
  CANCELADO: styles.badgeInactive,
}

const estadoLabel: Record<string, string> = {
  PENDIENTE: 'Pendiente',
  CONFIRMADO: 'Confirmado',
  EN_PROCESO: 'En proceso',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado',
}

export default function AdminPedidosPanel({ pedidos, setPedidos, loading }: AdminPedidosPanelProps) {
  const [pagePedidos, setPagePedidos] = useState(1)
  const [pedidoExpandido, setPedidoExpandido] = useState<number | null>(null)

  const ITEMS_POR_PAGINA = 10
  const pedidosPaginados = pedidos.slice(
    (pagePedidos - 1) * ITEMS_POR_PAGINA,
    pagePedidos * ITEMS_POR_PAGINA
  )
  const totalPages = Math.ceil(pedidos.length / ITEMS_POR_PAGINA)

  const handleActualizarEstado = async (pedidoId: number, nuevoEstado: string) => {
    await updateEstadoPedido(pedidoId, nuevoEstado)
    setPedidos(pedidos.map(p => p.id === pedidoId ? { ...p, estado: nuevoEstado } : p))
  }

  if (loading) return <div className={styles.loading}>Cargando pedidos...</div>

  return (
    <div className={styles.section}>
      <h2>📋 Pedidos ({pedidos.length})</h2>

      <table className={styles.table}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Cliente</th>
            <th>Total</th>
            <th>Estado</th>
            <th>Fecha</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {pedidosPaginados.map(p => (
            <tr key={p.id}>
              <td>#{p.id}</td>
              <td>{p.usuarioNombre}</td>
              <td>${p.total.toLocaleString('es-CL')}</td>
              <td>
                <select
                  className={`${styles.badge} ${estadoColor[p.estado]}`}
                  value={p.estado}
                  onChange={e => handleActualizarEstado(p.id, e.target.value)}
                >
                  {ESTADOS.map(est => (
                    <option key={est} value={est}>{estadoLabel[est]}</option>
                  ))}
                </select>
              </td>
              <td>{new Date(p.fechaPedido).toLocaleDateString('es-CL')}</td>
              <td>
                <button
                  className={styles.btnInfo}
                  onClick={() => setPedidoExpandido(pedidoExpandido === p.id ? null : p.id)}
                >
                  {pedidoExpandido === p.id ? 'Ocultar' : 'Ver'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Detalles del Pedido */}
      {pedidoExpandido && (() => {
        const pedido = pedidos.find(p => p.id === pedidoExpandido)
        return pedido ? (
          <div className={styles.expandedSection}>
            <h3>Detalles del Pedido #{pedidoExpandido}</h3>
            <table className={styles.tableSmall}>
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Cantidad</th>
                  <th>Precio</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {pedido.items.map((item, i) => (
                  <tr key={i}>
                    <td>{item.productoNombre}</td>
                    <td>{item.cantidad}</td>
                    <td>${item.precioUnitario.toLocaleString('es-CL')}</td>
                    <td>${(item.cantidad * item.precioUnitario).toLocaleString('es-CL')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null
      })()}

      <div className={styles.pagination}>
        {Array.from({ length: totalPages }).map((_, i) => (
          <button
            key={i + 1}
            className={pagePedidos === i + 1 ? styles.active : ''}
            onClick={() => setPagePedidos(i + 1)}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  )
}
