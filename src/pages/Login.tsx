import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'
import { useAuthStore } from '@/shared/store/authStore'
import { login, loginWithGoogle } from '@/features/auth/services/authService'
import styles from '../styles/Login.module.css'

function Login() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((state) => state.setAuth)

  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    setError(null)
  }

  const handleGoogleSuccess = async (credential: string) => {
    setLoading(true)
    setError(null)
    try {
      const data = await loginWithGoogle(credential)
      setAuth(data.token, { id: data.id, nombre: data.nombre, email: data.email, roles: data.roles })
      if (data.roles.includes('ROLE_ADMIN')) navigate('/admin')
      else navigate('/')
    } catch {
      setError('Error al iniciar sesión con Google')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const data = await login(form)
      setAuth(data.token, {
        id: data.id,
        nombre: data.nombre,
        email: data.email,
        roles: data.roles,
      })
      // redirige según rol
      if (data.roles.includes('ROLE_ADMIN')) {
        navigate('/admin')
      } else {
        navigate('/')
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message)
      } else {
        setError('Error al iniciar sesión')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        {/* Logo */}
        <Link to="/" className={styles.logo}>
          Spicy<span className={styles.accent}>Techzz</span>
        </Link>

        <h1 className={styles.title}>Bienvenido de vuelta</h1>
        <p className={styles.subtitle}>Ingresa a tu cuenta para continuar</p>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor="email" className={styles.label}>Correo electrónico</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="tu@email.com"
              className={styles.input}
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="password" className={styles.label}>Contraseña</label>
            <input
              id="password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
              className={styles.input}
              required
            />
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button
            type="submit"
            className={styles.btn}
            disabled={loading}
          >
            {loading ? 'Ingresando...' : 'Iniciar sesión'}
          </button>
        </form>

        <div style={{ textAlign: 'right', marginBottom: '1rem' }}>
          <Link to="/recuperar-password" style={{ fontSize: '0.8rem', color: 'var(--purple-light)' }}>
            ¿Olvidaste tu contraseña?
          </Link>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', margin: '0.5rem 0 1.25rem' }}>
          <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
          <span style={{ fontSize: '0.78rem', color: 'var(--gray)' }}>o continúa con</span>
          <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <GoogleLogin
            onSuccess={(res) => res.credential && handleGoogleSuccess(res.credential)}
            onError={() => setError('Error al iniciar sesión con Google')}
            theme="filled_black"
            shape="rectangular"
            width="340"
          />
        </div>

        <p className={styles.footer}>
          ¿No tienes cuenta?{' '}
          <Link to="/register" className={styles.link}>
            Regístrate aquí
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Login
