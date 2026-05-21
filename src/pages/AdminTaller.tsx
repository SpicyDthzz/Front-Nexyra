import { useState, useMemo } from 'react'
import {
  getMisEquipos, registrarEquipoAdmin, agregarIntervencionAdmin, actualizarIntervencion,
  getDetallesEquipo, registrarEquipoExterno, actualizarEstadoEquipo,
  type Equipo, type Intervencion
} from '../services/historialService'
import { type UsuarioAdmin } from '../services/adminService'
import styles from '../styles/AdminTaller.module.css'

interface AdminTallerProps {
  usuarios: UsuarioAdmin[]
}

const TIPO_EQUIPO_OPTIONS = ['NOTEBOOK', 'DESKTOP', 'CONSOLA', 'OTRO']

const ESTADOS_TALLER: Record<string, string> = {
  RECIBIDO:      'Recibido',
  EN_DIAGNOSTICO:'En diagnóstico',
  EN_REPARACION: 'En reparación',
  LISTO:         'Listo para retirar',
  ENTREGADO:     'Entregado',
}

export default function AdminTaller({ usuarios }: AdminTallerProps) {
  const [busqueda, setBusqueda] = useState('')
  const [mostrarSugerencias, setMostrarSugerencias] = useState(false)
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState<UsuarioAdmin | null>(null)
  const [equiposUsuario, setEquiposUsuario] = useState<Equipo[]>([])
  const [equipoSeleccionado, setEquipoSeleccionado] = useState<Equipo | null>(null)
  const [historialEquipo, setHistorialEquipo] = useState<Intervencion[]>([])
  const [loadingEquipos, setLoadingEquipos] = useState(false)
  const [modalEquipo, setModalEquipo] = useState(false)
  const [modalIntervencion, setModalIntervencion] = useState(false)
  const [modalHistorial, setModalHistorial] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [exito, setExito] = useState<string | null>(null)

  const [modalExterno, setModalExterno] = useState(false)
  const [externoForm, setExternoForm] = useState({
    clienteNombreManual: '', clienteEmailManual: '', clienteTelefonoManual: '',
    tipo: 'NOTEBOOK', marca: '', modelo: '', serie: '', especificaciones: '', observaciones: ''
  })

  const [nuevoEquipoForm, setNuevoEquipoForm] = useState({
    tipo: 'NOTEBOOK', marca: '', modelo: '', serie: '', especificaciones: '', observaciones: ''
  })
  const [nuevaIntForm, setNuevaIntForm] = useState({
    problemaReportado: '', diagnostico: '', solucionAplicada: '', precio: 0, tecnicoResponsable: ''
  })
  const [editIntervencion, setEditIntervencion] = useState<Intervencion | null>(null)
  const [editIntForm, setEditIntForm] = useState({
    problemaReportado: '', diagnostico: '', solucionAplicada: '', precio: 0, tecnicoResponsable: ''
  })
  const [cambiandoEstado, setCambiandoEstado] = useState<number | null>(null)

  // Filtrar usuarios por nombre o email (parcial, case-insensitive)
  const sugerencias = useMemo(() => {
    if (!busqueda.trim() || usuarioSeleccionado) return []
    const q = busqueda.toLowerCase()
    return usuarios
      .filter(u => u.nombre.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
      .slice(0, 6)
  }, [busqueda, usuarios, usuarioSeleccionado])

  const seleccionarUsuario = async (u: UsuarioAdmin) => {
    setUsuarioSeleccionado(u)
    setBusqueda(`${u.nombre} — ${u.email}`)
    setMostrarSugerencias(false)
    setError(null)
    setLoadingEquipos(true)
    try {
      const data = await getMisEquipos(u.id)
      setEquiposUsuario(data)
    } catch {
      setError('Error al cargar equipos del cliente')
      setEquiposUsuario([])
    } finally {
      setLoadingEquipos(false)
    }
  }

  const limpiarSeleccion = () => {
    setBusqueda('')
    setUsuarioSeleccionado(null)
    setEquiposUsuario([])
    setError(null)
    setExito(null)
  }

  const mostrarExito = (msg: string) => {
    setExito(msg)
    setTimeout(() => setExito(null), 3000)
  }

  const handleGuardarExterno = async () => {
    if (!externoForm.clienteNombreManual.trim() || !externoForm.marca.trim() || !externoForm.modelo.trim()) {
      setError('Nombre del cliente, marca y modelo son obligatorios')
      return
    }
    try {
      await registrarEquipoExterno({
        clienteNombreManual: externoForm.clienteNombreManual,
        clienteEmailManual: externoForm.clienteEmailManual || undefined,
        clienteTelefonoManual: externoForm.clienteTelefonoManual || undefined,
        marca: externoForm.marca,
        modelo: externoForm.modelo,
        serie: externoForm.serie || undefined,
        especificaciones: externoForm.especificaciones || undefined,
        observaciones: externoForm.observaciones || undefined,
      })
      setModalExterno(false)
      setExternoForm({ clienteNombreManual: '', clienteEmailManual: '', clienteTelefonoManual: '', tipo: 'NOTEBOOK', marca: '', modelo: '', serie: '', especificaciones: '', observaciones: '' })
      mostrarExito('Equipo externo registrado correctamente')
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleGuardarEquipo = async () => {
    if (!usuarioSeleccionado) return
    try {
      await registrarEquipoAdmin({
        tipo: nuevoEquipoForm.tipo as 'NOTEBOOK' | 'DESKTOP' | 'CONSOLA' | 'OTRO',
        marca: nuevoEquipoForm.marca,
        modelo: nuevoEquipoForm.modelo,
        serie: nuevoEquipoForm.serie,
        especificaciones: nuevoEquipoForm.especificaciones,
        observaciones: nuevoEquipoForm.observaciones,
      }, usuarioSeleccionado.id)
      setModalEquipo(false)
      setNuevoEquipoForm({ tipo: 'NOTEBOOK', marca: '', modelo: '', serie: '', especificaciones: '', observaciones: '' })
      const data = await getMisEquipos(usuarioSeleccionado.id)
      setEquiposUsuario(data)
      mostrarExito('Equipo registrado correctamente')
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleGuardarIntervencion = async () => {
    if (!equipoSeleccionado) return
    try {
      await agregarIntervencionAdmin(equipoSeleccionado.id, nuevaIntForm)
      setModalIntervencion(false)
      setNuevaIntForm({ problemaReportado: '', diagnostico: '', solucionAplicada: '', precio: 0, tecnicoResponsable: '' })
      mostrarExito('Intervención registrada correctamente')
    } catch (err: any) {
      setError(err.message)
    }
  }

  const abrirEditar = (int: Intervencion) => {
    setEditIntervencion(int)
    setEditIntForm({
      problemaReportado: int.problemaReportado ?? '',
      diagnostico: int.diagnostico ?? '',
      solucionAplicada: int.solucionAplicada ?? '',
      precio: int.precio ?? 0,
      tecnicoResponsable: int.tecnicoResponsable ?? '',
    })
  }

  const handleGuardarEdicion = async () => {
    if (!editIntervencion?.id) return
    try {
      const actualizada = await actualizarIntervencion(editIntervencion.id, {
        problemaReportado: editIntForm.problemaReportado,
        diagnostico: editIntForm.diagnostico,
        solucionAplicada: editIntForm.solucionAplicada,
        precio: editIntForm.precio,
        tecnicoResponsable: editIntForm.tecnicoResponsable,
      })
      setHistorialEquipo(prev => prev.map(i => i.id === actualizada.id ? actualizada : i))
      setEditIntervencion(null)
      mostrarExito('Intervención actualizada correctamente')
    } catch (err: any) {
      setError(err.message)
    }
  }

  const handleCambiarEstado = async (equipo: Equipo, nuevoEstado: string) => {
    setCambiandoEstado(equipo.id)
    try {
      const actualizado = await actualizarEstadoEquipo(equipo.id, nuevoEstado)
      setEquiposUsuario(prev => prev.map(e => e.id === equipo.id ? { ...e, estado: actualizado.estado } : e))
      mostrarExito(`Estado actualizado a "${ESTADOS_TALLER[nuevoEstado] ?? nuevoEstado}"`)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setCambiandoEstado(null)
    }
  }

  const abrirHistorial = async (equipo: Equipo) => {
    setEquipoSeleccionado(equipo)
    try {
      const data = await getDetallesEquipo(equipo.id)
      setHistorialEquipo(data)
      setModalHistorial(true)
    } catch {
      setError('Error al cargar el historial técnico')
    }
  }

  return (
    <div className={styles.tallerWrapper}>

      {/* ─── Buscador de cliente ─── */}
      <div className={styles.searchCard}>
        <div className={styles.searchHeader}>
          <h3>Panel de Taller Técnico</h3>
        </div>

        <div className={styles.searchTopRow}>
          <div className={styles.searchWrapper}>
            <div className={styles.searchInputWrap}>
              <input
                type="text"
                placeholder="Buscar cliente registrado por nombre o email..."
                value={busqueda}
                onChange={e => {
                  setBusqueda(e.target.value)
                  setUsuarioSeleccionado(null)
                  setEquiposUsuario([])
                  setMostrarSugerencias(true)
                }}
                onFocus={() => setMostrarSugerencias(true)}
                onBlur={() => setTimeout(() => setMostrarSugerencias(false), 150)}
                className={styles.searchInput}
              />
              {usuarioSeleccionado && (
                <button className={styles.clearBtn} onClick={limpiarSeleccion} title="Limpiar">✕</button>
              )}
              {mostrarSugerencias && sugerencias.length > 0 && (
                <div className={styles.suggestions}>
                  {sugerencias.map(u => (
                    <div key={u.id} className={styles.suggestionItem} onMouseDown={() => seleccionarUsuario(u)}>
                      <div className={styles.suggestionAvatar}>{u.nombre.charAt(0).toUpperCase()}</div>
                      <div className={styles.suggestionInfo}>
                        <span className={styles.suggestionNombre}>{u.nombre}</span>
                        <span className={styles.suggestionEmail}>{u.email}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <button className={styles.btnSecondary} onClick={() => setModalExterno(true)}>
            + Cliente sin cuenta
          </button>
        </div>
      </div>

      {error  && <div className={styles.error}>{error}</div>}
      {exito  && <div className={styles.exitoMsg}>{exito}</div>}

      {/* ─── Equipos del cliente seleccionado ─── */}
      {usuarioSeleccionado && (
        <>
          <div className={styles.headerActions}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.1rem' }}>
                Equipos de <span style={{ color: 'var(--purple-light)' }}>{usuarioSeleccionado.nombre}</span>
              </h3>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.78rem', color: 'var(--gray)' }}>
                {usuarioSeleccionado.email}
              </p>
            </div>
            <button className={styles.btnPrimary} onClick={() => setModalEquipo(true)}>
              + Registrar Equipo
            </button>
          </div>

          {loadingEquipos ? (
            <div className={styles.emptyState}>Cargando equipos...</div>
          ) : equiposUsuario.length === 0 ? (
            <div className={styles.emptyState}>
              <p>Este cliente no tiene equipos registrados.</p>
              <button className={styles.btnPrimary} onClick={() => setModalEquipo(true)}>
                + Registrar primer equipo
              </button>
            </div>
          ) : (
            <div className={styles.equiposGrid}>
              {equiposUsuario.map(eq => (
                <div key={eq.id} className={styles.equipoCard}>
                  <div className={styles.equipoHeader}>
                    <div>
                      <h4>{eq.marca} {eq.modelo}</h4>
                      <span className={styles.serieLabel}>SN: {eq.serie} | TIPO: {eq.tipo}</span>
                    </div>
                    <span className={eq.estado === 'ACTIVO' ? styles.badgeActive : styles.badgeInactive}>
                      {eq.estado}
                    </span>
                  </div>
                  <div className={styles.specsBox}>
                    <strong>Especificaciones:</strong> {eq.especificaciones || 'No especificadas'}<br /><br />
                    <strong>Observaciones:</strong> {eq.observaciones || 'Ninguna'}
                  </div>
                  <div className={styles.equipoActions}>
                    <select
                      className={styles.estadoSelect}
                      value={eq.estado ?? 'RECIBIDO'}
                      disabled={cambiandoEstado === eq.id}
                      onChange={e => handleCambiarEstado(eq, e.target.value)}
                    >
                      {Object.entries(ESTADOS_TALLER).map(([val, label]) => (
                        <option key={val} value={val}>{label}</option>
                      ))}
                    </select>
                  </div>
                  <div className={styles.equipoActions}>
                    <button className={styles.btnAction} onClick={() => abrirHistorial(eq)}>
                      Ver Historial
                    </button>
                    <button className={styles.btnActionWarn} onClick={() => {
                      setEquipoSeleccionado(eq)
                      setModalIntervencion(true)
                    }}>
                      + Intervención
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ─── Modal: Cliente externo (sin cuenta) ─── */}
      {modalExterno && (
        <div className={styles.modalOverlay} onClick={() => setModalExterno(false)}>
          <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
            <h3>Equipo de cliente externo</h3>
            <p style={{ margin: '-0.5rem 0 0', fontSize: '0.82rem', color: 'var(--gray)' }}>
              Para clientes que no tienen cuenta en la plataforma.
            </p>

            <p className={styles.modalSectionLabel}>Datos del cliente</p>

            <div className={styles.modalGrid2}>
              <div className={styles.modalField}>
                <label className={styles.modalFieldLabel}>Nombre completo *</label>
                <input type="text" value={externoForm.clienteNombreManual}
                  onChange={e => setExternoForm({ ...externoForm, clienteNombreManual: e.target.value })}
                  className={styles.modalInput} />
              </div>
              <div className={styles.modalField}>
                <label className={styles.modalFieldLabel}>Teléfono</label>
                <input type="tel" value={externoForm.clienteTelefonoManual}
                  onChange={e => setExternoForm({ ...externoForm, clienteTelefonoManual: e.target.value })}
                  className={styles.modalInput} />
              </div>
            </div>

            <div className={styles.modalField}>
              <label className={styles.modalFieldLabel}>Email</label>
              <input type="email" value={externoForm.clienteEmailManual}
                onChange={e => setExternoForm({ ...externoForm, clienteEmailManual: e.target.value })}
                className={styles.modalInput} />
            </div>

            <p className={styles.modalSectionLabel}>Datos del equipo</p>

            <div className={styles.modalGrid2}>
              <div className={styles.modalField}>
                <label className={styles.modalFieldLabel}>Tipo</label>
                <select value={externoForm.tipo}
                  onChange={e => setExternoForm({ ...externoForm, tipo: e.target.value })}
                  className={styles.modalInput}>
                  {TIPO_EQUIPO_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className={styles.modalField}>
                <label className={styles.modalFieldLabel}>Número de serie</label>
                <input type="text" value={externoForm.serie}
                  onChange={e => setExternoForm({ ...externoForm, serie: e.target.value })}
                  className={styles.modalInput} />
              </div>
            </div>

            <div className={styles.modalGrid2}>
              <div className={styles.modalField}>
                <label className={styles.modalFieldLabel}>Marca *</label>
                <input type="text" value={externoForm.marca}
                  onChange={e => setExternoForm({ ...externoForm, marca: e.target.value })}
                  className={styles.modalInput} />
              </div>
              <div className={styles.modalField}>
                <label className={styles.modalFieldLabel}>Modelo *</label>
                <input type="text" value={externoForm.modelo}
                  onChange={e => setExternoForm({ ...externoForm, modelo: e.target.value })}
                  className={styles.modalInput} />
              </div>
            </div>

            <div className={styles.modalField}>
              <label className={styles.modalFieldLabel}>Especificaciones</label>
              <textarea value={externoForm.especificaciones}
                onChange={e => setExternoForm({ ...externoForm, especificaciones: e.target.value })}
                className={styles.modalInput} rows={2} />
            </div>

            <div className={styles.modalField}>
              <label className={styles.modalFieldLabel}>Observaciones / problema reportado</label>
              <textarea value={externoForm.observaciones}
                onChange={e => setExternoForm({ ...externoForm, observaciones: e.target.value })}
                className={styles.modalInput} rows={2} />
            </div>

            <div className={styles.modalActions}>
              <button className={styles.btnCancel} onClick={() => setModalExterno(false)}>Cancelar</button>
              <button className={styles.btnPrimary} onClick={handleGuardarExterno}>Registrar Equipo</button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Modal: Nuevo Equipo ─── */}
      {modalEquipo && (
        <div className={styles.modalOverlay} onClick={() => setModalEquipo(false)}>
          <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
            <h3>Registrar Nuevo Equipo</h3>
            <select value={nuevoEquipoForm.tipo} onChange={e => setNuevoEquipoForm({ ...nuevoEquipoForm, tipo: e.target.value })} className={styles.modalInput}>
              {TIPO_EQUIPO_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <input type="text" placeholder="Marca" value={nuevoEquipoForm.marca} onChange={e => setNuevoEquipoForm({ ...nuevoEquipoForm, marca: e.target.value })} className={styles.modalInput} />
            <input type="text" placeholder="Modelo" value={nuevoEquipoForm.modelo} onChange={e => setNuevoEquipoForm({ ...nuevoEquipoForm, modelo: e.target.value })} className={styles.modalInput} />
            <input type="text" placeholder="Número de serie" value={nuevoEquipoForm.serie} onChange={e => setNuevoEquipoForm({ ...nuevoEquipoForm, serie: e.target.value })} className={styles.modalInput} />
            <textarea placeholder="Especificaciones" value={nuevoEquipoForm.especificaciones} onChange={e => setNuevoEquipoForm({ ...nuevoEquipoForm, especificaciones: e.target.value })} className={styles.modalInput} rows={2} />
            <textarea placeholder="Observaciones iniciales" value={nuevoEquipoForm.observaciones} onChange={e => setNuevoEquipoForm({ ...nuevoEquipoForm, observaciones: e.target.value })} className={styles.modalInput} rows={2} />
            <div className={styles.modalActions}>
              <button className={styles.btnCancel} onClick={() => setModalEquipo(false)}>Cancelar</button>
              <button className={styles.btnPrimary} onClick={handleGuardarEquipo}>Guardar Equipo</button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Modal: Intervención ─── */}
      {modalIntervencion && equipoSeleccionado && (
        <div className={styles.modalOverlay} onClick={() => setModalIntervencion(false)}>
          <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
            <h3>Intervención — {equipoSeleccionado.marca} {equipoSeleccionado.modelo}</h3>
            <textarea placeholder="Problema reportado" value={nuevaIntForm.problemaReportado} onChange={e => setNuevaIntForm({ ...nuevaIntForm, problemaReportado: e.target.value })} className={styles.modalInput} rows={2} />
            <textarea placeholder="Diagnóstico" value={nuevaIntForm.diagnostico} onChange={e => setNuevaIntForm({ ...nuevaIntForm, diagnostico: e.target.value })} className={styles.modalInput} rows={2} />
            <textarea placeholder="Solución aplicada" value={nuevaIntForm.solucionAplicada} onChange={e => setNuevaIntForm({ ...nuevaIntForm, solucionAplicada: e.target.value })} className={styles.modalInput} rows={2} />
            <input type="number" placeholder="Precio del servicio ($)" value={nuevaIntForm.precio || ''} onChange={e => setNuevaIntForm({ ...nuevaIntForm, precio: parseFloat(e.target.value) || 0 })} className={styles.modalInput} />
            <input type="text" placeholder="Técnico responsable" value={nuevaIntForm.tecnicoResponsable} onChange={e => setNuevaIntForm({ ...nuevaIntForm, tecnicoResponsable: e.target.value })} className={styles.modalInput} />
            <div className={styles.modalActions}>
              <button className={styles.btnCancel} onClick={() => setModalIntervencion(false)}>Cancelar</button>
              <button className={styles.btnPrimary} onClick={handleGuardarIntervencion}>Guardar Registro</button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Modal: Historial ─── */}
      {modalHistorial && equipoSeleccionado && (
        <div className={styles.modalOverlay} onClick={() => setModalHistorial(false)}>
          <div className={styles.modalContent} style={{ maxWidth: '700px' }} onClick={e => e.stopPropagation()}>
            <h3>Historial — {equipoSeleccionado.marca} {equipoSeleccionado.modelo}</h3>
            {historialEquipo.length > 0 ? (
              <div style={{ overflowX: 'auto' }}>
                <table className={styles.tableSmall}>
                  <thead>
                    <tr><th>Fecha</th><th>Problema</th><th>Solución</th><th>Técnico</th><th>Precio</th><th></th></tr>
                  </thead>
                  <tbody>
                    {historialEquipo.map((int, i) => (
                      <tr key={i}>
                        <td>{new Date(int.fecha).toLocaleDateString('es-CL')}</td>
                        <td>{int.problemaReportado}</td>
                        <td>{int.solucionAplicada}</td>
                        <td style={{ color: 'var(--gray)', fontSize: '0.82rem' }}>{int.tecnicoResponsable || '—'}</td>
                        <td style={{ color: 'var(--purple-light)', fontWeight: 'bold' }}>${Number(int.precio).toLocaleString('es-CL')}</td>
                        <td>
                          <button
                            onClick={() => abrirEditar(int)}
                            className={styles.btnActionSmall}
                          >
                            Editar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ color: 'var(--gray)' }}>Este equipo no tiene intervenciones previas.</p>
            )}
            <div className={styles.modalActions}>
              <button className={styles.btnCancel} onClick={() => setModalHistorial(false)}>Cerrar</button>
            </div>
          </div>
        </div>
      )}
      {/* ─── Modal: Editar Intervención ─── */}
      {editIntervencion && (
        <div className={styles.modalOverlay} onClick={() => setEditIntervencion(null)}>
          <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
            <h3>Editar intervención</h3>
            <p style={{ margin: '-0.5rem 0 0.75rem', fontSize: '0.82rem', color: 'var(--gray)' }}>
              {equipoSeleccionado?.marca} {equipoSeleccionado?.modelo} — {new Date(editIntervencion.fecha).toLocaleDateString('es-CL')}
            </p>
            <textarea
              placeholder="Problema reportado"
              value={editIntForm.problemaReportado}
              onChange={e => setEditIntForm({ ...editIntForm, problemaReportado: e.target.value })}
              className={styles.modalInput} rows={2}
            />
            <textarea
              placeholder="Diagnóstico"
              value={editIntForm.diagnostico}
              onChange={e => setEditIntForm({ ...editIntForm, diagnostico: e.target.value })}
              className={styles.modalInput} rows={2}
            />
            <textarea
              placeholder="Solución aplicada"
              value={editIntForm.solucionAplicada}
              onChange={e => setEditIntForm({ ...editIntForm, solucionAplicada: e.target.value })}
              className={styles.modalInput} rows={2}
            />
            <input
              type="number"
              placeholder="Precio del servicio ($)"
              value={editIntForm.precio || ''}
              onChange={e => setEditIntForm({ ...editIntForm, precio: parseFloat(e.target.value) || 0 })}
              className={styles.modalInput}
            />
            <input
              type="text"
              placeholder="Técnico responsable"
              value={editIntForm.tecnicoResponsable}
              onChange={e => setEditIntForm({ ...editIntForm, tecnicoResponsable: e.target.value })}
              className={styles.modalInput}
            />
            <div className={styles.modalActions}>
              <button className={styles.btnCancel} onClick={() => setEditIntervencion(null)}>Cancelar</button>
              <button className={styles.btnPrimary} onClick={handleGuardarEdicion}>Guardar cambios</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
