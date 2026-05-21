import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/shared/store/authStore'
import { getMisPedidos, type Pedido } from '../services/carritoService'
import {
  getPerfil, updatePerfil, cambiarPassword, eliminarCuenta,
  type PerfilUsuario,
} from '../services/perfilService'
import {
  getDirecciones, crearDireccion, actualizarDireccion, eliminarDireccion, setPrincipal,
  type Direccion, type DireccionRequest,
} from '../services/direccionService'
import { solicitarDevolucion, getMisDevoluciones, type Devolucion } from '../services/adminService'
import styles from '../styles/Perfil.module.css'

type Seccion = 'info' | 'direccion' | 'password' | 'pedidos' | 'devoluciones' | 'eliminar'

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

  const [devoluciones, setDevoluciones] = useState<Devolucion[]>([])
  const [pedidoDevolucion, setPedidoDevolucion] = useState<number | null>(null)
  const [motivoDevolucion, setMotivoDevolucion] = useState('')
  const [enviandoDevolucion, setEnviandoDevolucion] = useState(false)
  const [devolucionMsg, setDevolucionMsg] = useState<{ id: number; ok: boolean; texto: string } | null>(null)

  // ─── Forms ───
  const [infoForm, setInfoForm] = useState({ nombre: '', telefono: '' })
  const [passForm, setPassForm] = useState({ passwordActual: '', passwordNueva: '', confirmar: '' })
  const [confirmEliminar, setConfirmEliminar] = useState('')

  // ─── Direcciones ───
  const [direcciones, setDirecciones] = useState<Direccion[]>([])
  const [dirModal, setDirModal] = useState<Direccion | 'nueva' | null>(null)
  const EMPTY_DIR: DireccionRequest = { alias: '', calle: '', ciudad: '', region: '', codigoPostal: '' }
  const [dirForm, setDirForm] = useState<DireccionRequest>(EMPTY_DIR)

  useEffect(() => {
    if (!isAuthenticated) { navigate('/login'); return }
    
    // Llamadas limpias sin token
    Promise.all([getPerfil(), getMisPedidos(), getDirecciones(), getMisDevoluciones()])
      .then(([p, ped, dirs, devs]) => {
        setPerfil(p)
        setPedidos(ped)
        setDirecciones(dirs)
        setDevoluciones(devs)
        setInfoForm({ nombre: p.nombre, telefono: p.telefono || '' })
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

  // ─── Handlers de direcciones ───
  const abrirNuevaDireccion = () => { setDirForm(EMPTY_DIR); setDirModal('nueva') }
  const abrirEditarDireccion = (d: Direccion) => {
    setDirForm({ alias: d.alias, calle: d.calle, ciudad: d.ciudad, region: d.region, codigoPostal: d.codigoPostal })
    setDirModal(d)
  }
  const cerrarDirModal = () => { setDirModal(null); setError(null) }

  const handleGuardarDireccion = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (dirModal === 'nueva') {
        const nueva = await crearDireccion(dirForm)
        setDirecciones(prev => [...prev, nueva])
      } else if (dirModal) {
        const updated = await actualizarDireccion((dirModal as Direccion).id, dirForm)
        setDirecciones(prev => prev.map(d => d.id === updated.id ? updated : d))
      }
      cerrarDirModal()
      mostrarExito('Dirección guardada correctamente')
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message)
    }
  }

  const handleEliminarDireccion = async (id: number) => {
    try {
      await eliminarDireccion(id)
      setDirecciones(prev => prev.filter(d => d.id !== id))
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message)
    }
  }

  const handleSetPrincipal = async (id: number) => {
    try {
      const updated = await setPrincipal(id)
      setDirecciones(updated)
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message)
    }
  }

  const handleSolicitarDevolucion = async (pedidoId: number) => {
    if (!motivoDevolucion.trim()) return
    setEnviandoDevolucion(true)
    try {
      const dev = await solicitarDevolucion(pedidoId, motivoDevolucion)
      setDevoluciones(prev => [...prev, dev])
      setPedidoDevolucion(null)
      setMotivoDevolucion('')
      setDevolucionMsg({ id: pedidoId, ok: true, texto: 'Solicitud enviada. Te contactaremos pronto.' })
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Error al enviar la solicitud'
      setDevolucionMsg({ id: pedidoId, ok: false, texto: msg })
    } finally {
      setEnviandoDevolucion(false)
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
          Nex<span className={styles.accent}>yra</span>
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
              { id: 'direccion',label: 'Mis direcciones'      },
              { id: 'password', label: 'Cambiar contraseña' },
              { id: 'pedidos',      label: 'Mis pedidos'        },
              { id: 'devoluciones', label: 'Mis devoluciones'   },
              { id: 'eliminar',     label: 'Eliminar cuenta'    },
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

          {/* ─── Direcciones ─── */}
          {seccion === 'direccion' && (
            <div className={styles.section}>
              <div className={styles.sectionHeaderRow}>
                <div>
                  <h2 className={styles.sectionTitle}>Mis direcciones</h2>
                  <p className={styles.sectionDesc}>Guarda múltiples direcciones de entrega y elige la principal.</p>
                </div>
                <button className={styles.btnPrimary} onClick={abrirNuevaDireccion}>+ Agregar</button>
              </div>

              {direcciones.length === 0 ? (
                <div className={styles.empty}>
                  <p>No tienes direcciones guardadas aún.</p>
                </div>
              ) : (
                <div className={styles.dirList}>
                  {direcciones.map(d => (
                    <div key={d.id} className={`${styles.dirCard} ${d.esPrincipal ? styles.dirCardPrincipal : ''}`}>
                      <div className={styles.dirCardHeader}>
                        <span className={styles.dirAlias}>{d.alias}</span>
                        {d.esPrincipal && <span className={styles.dirBadge}>Principal</span>}
                      </div>
                      <p className={styles.dirCalle}>{d.calle}</p>
                      <p className={styles.dirMeta}>{d.ciudad}{d.region ? `, ${d.region}` : ''}{d.codigoPostal ? ` · CP ${d.codigoPostal}` : ''}</p>
                      <div className={styles.dirActions}>
                        {!d.esPrincipal && (
                          <button className={styles.dirBtnSecondary} onClick={() => handleSetPrincipal(d.id)}>
                            Establecer principal
                          </button>
                        )}
                        <button className={styles.dirBtnSecondary} onClick={() => abrirEditarDireccion(d)}>Editar</button>
                        <button className={styles.dirBtnDanger} onClick={() => handleEliminarDireccion(d.id)}>Eliminar</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Modal inline de agregar/editar */}
              {dirModal && (
                <div className={styles.dirModalBackdrop} onClick={cerrarDirModal}>
                  <div className={styles.dirModal} onClick={e => e.stopPropagation()}>
                    <h3 className={styles.dirModalTitle}>{dirModal === 'nueva' ? 'Nueva dirección' : 'Editar dirección'}</h3>
                    <form onSubmit={handleGuardarDireccion} className={styles.form}>
                      <div className={styles.field}>
                        <label>Alias</label>
                        <input className={styles.input} placeholder="Ej: Casa, Trabajo" value={dirForm.alias} onChange={e => setDirForm({ ...dirForm, alias: e.target.value })} required />
                      </div>
                      <div className={styles.field}>
                        <label>Calle y número</label>
                        <input className={styles.input} placeholder="Ej: Av. Providencia 1234" value={dirForm.calle} onChange={e => setDirForm({ ...dirForm, calle: e.target.value })} required />
                      </div>
                      <div className={styles.dirFormRow}>
                        <div className={styles.field}>
                          <label>Ciudad</label>
                          <input className={styles.input} placeholder="Santiago" value={dirForm.ciudad} onChange={e => setDirForm({ ...dirForm, ciudad: e.target.value })} required />
                        </div>
                        <div className={styles.field}>
                          <label>Región</label>
                          <input className={styles.input} placeholder="Metropolitana" value={dirForm.region} onChange={e => setDirForm({ ...dirForm, region: e.target.value })} />
                        </div>
                      </div>
                      <div className={styles.field}>
                        <label>Código postal</label>
                        <input className={styles.input} placeholder="Ej: 7550000" value={dirForm.codigoPostal} onChange={e => setDirForm({ ...dirForm, codigoPostal: e.target.value })} />
                      </div>
                      <div className={styles.dirModalBtns}>
                        <button type="button" className={styles.dirBtnSecondary} onClick={cerrarDirModal}>Cancelar</button>
                        <button type="submit" className={styles.btnPrimary}>Guardar</button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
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
                            <span className={styles.pedidoId}>Pedido #{pedido.numeroPedido ?? pedido.id}</span>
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

                            {pedido.estado === 'ENTREGADO' && (() => {
                              const devExistente = devoluciones.find(d => d.pedidoId === pedido.id)
                              const estadoColores: Record<string, string> = { PENDIENTE: '#fbbf24', APROBADA: '#4ade80', RECHAZADA: '#f87171' }
                              const estadoLabels: Record<string, string> = { PENDIENTE: 'Pendiente de revisión', APROBADA: 'Devolución aprobada', RECHAZADA: 'Devolución rechazada' }
                              if (devExistente) return (
                                <div className={styles.devolucionEstado}>
                                  <span style={{ color: estadoColores[devExistente.estado] }}>{estadoLabels[devExistente.estado]}</span>
                                  {devExistente.adminNota && <span className={styles.devolucionNota}>Nota: {devExistente.adminNota}</span>}
                                </div>
                              )
                              if (devolucionMsg?.id === pedido.id) return (
                                <p className={styles.devolucionMsg} style={{ color: devolucionMsg.ok ? '#4ade80' : '#f87171' }}>
                                  {devolucionMsg.texto}
                                </p>
                              )
                              if (pedidoDevolucion === pedido.id) return (
                                <div className={styles.devolucionForm}>
                                  <textarea
                                    className={styles.devolucionTextarea}
                                    placeholder="Describe el motivo de la devolución..."
                                    value={motivoDevolucion}
                                    onChange={e => setMotivoDevolucion(e.target.value)}
                                    rows={3}
                                  />
                                  <div className={styles.devolucionBtns}>
                                    <button
                                      className={styles.btnEnviarDevolucion}
                                      onClick={() => handleSolicitarDevolucion(pedido.id)}
                                      disabled={enviandoDevolucion || !motivoDevolucion.trim()}
                                    >
                                      {enviandoDevolucion ? 'Enviando...' : 'Enviar solicitud'}
                                    </button>
                                    <button className={styles.btnCancelarDevolucion} onClick={() => setPedidoDevolucion(null)}>
                                      Cancelar
                                    </button>
                                  </div>
                                </div>
                              )
                              return (
                                <button className={styles.btnDevolucion} onClick={() => setPedidoDevolucion(pedido.id)}>
                                  Solicitar devolución
                                </button>
                              )
                            })()}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* ─── Devoluciones ─── */}
          {seccion === 'devoluciones' && (
            <div className={styles.section}>
              <h2 className={styles.sectionTitle}>Mis devoluciones</h2>
              <p className={styles.sectionDesc}>Historial de solicitudes de devolución enviadas.</p>
              {devoluciones.length === 0 ? (
                <div className={styles.empty}>
                  <p>No tienes solicitudes de devolución.</p>
                </div>
              ) : (
                <div className={styles.devList}>
                  {devoluciones.map(dev => {
                    const colorEstado = { PENDIENTE: '#fbbf24', APROBADA: '#4ade80', RECHAZADA: '#f87171' }[dev.estado]
                    const labelEstado = { PENDIENTE: 'Pendiente', APROBADA: 'Aprobada', RECHAZADA: 'Rechazada' }[dev.estado]
                    return (
                      <div key={dev.id} className={styles.devCard}>
                        <div className={styles.devCardHeader}>
                          <span className={styles.devPedido}>Pedido #{dev.numeroPedido}</span>
                          <span className={styles.devBadge} style={{ color: colorEstado, borderColor: `${colorEstado}33`, background: `${colorEstado}11` }}>
                            {labelEstado}
                          </span>
                        </div>
                        <p className={styles.devMotivo}>{dev.motivo}</p>
                        <span className={styles.devFecha}>{formatFecha(dev.fechaSolicitud)}</span>
                        {dev.adminNota && (
                          <div className={styles.devNota}>
                            <span className={styles.devNotaLabel}>Nota del equipo:</span>
                            <span>{dev.adminNota}</span>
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