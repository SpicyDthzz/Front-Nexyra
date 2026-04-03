import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../lib/authStore'
import { getMisPedidos, type Pedido } from '../services/carritoService'
import {
  getPerfil, updatePerfil, cambiarPassword, eliminarCuenta,
  type PerfilUsuario,
} from '../services/perfilService'
import styles from '../styles/Perfil.module.css'

type Seccion = 'info' | 'direccion' | 'password' | 'pedidos' | 'eliminar'

const estadoLabel: Record<string, { label: string; color: string }> = {
  PENDIENTE:  { label: 'Pendiente',  color: 'yellow'  },
  CONFIRMADO: { label: 'Confirmado', color: 'blue'    },
  EN_PROCESO: { label: 'En proceso', color: 'purple'  },
  ENTREGADO:  { label: 'Entregado',  color: 'green'   },
  CANCELADO:  { label: 'Cancelado',  color: 'red'     },
}

function Perfil() {
  const navigate = useNavigate()
  // Mantenemos el token solo para pasarlo al setAuth al actualizar el perfil
  const { token, isAuthenticated, setAuth, logout } = useAuthStore()

  const [seccion, setSeccion] = useState<Seccion>('info')
  const [perfil, setPerfil] = useState<PerfilUsuario | null>(null)
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [pedidoExpandido, setPedidoExpandido] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [exito, setExito] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  // ─── Forms ───
  const [infoForm, setInfoForm] = useState({ nombre: '', telefono: '' })
  const [dirForm, setDirForm] = useState({ direccion: '' })
  const [passForm, setPassForm] = useState({ passwordActual: '', passwordNueva: '', confirmar: '' })
  const [confirmEliminar, setConfirmEliminar] = useState('')

  useEffect(() => {
    if (!isAuthenticated) { navigate('/login'); return }
    
    // Llamadas limpias sin token
    Promise.all([getPerfil(), getMisPedidos()])
      .then(([p, ped]) => {
        setPerfil(p)
        setPedidos(ped)
        setInfoForm({ nombre: p.nombre, telefono: p.telefono || '' })
        setDirForm({ direccion: p.direccion || '' })
      })
      .finally(() => setLoading(false))
  }, [isAuthenticated, navigate])

  const mostrarExito = (msg: string) => {
    setExito(msg)
    setError(null)
    setTimeout(() => setExito(null), 3000)
  }

  // ─── Actualizar info ───
  const handleInfo = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const updated = await updatePerfil({
        nombre: infoForm.nombre,
        telefono: infoForm.telefono,
        direccion: perfil?.direccion || '',
      })
      setPerfil(updated)
      if (token) {
        setAuth(token, { id: updated.id, nombre: updated.nombre, email: updated.email, roles: updated.roles })
      }
      mostrarExito('Perfil actualizado correctamente')
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message)
    }
  }

  // ─── Actualizar dirección ───
  const handleDireccion = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!perfil) return
    try {
      const updated = await updatePerfil({
        nombre: perfil.nombre,
        telefono: perfil.telefono || '',
        direccion: dirForm.direccion,
      })
      setPerfil(updated)
      mostrarExito('Dirección actualizada correctamente')
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message)
    }
  }

  // ─── Cambiar contraseña ───
  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (passForm.passwordNueva !== passForm.confirmar) {
      setError('Las contraseñas no coinciden')
      return
    }
    try {
      await cambiarPassword({
        passwordActual: passForm.passwordActual,
        passwordNueva: passForm.passwordNueva,
      })
      setPassForm({ passwordActual: '', passwordNueva: '', confirmar: '' })
      mostrarExito('Contraseña actualizada correctamente')
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message)
    }
  }

  // ─── Eliminar cuenta ───
  const handleEliminar = async () => {
    if (confirmEliminar !== 'ELIMINAR') return
    try {
      await eliminarCuenta()
      logout()
      navigate('/')
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message)
    }
  }

  const formatPrecio = (p: number) => `$${p.toLocaleString('es-CL')}`
  const formatFecha = (f: string) => new Date(f).toLocaleDateString('es-CL', { year: 'numeric', month: 'long', day: 'numeric' })

  if (loading) return <div className={styles.loading}>Cargando perfil...</div>

  return (
    <div className={styles.page}>
      {/* ─── Header ─── */}
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>
          Spicy<span className={styles.accent}>Techzz</span>
        </Link>
        <div className={styles.headerActions}>
          <Link to="/tienda" className={styles.headerLink}>Tienda</Link>
          <Link to="/carrito" className={styles.headerLink}>Carrito</Link>
        </div>
      </header>

      <div className={styles.container}>
        {/* ─── Sidebar ─── */}
        <aside className={styles.sidebar}>
          <div className={styles.avatar}>
            {perfil?.nombre.charAt(0).toUpperCase()}
          </div>
          <div className={styles.avatarInfo}>
            <p className={styles.avatarNombre}>{perfil?.nombre}</p>
            <p className={styles.avatarEmail}>{perfil?.email}</p>
          </div>

          <nav className={styles.nav}>
            {([
              { id: 'info',     label: 'Mi información'    },
              { id: 'direccion',label: 'Dirección'          },
              { id: 'password', label: 'Cambiar contraseña' },
              { id: 'pedidos',  label: 'Mis pedidos'        },
              { id: 'eliminar', label: 'Eliminar cuenta'    },
            ] as { id: Seccion; label: string }[]).map(item => (
              <button
                key={item.id}
                className={`${styles.navBtn} ${seccion === item.id ? styles.navBtnActive : ''} ${item.id === 'eliminar' ? styles.navBtnDanger : ''}`}
                onClick={() => { setSeccion(item.id); setError(null); setExito(null) }}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* ─── Contenido ─── */}
        <main className={styles.main}>
          {exito && <div className={styles.exito}>{exito}</div>}
          {error && <div className={styles.error}>{error}</div>}

          {/* ─── Info ─── */}
          {seccion === 'info' && (
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>Mi información</h2>
              <p className={styles.sectionDesc}>Actualiza tu nombre y número de teléfono.</p>
              <form onSubmit={handleInfo} className={styles.form}>
                <div className={styles.field}>
                  <label>Nombre completo</label>
                  <input value={infoForm.nombre} onChange={e => setInfoForm({ ...infoForm, nombre: e.target.value })} className={styles.input} required />
                </div>
                <div className={styles.field}>
                  <label>Teléfono</label>
                  <input value={infoForm.telefono} onChange={e => setInfoForm({ ...infoForm, telefono: e.target.value })} className={styles.input} placeholder="+56912345678" />
                </div>
                <div className={styles.field}>
                  <label>Email</label>
                  <input value={perfil?.email || ''} className={`${styles.input} ${styles.inputDisabled}`} disabled />
                  <span className={styles.hint}>El email no se puede modificar</span>
                </div>
                <div className={styles.field}>
                  <label>Miembro desde</label>
                  <input value={perfil?.fechaRegistro ? formatFecha(perfil.fechaRegistro) : ''} className={`${styles.input} ${styles.inputDisabled}`} disabled />
                </div>
                <button type="submit" className={styles.btnPrimary}>Guardar cambios</button>
              </form>
            </div>
          )}

          {/* ─── Dirección ─── */}
          {seccion === 'direccion' && (
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>Dirección</h2>
              <p className={styles.sectionDesc}>Tu dirección se usa para coordinar entregas a domicilio.</p>
              <form onSubmit={handleDireccion} className={styles.form}>
                <div className={styles.field}>
                  <label>Dirección completa</label>
                  <input
                    value={dirForm.direccion}
                    onChange={e => setDirForm({ direccion: e.target.value })}
                    className={styles.input}
                    placeholder="Ej: Av. Providencia 1234, Depto 5, Santiago"
                  />
                </div>
                <button type="submit" className={styles.btnPrimary}>Guardar dirección</button>
              </form>
            </div>
          )}

          {/* ─── Contraseña ─── */}
          {seccion === 'password' && (
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>Cambiar contraseña</h2>
              <p className={styles.sectionDesc}>Elige una contraseña segura de al menos 6 caracteres.</p>
              <form onSubmit={handlePassword} className={styles.form}>
                <div className={styles.field}>
                  <label>Contraseña actual</label>
                  <input type="password" value={passForm.passwordActual} onChange={e => setPassForm({ ...passForm, passwordActual: e.target.value })} className={styles.input} required />
                </div>
                <div className={styles.field}>
                  <label>Nueva contraseña</label>
                  <input type="password" value={passForm.passwordNueva} onChange={e => setPassForm({ ...passForm, passwordNueva: e.target.value })} className={styles.input} required />
                </div>
                <div className={styles.field}>
                  <label>Confirmar nueva contraseña</label>
                  <input type="password" value={passForm.confirmar} onChange={e => setPassForm({ ...passForm, confirmar: e.target.value })} className={styles.input} required />
                </div>
                <button type="submit" className={styles.btnPrimary}>Cambiar contraseña</button>
              </form>
            </div>
          )}

          {/* ─── Pedidos ─── */}
          {seccion === 'pedidos' && (
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>Mis pedidos</h2>
              <p className={styles.sectionDesc}>Historial completo de tus compras.</p>
              {pedidos.length === 0 ? (
                <div className={styles.empty}>
                  <p>No tienes pedidos aún</p>
                  <Link to="/tienda" className={styles.btnPrimary} style={{ display: 'inline-block', textDecoration: 'none', textAlign: 'center' }}>
                    Ir a la tienda
                  </Link>
                </div>
              ) : (
                <div className={styles.pedidosList}>
                  {pedidos.map(pedido => {
                    const estado = estadoLabel[pedido.estado] ?? { label: pedido.estado, color: 'gray' }
                    const abierto = pedidoExpandido === pedido.id
                    return (
                      <div key={pedido.id} className={styles.pedidoCard}>
                        <div className={styles.pedidoHeader} onClick={() => setPedidoExpandido(abierto ? null : pedido.id)}>
                          <div>
                            <span className={styles.pedidoId}>Pedido #{pedido.id}</span>
                            <span className={styles.pedidoFecha}>{formatFecha(pedido.fechaPedido)}</span>
                          </div>
                          <div className={styles.pedidoMeta}>
                            <span className={`${styles.badge} ${styles[`badge_${estado.color}`]}`}>{estado.label}</span>
                            <span className={styles.pedidoTotal}>{formatPrecio(pedido.total)}</span>
                            <span className={styles.chevron}>{abierto ? '▲' : '▼'}</span>
                          </div>
                        </div>
                        {abierto && (
                          <div className={styles.pedidoItems}>
                            {pedido.items.map(item => (
                              <div key={item.productoId} className={styles.pedidoItem}>
                                <span>{item.productoNombre}</span>
                                <span className={styles.grayText}>x{item.cantidad}</span>
                                <span className={styles.grayText}>{formatPrecio(item.precioUnitario)} c/u</span>
                                <span>{formatPrecio(item.subtotal)}</span>
                              </div>
                            ))}
                            <div className={styles.pedidoFooter}>
                              <span className={styles.grayText}>Total</span>
                              <span className={styles.pedidoTotalFinal}>{formatPrecio(pedido.total)}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* ─── Eliminar ─── */}
          {seccion === 'eliminar' && (
            <div className={styles.section}>
              <h2 className={`${styles.sectionTitle} ${styles.dangerTitle}`}>Eliminar cuenta</h2>
              <p className={styles.sectionDesc}>Esta acción es <strong>irreversible</strong>. Se eliminarán todos tus datos, carrito e historial.</p>
              <div className={styles.dangerBox}>
                <div className={styles.field}>
                  <label>Escribe <strong>ELIMINAR</strong> para confirmar</label>
                  <input
                    value={confirmEliminar}
                    onChange={e => setConfirmEliminar(e.target.value)}
                    className={styles.input}
                    placeholder="ELIMINAR"
                  />
                </div>
                <button
                  className={styles.btnDanger}
                  onClick={handleEliminar}
                  disabled={confirmEliminar !== 'ELIMINAR'}
                >
                  Eliminar mi cuenta permanentemente
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default Perfil