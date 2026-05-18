import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { enviarMensaje, type ContactoRequest, type TipoServicio } from '../services/contactoService'
import { useAuthStore } from '@/shared/store/authStore'
import styles from '../styles/Contacto.module.css'

const TIPOS: { value: TipoServicio; label: string }[] = [
  { value: 'MANTENCION',   label: 'Mantención' },
  { value: 'CAMBIO_PIEZA', label: 'Cambio de pieza' },
  { value: 'FORMATEADO',   label: 'Formateado' },
  { value: 'DIAGNOSTICO',  label: 'Diagnóstico' },
  { value: 'OTRO',         label: 'Otro' },
]

export default function Contacto() {
  const navigate = useNavigate()
  const { usuario, isAuthenticated } = useAuthStore()

  const [form, setForm] = useState<ContactoRequest>({
    nombre: isAuthenticated && usuario ? usuario.nombre : '',
    email:  isAuthenticated && usuario ? usuario.email  : '',
    telefono: '',
    tipoServicio: 'MANTENCION',
    marcaModelo: '',
    descripcion: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [ticket, setTicket] = useState('')

  const set = (key: keyof ContactoRequest, value: string) =>
    setForm(prev => ({ ...prev, [key]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.nombre.trim() || !form.email.trim() || !form.descripcion.trim()) {
      setError('Por favor completa los campos obligatorios.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await enviarMensaje(form)
      setTicket(res.numeroTicket)
    } catch {
      setError('Error al enviar el mensaje. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.main}>
        <div className={styles.hero}>
          <span className={styles.tag}>Taller Técnico</span>
          <h1>Contáctanos</h1>
          <p>
            Cuéntanos qué necesitas para tu equipo. Te responderemos a la brevedad
            para coordinar el servicio.
          </p>
        </div>

        <div className={styles.card}>
          {ticket ? (
            <div className={styles.success}>
              <div className={styles.successIcon}>✓</div>
              <h2>¡Solicitud enviada!</h2>
              <p>
                Recibimos tu mensaje. Te llegará un email de confirmación con
                los detalles de tu solicitud.
              </p>
              <div className={styles.ticketBox}>
                <span className={styles.ticketLabel}>Tu número de ticket</span>
                <span className={styles.ticketNum}>{ticket}</span>
                <span className={styles.ticketHint}>Guárdalo para hacer seguimiento</span>
              </div>
              <button className={styles.btnVolver} onClick={() => navigate('/seguimiento')}>
                Ver estado de mi solicitud
              </button>
              <button className={styles.btnVolver} onClick={() => navigate('/')} style={{ background: 'transparent', borderColor: 'var(--border)', color: 'var(--gray)' }}>
                Volver al inicio
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className={styles.grid2}>
                <div className={styles.field}>
                  <label className={styles.label}>Nombre *</label>
                  <input
                    className={styles.input}
                    type="text"
                    placeholder="Tu nombre"
                    value={form.nombre}
                    onChange={e => set('nombre', e.target.value)}
                    required
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Email *</label>
                  <input
                    className={styles.input}
                    type="email"
                    placeholder="tu@email.com"
                    value={form.email}
                    onChange={e => set('email', e.target.value)}
                    required
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Teléfono</label>
                  <input
                    className={styles.input}
                    type="tel"
                    placeholder="+56 9 1234 5678"
                    value={form.telefono}
                    onChange={e => set('telefono', e.target.value)}
                  />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Tipo de servicio *</label>
                  <select
                    className={styles.select}
                    value={form.tipoServicio}
                    onChange={e => set('tipoServicio', e.target.value)}
                  >
                    {TIPOS.map(t => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label className={styles.label}>Marca y modelo del equipo</label>
                  <input
                    className={styles.input}
                    type="text"
                    placeholder="Ej: HP Pavilion 15, iMac 2021, Custom PC..."
                    value={form.marcaModelo}
                    onChange={e => set('marcaModelo', e.target.value)}
                  />
                </div>
                <div className={`${styles.field} ${styles.fieldFull}`}>
                  <label className={styles.label}>Descripción del problema o solicitud *</label>
                  <textarea
                    className={styles.textarea}
                    placeholder="Cuéntanos con detalle qué le pasa a tu equipo o qué necesitas realizar..."
                    value={form.descripcion}
                    onChange={e => set('descripcion', e.target.value)}
                    required
                  />
                </div>
              </div>

              {error && <div className={styles.error}>{error}</div>}

              <button className={styles.btnSubmit} type="submit" disabled={loading}>
                {loading ? 'Enviando...' : 'Enviar solicitud'}
              </button>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
