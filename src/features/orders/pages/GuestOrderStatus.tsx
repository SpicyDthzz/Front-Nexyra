import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getPedidoInvitado } from '@/features/orders/services/pedidoService'
import { formatFechaHora } from '@/shared/utils/formatFecha'
import { formatCLP } from '@/shared/utils/formatCLP'
import type { Pedido } from '@/types/order.types'
import styles from './GuestOrderStatus.module.css'

const ESTADO_LABELS: Record<string, string> = {
  PENDIENTE: 'Pendiente',
  EN_PROCESO: 'En proceso',
  ENVIADO: 'Enviado',
  ENTREGADO: 'Entregado',
  CANCELADO: 'Cancelado',
}

function GuestOrderStatus() {
  const [searchParams] = useSearchParams()
  const [idInput, setIdInput] = useState(searchParams.get('id') || '')
  const [correoInput, setCorreoInput] = useState(searchParams.get('correo') || '')
  const [pedido, setPedido] = useState<Pedido | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleBuscar = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!idInput || !correoInput) return
    setLoading(true)
    setError(null)
    try {
      const result = await getPedidoInvitado(Number(idInput), correoInput)
      setPedido(result)
    } catch {
      setError('No se encontró el pedido. Verifica el número y el correo.')
      setPedido(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.title}>Estado de tu Pedido</h1>
        <p className={styles.subtitle}>Ingresa el número de pedido y tu correo para ver el estado</p>

        <form className={styles.form} onSubmit={handleBuscar}>
          <input
            type="number"
            placeholder="Número de pedido"
            value={idInput}
            onChange={(e) => setIdInput(e.target.value)}
            required
          />
          <input
            type="email"
            placeholder="Tu correo electrónico"
            value={correoInput}
            onChange={(e) => setCorreoInput(e.target.value)}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Buscando...' : 'Buscar Pedido'}
          </button>
        </form>

        {error && <p className={styles.error}>{error}</p>}

        {pedido && (
          <div className={styles.resultado}>
            <div className={styles.header}>
              <div>
                <p className={styles.pedidoNum}>Pedido #{pedido.id}</p>
                <p className={styles.fecha}>{formatFechaHora(pedido.fechaPedido)}</p>
              </div>
              <span className={`${styles.badge} ${styles[pedido.estado.toLowerCase()]}`}>
                {ESTADO_LABELS[pedido.estado] || pedido.estado}
              </span>
            </div>

            <div className={styles.items}>
              {pedido.items.map((item, i) => (
                <div key={i} className={styles.item}>
                  <span>{item.productoNombre} × {item.cantidad}</span>
                  <span>{formatCLP(item.subtotal)}</span>
                </div>
              ))}
            </div>

            <div className={styles.total}>
              <strong>Total</strong>
              <strong>{formatCLP(pedido.total)}</strong>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default GuestOrderStatus
