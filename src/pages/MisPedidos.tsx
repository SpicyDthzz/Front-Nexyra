import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../lib/authStore'
import { getMisPedidos, type Pedido } from '../services/carritoService'
import styles from '../styles/MisPedidos.module.css'

const estadoLabel: Record<string, { label: string; color: string }> = {
  PENDIENTE:   { label: 'Pendiente',   color: 'yellow'  },
  CONFIRMADO:  { label: 'Confirmado',  color: 'blue'    },
  EN_PROCESO:  { label: 'En proceso',  color: 'purple'  },
  ENTREGADO:   { label: 'Entregado',   color: 'green'   },
  CANCELADO:   { label: 'Cancelado',   color: 'red'     },
}

function MisPedidos() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore() // Quitamos 'token'

  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [loading, setLoading] = useState(true)
  const [expandido, setExpandido] = useState<number | null>(null)

  useEffect(() => {
    if (!isAuthenticated) { navigate('/login'); return }
    
    // Llamada sin pasar el token
    getMisPedidos()
      .then(setPedidos)
      .finally(() => setLoading(false))
  }, [])

  const formatPrecio = (precio: number) =>
    `$${precio.toLocaleString('es-CL')}`

  const formatFecha = (fecha: string) =>
    new Date(fecha).toLocaleDateString('es-CL', {
      year: 'numeric', month: 'long', day: 'numeric',
    })

  if (loading) return <div className={styles.loading}>Cargando pedidos...</div>

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Link to="/" className={styles.logo}>
            Spicy<span className={styles.accent}>Techzz</span>
          </Link>
          <h1 className={styles.title}>Mis pedidos</h1>
        </div>
        <Link to="/carrito" className={styles.backBtn}>← Volver al carrito</Link>
      </div>

      {pedidos.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
            </svg>
          </div>
          <h2>Sin pedidos aún</h2>
          <p>Cuando confirmes una compra aparecerá aquí</p>
          <Link to="/" className={styles.shopBtn}>Ir a la tienda</Link>
        </div>
      ) : (
        <div className={styles.pedidos}>
          {pedidos.map((pedido) => {
            const estado = estadoLabel[pedido.estado] ?? { label: pedido.estado, color: 'gray' }
            const abierto = expandido === pedido.id

            return (
              <div key={pedido.id} className={styles.pedido}>
                {/* ─── Cabecera del pedido ─── */}
                <div
                  className={styles.pedidoHeader}
                  onClick={() => setExpandido(abierto ? null : pedido.id)}
                >
                  <div className={styles.pedidoInfo}>
                    <span className={styles.pedidoId}>Pedido #{pedido.id}</span>
                    <span className={styles.pedidoFecha}>{formatFecha(pedido.fechaPedido)}</span>
                  </div>
                  <div className={styles.pedidoMeta}>
                    <span className={`${styles.badge} ${styles[`badge_${estado.color}`]}`}>
                      {estado.label}
                    </span>
                    <span className={styles.pedidoTotal}>
                      {formatPrecio(pedido.total)}
                    </span>
                    <span className={styles.chevron}>{abierto ? '▲' : '▼'}</span>
                  </div>
                </div>

                {/* ─── Items del pedido ─── */}
                {abierto && (
                  <div className={styles.pedidoItems}>
                    {pedido.items.map((item) => (
                      <div key={item.productoId} className={styles.pedidoItem}>
                        <span className={styles.itemNombre}>{item.productoNombre}</span>
                        <span className={styles.itemCantidad}>x{item.cantidad}</span>
                        <span className={styles.itemPrecio}>
                          {formatPrecio(item.precioUnitario)} c/u
                        </span>
                        <span className={styles.itemSubtotal}>
                          {formatPrecio(item.subtotal)}
                        </span>
                      </div>
                    ))}
                    <div className={styles.pedidoFooter}>
                      <span>Total del pedido</span>
                      <span className={styles.totalFinal}>{formatPrecio(pedido.total)}</span>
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
}

export default MisPedidos