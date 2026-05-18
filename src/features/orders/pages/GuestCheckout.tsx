import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { confirmarPedido } from '@/features/orders/services/pedidoService'
import { getGuestCarrito } from '@/features/cart/services/carritoService'
import { formatCLP } from '@/shared/utils/formatCLP'
import type { GuestPedidoData } from '@/types/order.types'
import styles from './GuestCheckout.module.css'

function GuestCheckout() {
  const navigate = useNavigate()
  const carrito = getGuestCarrito()

  const [form, setForm] = useState<GuestPedidoData>({
    nombre: '',
    apellido: '',
    rut: '',
    correo: '',
    telefono: '',
    direccion: '',
    numeroCalle: '',
    deptoOficina: '',
    infoAdicional: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (carrito.items.length === 0) {
      setError('Tu carrito está vacío')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const pedido = await confirmarPedido(
        form,
        carrito.items.map((i) => ({ productoId: i.productoId, cantidad: i.cantidad }))
      )
      navigate(`/estado-pedido-invitado?id=${pedido.id}&correo=${encodeURIComponent(form.correo)}`)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al procesar el pedido')
    } finally {
      setLoading(false)
    }
  }

  if (carrito.items.length === 0) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <h2>Tu carrito está vacío</h2>
          <button onClick={() => navigate('/tienda')}>Ir a la Tienda</button>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.layout}>
        <form className={styles.form} onSubmit={handleSubmit}>
          <h1 className={styles.title}>Datos de entrega</h1>

          <div className={styles.row}>
            <div className={styles.field}>
              <label>Nombre</label>
              <input name="nombre" value={form.nombre} onChange={handleChange} required />
            </div>
            <div className={styles.field}>
              <label>Apellido</label>
              <input name="apellido" value={form.apellido} onChange={handleChange} required />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label>RUT</label>
              <input name="rut" value={form.rut} onChange={handleChange} placeholder="12.345.678-9" required />
            </div>
            <div className={styles.field}>
              <label>Teléfono</label>
              <input name="telefono" value={form.telefono} onChange={handleChange} required />
            </div>
          </div>

          <div className={styles.field}>
            <label>Correo electrónico</label>
            <input type="email" name="correo" value={form.correo} onChange={handleChange} required />
            <small>Guárdalo para hacer seguimiento de tu pedido</small>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label>Dirección</label>
              <input name="direccion" value={form.direccion} onChange={handleChange} required />
            </div>
            <div className={styles.field}>
              <label>Número</label>
              <input name="numeroCalle" value={form.numeroCalle} onChange={handleChange} required />
            </div>
          </div>

          <div className={styles.field}>
            <label>Depto / Oficina (opcional)</label>
            <input name="deptoOficina" value={form.deptoOficina} onChange={handleChange} />
          </div>

          <div className={styles.field}>
            <label>Información adicional (opcional)</label>
            <textarea name="infoAdicional" value={form.infoAdicional} onChange={handleChange} rows={3} />
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? 'Procesando...' : `Confirmar Pedido — ${formatCLP(carrito.total)}`}
          </button>
        </form>

        <aside className={styles.resumen}>
          <h2>Resumen del pedido</h2>
          {carrito.items.map((item) => (
            <div key={item.id} className={styles.resumenItem}>
              <span>{item.productoNombre} × {item.cantidad}</span>
              <span>{formatCLP(item.subtotal)}</span>
            </div>
          ))}
          <div className={styles.resumenTotal}>
            <strong>Total</strong>
            <strong>{formatCLP(carrito.total)}</strong>
          </div>
        </aside>
      </div>
    </div>
  )
}

export default GuestCheckout
