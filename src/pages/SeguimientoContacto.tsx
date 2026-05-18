import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { getSeguimiento, tipoLabel, estadoLabel, type SeguimientoContacto, type EstadoContacto } from '../services/contactoService'
import { useAuthStore } from '@/shared/store/authStore'
import styles from '../styles/SeguimientoContacto.module.css'

const estadoBadgeClass: Record<EstadoContacto, string> = {
  NUEVO:      styles.badgeNuevo,
  VISTO:      styles.badgeVisto,
  RESPONDIDO: styles.badgeRespondido,
}

const estadoIcono: Record<EstadoContacto, string> = {
  NUEVO:      '📬',
  VISTO:      '👁️',
  RESPONDIDO: '✉️',
}

const iconoClass: Record<EstadoContacto, string> = {
  NUEVO:      styles.iconoNuevo,
  VISTO:      styles.iconoVisto,
  RESPONDIDO: styles.iconoRespondido,
}

const estadoDescripcion: Record<EstadoContacto, string> = {
  NUEVO:      'Tu solicitud fue recibida y está en espera de revisión.',
  VISTO:      'Tu solicitud fue revisada por nuestro equipo. Te contactaremos pronto.',
  RESPONDIDO: 'Tu solicitud fue respondida. Revisa la respuesta más abajo.',
}

export default function SeguimientoContacto() {
  const navigate = useNavigate()
  const { usuario, isAuthenticated } = useAuthStore()
  const [ticket, setTicket] = useState('')
  const [email, setEmail] = useState(isAuthenticated && usuario ? usuario.email : '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [resultado, setResultado] = useState<SeguimientoContacto | null>(null)

  const handleBuscar = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!ticket.trim() || !email.trim()) return
    setLoading(true)
    setError('')
    setResultado(null)
    try {
      const data = await getSeguimiento(ticket.trim(), email.trim())
      setResultado(data)
    } catch {
      setError('No encontramos ninguna solicitud con esos datos. Verifica el número de ticket y el email.')
    } finally {
      setLoading(false)
    }
  }

  const handleNuevaBusqueda = () => {
    setResultado(null)
    setError('')
    setTicket('')
    setEmail('')
  }

  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.main}>
        <div className={styles.hero}>
          <span className={styles.tag}>Estado de solicitud</span>
          <h1>Ver seguimiento</h1>
          <p>
            Ingresa tu número de ticket y el email con el que enviaste la solicitud
            para consultar el estado actual.
          </p>
        </div>

        {resultado ? (
          <div className={styles.resultado}>
            <div className={styles.resultadoHeader}>
              <div className={`${styles.estadoIcono} ${iconoClass[resultado.estado]}`}>
                {estadoIcono[resultado.estado]}
              </div>
              <span className={styles.ticketLabel}>Número de ticket</span>
              <span className={styles.ticketNum}>{resultado.numeroTicket}</span>
              <span className={`${styles.estadoBadge} ${estadoBadgeClass[resultado.estado]}`}>
                {estadoLabel[resultado.estado]}
              </span>
              <p className={styles.estadoTexto}>{estadoDescripcion[resultado.estado]}</p>
            </div>

            <div className={styles.detalles}>
              <div className={styles.detalleItem}>
                <span className={styles.detalleLabel}>Nombre</span>
                <span className={styles.detalleVal}>{resultado.nombre}</span>
              </div>
              <div className={styles.detalleItem}>
                <span className={styles.detalleLabel}>Tipo de servicio</span>
                <span className={styles.detalleVal}>{tipoLabel[resultado.tipoServicio]}</span>
              </div>
              <div className={styles.detalleItem}>
                <span className={styles.detalleLabel}>Fecha de solicitud</span>
                <span className={styles.detalleVal}>
                  {new Date(resultado.fechaCreacion).toLocaleDateString('es-CL', {
                    day: 'numeric', month: 'long', year: 'numeric',
                    hour: '2-digit', minute: '2-digit'
                  })}
                </span>
              </div>
            </div>

            {resultado.respuesta && (
              <div className={styles.detalles}>
                <div className={styles.detalleItem}>
                  <span className={styles.detalleLabel}>Respuesta del equipo</span>
                  <div className={styles.respuestaBox}>{resultado.respuesta}</div>
                </div>
              </div>
            )}

            <div className={styles.acciones}>
              <button className={styles.btnNuevaBusqueda} onClick={handleNuevaBusqueda}>
                Nueva búsqueda
              </button>
              <button className={styles.btnVolver} onClick={() => navigate('/')}>
                Volver al inicio
              </button>
            </div>
          </div>
        ) : (
          <div className={styles.card}>
            <form onSubmit={handleBuscar}>
              <div className={styles.field}>
                <label className={styles.label}>Número de ticket</label>
                <input
                  className={styles.input}
                  type="text"
                  placeholder="Ej: TKT-0001"
                  value={ticket}
                  onChange={e => setTicket(e.target.value)}
                  required
                />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Email de la solicitud</label>
                <input
                  className={styles.input}
                  type="email"
                  placeholder="tu@email.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                />
              </div>

              {error && <div className={styles.error}>{error}</div>}

              <button
                className={styles.btnBuscar}
                type="submit"
                disabled={loading || !ticket.trim() || !email.trim()}
              >
                {loading ? 'Buscando...' : 'Consultar estado'}
              </button>
            </form>
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
