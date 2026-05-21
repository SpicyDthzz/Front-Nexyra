import { useEffect, useState } from 'react'
import api from '@/shared/services/api'
import type { PcCustomSolicitud } from '@/types/equipment.types'
import styles from '../styles/AdminPcCustom.module.css'

type Filtro = 'todas' | 'pendientes' | 'gestionadas'

const SPECS: { key: keyof PcCustomSolicitud; label: string }[] = [
  { key: 'procesador',    label: 'Procesador'    },
  { key: 'gpu',           label: 'GPU'           },
  { key: 'ram',           label: 'RAM'           },
  { key: 'placaMadre',    label: 'Placa madre'   },
  { key: 'almacenamiento',label: 'Almacenamiento'},
  { key: 'gabinete',      label: 'Gabinete'      },
  { key: 'fuentePoder',   label: 'Fuente de poder'},
]

export default function AdminPcCustom() {
  const [solicitudes, setSolicitudes] = useState<PcCustomSolicitud[]>([])
  const [loading, setLoading] = useState(true)
  const [filtro, setFiltro] = useState<Filtro>('todas')
  const [procesando, setProcesando] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api.get('/pc-custom')
      .then(r => {
        const data = r.data?.data ?? r.data
        setSolicitudes(Array.isArray(data) ? data : [])
      })
      .catch(() => setError('Error al cargar las solicitudes'))
      .finally(() => setLoading(false))
  }, [])

  const handleGestionar = async (id: number) => {
    setProcesando(id)
    try {
      const r = await api.patch(`/pc-custom/${id}/gestionar`)
      const updated: PcCustomSolicitud = r.data?.data ?? r.data
      setSolicitudes(prev => prev.map(s => s.id === id ? updated : s))
    } catch {
      setError('Error al gestionar la solicitud')
    } finally {
      setProcesando(null)
    }
  }

  const handleEliminar = async (id: number) => {
    if (!confirm('¿Eliminar esta solicitud?')) return
    setProcesando(id)
    try {
      await api.delete(`/pc-custom/${id}`)
      setSolicitudes(prev => prev.filter(s => s.id !== id))
    } catch {
      setError('Error al eliminar la solicitud')
    } finally {
      setProcesando(null)
    }
  }

  const filtradas = solicitudes.filter(s => {
    if (filtro === 'pendientes') return !s.gestionada
    if (filtro === 'gestionadas') return s.gestionada
    return true
  })

  const formatFecha = (f: string) =>
    new Date(f).toLocaleDateString('es-CL', { year: 'numeric', month: 'long', day: 'numeric' })

  if (loading) return <div className={styles.loading}>Cargando solicitudes...</div>

  return (
    <div className={styles.wrapper}>
      {error && <div className={styles.errorMsg}>{error}</div>}

      <div className={styles.filtros}>
        {(['todas', 'pendientes', 'gestionadas'] as Filtro[]).map(f => (
          <button
            key={f}
            className={`${styles.filtroBtn} ${filtro === f ? styles.filtroBtnActivo : ''}`}
            onClick={() => setFiltro(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
            {f === 'pendientes' && solicitudes.filter(s => !s.gestionada).length > 0 && (
              <span className={styles.filtroBadge}>{solicitudes.filter(s => !s.gestionada).length}</span>
            )}
          </button>
        ))}
      </div>

      {filtradas.length === 0 ? (
        <div className={styles.empty}>No hay solicitudes {filtro !== 'todas' ? `en estado "${filtro}"` : ''}.</div>
      ) : (
        <div className={styles.list}>
          {filtradas.map(s => (
            <div key={s.id} className={`${styles.card} ${s.gestionada ? styles.cardGestionada : styles.cardPendiente}`}>
              <div className={styles.cardHeader}>
                <div className={styles.cardCliente}>
                  <span className={styles.cardNombre}>{s.nombre}</span>
                  <span className={styles.cardEmail}>{s.email}</span>
                  {s.telefono && <span className={styles.cardTelefono}>{s.telefono}</span>}
                </div>
                <div className={styles.cardMeta}>
                  <span className={s.gestionada ? styles.badgeGestionada : styles.badgePendiente}>
                    {s.gestionada ? 'Gestionada' : 'Pendiente'}
                  </span>
                  <span className={styles.cardFecha}>{formatFecha(s.fechaSolicitud)}</span>
                </div>
              </div>

              <div className={styles.specs}>
                {SPECS.filter(spec => s[spec.key]).map(spec => (
                  <div key={spec.key} className={styles.specItem}>
                    <span className={styles.specLabel}>{spec.label}</span>
                    <span className={styles.specValor}>{String(s[spec.key])}</span>
                  </div>
                ))}
              </div>

              {s.notasAdicionales && (
                <div className={styles.notas}>
                  <span className={styles.notasLabel}>Notas:</span>
                  <span>{s.notasAdicionales}</span>
                </div>
              )}

              <div className={styles.acciones}>
                {!s.gestionada && (
                  <button
                    className={styles.btnGestionar}
                    onClick={() => handleGestionar(s.id)}
                    disabled={procesando === s.id}
                  >
                    {procesando === s.id ? 'Procesando...' : 'Marcar como gestionada'}
                  </button>
                )}
                <button
                  className={styles.btnEliminar}
                  onClick={() => handleEliminar(s.id)}
                  disabled={procesando === s.id}
                >
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
