import { useMemo, useState } from 'react'
import { marcarVisto, responderMensaje, eliminarMensaje, tipoLabel, estadoLabel, type ContactoMensaje, type EstadoContacto } from '../services/contactoService'
import styles from '../styles/AdminContacto.module.css'

interface AdminContactoProps {
  mensajes: ContactoMensaje[]
  setMensajes: (m: ContactoMensaje[]) => void
  loading: boolean
}

const estadoBadgeClass: Record<EstadoContacto, string> = {
  NUEVO:      styles.badgeNuevo,
  VISTO:      styles.badgeVisto,
  RESPONDIDO: styles.badgeRespondido,
}

interface Grupo {
  email: string
  nombre: string
  mensajes: ContactoMensaje[]
}

const GRUPOS_POR_PAGINA = 10

export default function AdminContacto({ mensajes, setMensajes, loading }: AdminContactoProps) {
  const [grupoExpandido, setGrupoExpandido] = useState<string | null>(null)
  const [expandido, setExpandido] = useState<number | null>(null)
  const [replyOpen, setReplyOpen] = useState<number | null>(null)
  const [replyTexts, setReplyTexts] = useState<Record<number, string>>({})
  const [enviando, setEnviando] = useState<number | null>(null)
  const [eliminando, setEliminando] = useState<number | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)
  const [page, setPage] = useState(1)

  const grupos = useMemo<Grupo[]>(() => {
    const map = new Map<string, Grupo>()
    mensajes.forEach(m => {
      const key = m.email.toLowerCase()
      if (!map.has(key)) {
        map.set(key, { email: m.email, nombre: m.nombre, mensajes: [] })
      }
      map.get(key)!.mensajes.push(m)
    })
    return Array.from(map.values())
  }, [mensajes])

  const totalPages = Math.ceil(grupos.length / GRUPOS_POR_PAGINA) || 1
  const gruposPaginados = grupos.slice((page - 1) * GRUPOS_POR_PAGINA, page * GRUPOS_POR_PAGINA)

  const update = (updated: ContactoMensaje) =>
    setMensajes(mensajes.map(m => m.id === updated.id ? updated : m))

  const handleVisto = async (id: number) => {
    const updated = await marcarVisto(id)
    update(updated)
  }

  const handleResponder = async (id: number) => {
    const texto = replyTexts[id]?.trim()
    if (!texto) return
    setEnviando(id)
    try {
      const updated = await responderMensaje(id, texto)
      update(updated)
      setReplyOpen(null)
      setReplyTexts(prev => ({ ...prev, [id]: '' }))
    } finally {
      setEnviando(null)
    }
  }

  const handleEliminar = async (id: number) => {
    setEliminando(id)
    try {
      await eliminarMensaje(id)
      setMensajes(mensajes.filter(m => m.id !== id))
      setConfirmDelete(null)
      if (expandido === id) setExpandido(null)
    } finally {
      setEliminando(null)
    }
  }

  if (loading) return <div className={styles.loading}>Cargando mensajes...</div>
  if (!mensajes.length) return <div className={styles.empty}>No hay mensajes de contacto aún.</div>

  return (
    <div className={styles.wrapper}>
      <div className={styles.list}>
        {gruposPaginados.map(grupo => {
          const isGrupoOpen = grupoExpandido === grupo.email
          const inicial = grupo.nombre.charAt(0).toUpperCase()
          const nuevosEnGrupo = grupo.mensajes.filter(m => m.estado === 'NUEVO').length

          return (
            <div key={grupo.email} className={styles.grupoCard}>

              {/* ─── Cabecera del grupo ─── */}
              <div className={styles.grupoHeader} onClick={() => setGrupoExpandido(isGrupoOpen ? null : grupo.email)}>
                <div className={styles.grupoAvatar}>{inicial}</div>
                <div className={styles.grupoInfo}>
                  <span className={styles.grupoNombre}>{grupo.nombre}</span>
                  <span className={styles.grupoEmail}>{grupo.email}</span>
                </div>
                <div className={styles.grupoMeta}>
                  <span className={styles.grupoCount}>
                    {grupo.mensajes.length} ticket{grupo.mensajes.length !== 1 ? 's' : ''}
                  </span>
                  {nuevosEnGrupo > 0 && (
                    <span className={styles.grupoBadgeNuevo}>
                      {nuevosEnGrupo} nuevo{nuevosEnGrupo !== 1 ? 's' : ''}
                    </span>
                  )}
                  <span className={`${styles.chevron} ${isGrupoOpen ? styles.chevronOpen : ''}`}>▼</span>
                </div>
              </div>

              {/* ─── Tickets del usuario ─── */}
              {isGrupoOpen && (
                <div className={styles.grupoBody}>
                  {grupo.mensajes.map(m => {
                    const isOpen = expandido === m.id
                    const isReplyOpen = replyOpen === m.id
                    const isConfirmDelete = confirmDelete === m.id

                    return (
                      <div key={m.id} className={`${styles.card} ${m.estado === 'NUEVO' ? styles.cardNuevo : ''}`}>

                        {/* ─── Header del ticket ─── */}
                        <div className={styles.cardHeader} onClick={() => setExpandido(isOpen ? null : m.id)}>
                          <div className={styles.info}>
                            <span className={styles.nombre}>
                              <span className={styles.ticketNum}>{m.numeroTicket}</span>
                              <span className={`${styles.estadoBadge} ${estadoBadgeClass[m.estado]}`}>
                                {estadoLabel[m.estado]}
                              </span>
                            </span>
                            <span className={styles.email}>{tipoLabel[m.tipoServicio]}</span>
                          </div>
                          <div className={styles.meta}>
                            <span className={styles.fecha}>
                              {new Date(m.fechaCreacion).toLocaleDateString('es-CL', {
                                day: 'numeric', month: 'short', year: 'numeric'
                              })}
                            </span>
                            <span className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`}>▼</span>
                          </div>
                        </div>

                        {/* ─── Body expandido ─── */}
                        {isOpen && (
                          <div className={styles.cardBody}>
                            <div className={styles.row}>
                              {m.telefono && (
                                <div className={styles.dataItem}>
                                  <span className={styles.dataLabel}>Teléfono</span>
                                  <span className={styles.dataValue}>{m.telefono}</span>
                                </div>
                              )}
                              {m.marcaModelo && (
                                <div className={styles.dataItem}>
                                  <span className={styles.dataLabel}>Equipo</span>
                                  <span className={styles.dataValue}>{m.marcaModelo}</span>
                                </div>
                              )}
                              <div className={styles.dataItem}>
                                <span className={styles.dataLabel}>Servicio</span>
                                <span className={styles.dataValue}>{tipoLabel[m.tipoServicio]}</span>
                              </div>
                            </div>

                            <div>
                              <p className={styles.dataLabel} style={{ marginBottom: '0.4rem' }}>Descripción</p>
                              <div className={styles.descripcionBox}>{m.descripcion}</div>
                            </div>

                            {m.respuesta && (
                              <div>
                                <p className={styles.dataLabel} style={{ marginBottom: '0.4rem' }}>Respuesta enviada</p>
                                <div className={styles.respuestaBox}>{m.respuesta}</div>
                              </div>
                            )}

                            {/* Acciones */}
                            <div className={styles.cardActions}>
                              {m.estado === 'NUEVO' && (
                                <button className={styles.btnVisto} onClick={() => handleVisto(m.id)}>
                                  Marcar como visto
                                </button>
                              )}
                              {m.estado !== 'RESPONDIDO' && (
                                <button
                                  className={styles.btnResponder}
                                  onClick={() => setReplyOpen(isReplyOpen ? null : m.id)}
                                >
                                  {isReplyOpen ? 'Cancelar' : 'Responder'}
                                </button>
                              )}
                              {m.estado === 'RESPONDIDO' && !m.respuesta && (
                                <span className={styles.badgeRespondidoText}>✓ Respondido</span>
                              )}

                              {isConfirmDelete ? (
                                <div className={styles.confirmDelete}>
                                  <span className={styles.confirmText}>¿Eliminar este ticket?</span>
                                  <button
                                    className={styles.btnConfirmEliminar}
                                    onClick={() => handleEliminar(m.id)}
                                    disabled={eliminando === m.id}
                                  >
                                    {eliminando === m.id ? '...' : 'Sí, eliminar'}
                                  </button>
                                  <button
                                    className={styles.btnCancelarEliminar}
                                    onClick={() => setConfirmDelete(null)}
                                  >
                                    Cancelar
                                  </button>
                                </div>
                              ) : (
                                <button
                                  className={styles.btnEliminar}
                                  onClick={() => setConfirmDelete(m.id)}
                                  style={{ marginLeft: 'auto' }}
                                >
                                  Eliminar
                                </button>
                              )}
                            </div>

                            {/* Área de respuesta */}
                            {isReplyOpen && (
                              <div className={styles.replyArea}>
                                <textarea
                                  className={styles.replyInput}
                                  placeholder={`Escribe tu respuesta para ${m.nombre}...`}
                                  value={replyTexts[m.id] ?? ''}
                                  onChange={e => setReplyTexts(prev => ({ ...prev, [m.id]: e.target.value }))}
                                  rows={4}
                                />
                                <div className={styles.replyActions}>
                                  <span className={styles.replyHint}>
                                    Se enviará un email a <strong>{m.email}</strong>
                                  </span>
                                  <button
                                    className={styles.btnEnviar}
                                    onClick={() => handleResponder(m.id)}
                                    disabled={!replyTexts[m.id]?.trim() || enviando === m.id}
                                  >
                                    {enviando === m.id ? 'Enviando...' : 'Enviar respuesta'}
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {totalPages > 1 && (
        <div className={styles.pagination}>
          <button className={styles.pageBtn} onClick={() => setPage(p => p - 1)} disabled={page === 1}>
            ← Anterior
          </button>
          <span style={{ fontSize: '0.85rem', color: 'var(--gray)' }}>
            Página {page} de {totalPages}
          </span>
          <button className={styles.pageBtn} onClick={() => setPage(p => p + 1)} disabled={page === totalPages}>
            Siguiente →
          </button>
        </div>
      )}
    </div>
  )
}
