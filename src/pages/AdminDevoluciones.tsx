import { useEffect, useState } from 'react'
import { getTodasDevoluciones, actualizarDevolucion, type Devolucion } from '../services/adminService'
import styles from '../styles/AdminDevoluciones.module.css'

export default function AdminDevoluciones() {
  const [devoluciones, setDevoluciones] = useState<Devolucion[]>([])
  const [loading, setLoading] = useState(true)
  const [notas, setNotas] = useState<Record<number, string>>({})
  const [procesando, setProcesando] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getTodasDevoluciones()
      .then(data => setDevoluciones(data.sort((a, b) =>
        new Date(b.fechaSolicitud).getTime() - new Date(a.fechaSolicitud).getTime()
      )))
      .finally(() => setLoading(false))
  }, [])

  const handleActualizar = async (id: number, estado: 'APROBADA' | 'RECHAZADA') => {
    setProcesando(id)
    setError(null)
    try {
      const actualizada = await actualizarDevolucion(id, estado, notas[id] || undefined)
      setDevoluciones(prev => prev.map(d => d.id === id ? actualizada : d))
      setNotas(prev => { const n = { ...prev }; delete n[id]; return n })
    } catch {
      setError('Error al actualizar la devolución')
    } finally {
      setProcesando(null)
    }
  }

  const estadoBadgeClass = (estado: string) => {
    if (estado === 'PENDIENTE') return `${styles.badge} ${styles.badgePendiente}`
    if (estado === 'APROBADA')  return `${styles.badge} ${styles.badgeAprobada}`
    return `${styles.badge} ${styles.badgeRechazada}`
  }

  if (loading) return <div className={styles.loading}>Cargando devoluciones...</div>

  const pendientes = devoluciones.filter(d => d.estado === 'PENDIENTE').length

  return (
    <div className={styles.wrapper}>
      {error && <p className={styles.errorMsg}>{error}</p>}

      {devoluciones.length === 0 ? (
        <div className={styles.empty}>No hay solicitudes de devolución.</div>
      ) : (
        <>
          {pendientes > 0 && (
            <div className={styles.alertPendientes}>
              {pendientes} solicitud{pendientes > 1 ? 'es' : ''} pendiente{pendientes > 1 ? 's' : ''} de revisión
            </div>
          )}
          <div className={styles.list}>
            {devoluciones.map(d => (
              <div key={d.id} className={`${styles.devRow} ${d.estado === 'PENDIENTE' ? styles.devRowPendiente : ''}`}>
                <div className={styles.devHeader}>
                  <div className={styles.devMeta}>
                    <span className={styles.pedidoNum}>Pedido #{d.numeroPedido}</span>
                    <span className={styles.fecha}>{new Date(d.fechaSolicitud).toLocaleDateString('es-CL')}</span>
                  </div>
                  <span className={estadoBadgeClass(d.estado)}>{d.estado}</span>
                </div>

                <div className={styles.devCliente}>
                  <span className={styles.clienteNombre}>{d.clienteNombre}</span>
                  <span className={styles.clienteEmail}>{d.clienteEmail}</span>
                </div>

                <div className={styles.devMotivo}>
                  <span className={styles.motivoLabel}>Motivo:</span>
                  <span className={styles.motivoTexto}>{d.motivo}</span>
                </div>

                {d.adminNota && d.estado !== 'PENDIENTE' && (
                  <div className={styles.adminNota}>
                    <span className={styles.notaLabel}>Nota admin:</span> {d.adminNota}
                  </div>
                )}

                {d.estado === 'PENDIENTE' && (
                  <div className={styles.acciones}>
                    <textarea
                      className={styles.notaInput}
                      placeholder="Nota para el cliente (opcional)"
                      value={notas[d.id] ?? ''}
                      onChange={e => setNotas(prev => ({ ...prev, [d.id]: e.target.value }))}
                      rows={2}
                    />
                    <div className={styles.accionBtns}>
                      <button
                        className={styles.aprobarBtn}
                        disabled={procesando === d.id}
                        onClick={() => handleActualizar(d.id, 'APROBADA')}
                      >
                        {procesando === d.id ? '...' : 'Aprobar'}
                      </button>
                      <button
                        className={styles.rechazarBtn}
                        disabled={procesando === d.id}
                        onClick={() => handleActualizar(d.id, 'RECHAZADA')}
                      >
                        {procesando === d.id ? '...' : 'Rechazar'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
