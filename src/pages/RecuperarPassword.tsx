import { useState } from 'react'
import { Link } from 'react-router-dom'
import { recuperarPassword } from '../services/authService'
import styles from '../styles/Login.module.css' 

function RecuperarPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [mensaje, setMensaje] = useState<{ texto: string; tipo: 'success' | 'error' } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMensaje(null)

    try {
      const res = await recuperarPassword(email)
      setMensaje({ texto: res.message, tipo: 'success' })
      setEmail('')
    } catch (err: any) {
      setMensaje({ texto: err.message, tipo: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      {/* Fondo con grid sutil para el "toque" moderno */}
      <div className={styles.heroGrid} /> 
      
      <div className={styles.authCard}>
        <div className={styles.headerArea}>
          <Link to="/" className={styles.logo}>
            Spicy<span className={styles.accent}>Techzz</span>
          </Link>
          <h1 className={styles.title}>Recuperar cuenta</h1>
          <p className={styles.subtitle}>Ingresa tu correo y te enviaremos una nueva contraseña temporal.</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>Correo electrónico</label>
            <input 
              type="email" 
              required 
              placeholder="tu@email.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={styles.input}
            />
          </div>

          {mensaje && (
            <div className={mensaje.tipo === 'success' ? styles.successAlert : styles.errorAlert}>
              {mensaje.texto}
            </div>
          )}

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? 'Procesando...' : 'Enviar nueva clave'}
          </button>
        </form>

        <div className={styles.footerLinks}>
          <Link to="/login" className={styles.backLink}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
            Volver al ingreso
          </Link>
        </div>
      </div>
    </div>
  )
}

export default RecuperarPassword