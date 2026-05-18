import { useState } from 'react'
import { buscarEquipoPorCodigo } from '@/features/equipment/services/equipoService'
import { formatFechaHora } from '@/shared/utils/formatFecha'
import { formatCLP } from '@/shared/utils/formatCLP'
import type { Equipo } from '@/types/equipment.types'

const ESTADO_LABELS: Record<string, string> = {
  RECIBIDO: 'Recibido',
  EN_DIAGNOSTICO: 'En Diagnóstico',
  EN_REPARACION: 'En Reparación',
  LISTO: 'Listo para Retirar',
  ENTREGADO: 'Entregado',
}

const ESTADO_COLORS: Record<string, string> = {
  RECIBIDO: '#f59e0b',
  EN_DIAGNOSTICO: '#3b82f6',
  EN_REPARACION: '#8b5cf6',
  LISTO: '#10b981',
  ENTREGADO: '#6b7280',
}

function BuscarEquipo() {
  const [codigo, setCodigo] = useState('')
  const [equipo, setEquipo] = useState<Equipo | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleBuscar = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!codigo.trim()) return
    setLoading(true)
    setError(null)
    try {
      const result = await buscarEquipoPorCodigo(codigo.trim().toUpperCase())
      setEquipo(result)
    } catch {
      setError('No se encontró ningún equipo con ese código. Verifica e intenta de nuevo.')
      setEquipo(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', padding: '2rem 1rem' }}>
      <div style={{ maxWidth: '720px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 700, color: '#fff', marginBottom: '0.5rem' }}>Estado de tu Equipo</h1>
        <p style={{ color: '#888', marginBottom: '2rem' }}>Ingresa el código de seguimiento que te entregamos al dejar tu equipo en el taller</p>

        <form onSubmit={handleBuscar} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <input
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            placeholder="Ej: ST-2026-0001"
            style={{ flex: 1, background: '#111', border: '1px solid #333', borderRadius: '0.5rem', padding: '0.75rem 1rem', color: '#fff', fontSize: '1rem', letterSpacing: '0.05em' }}
            required
          />
          <button
            type="submit"
            disabled={loading}
            style={{ padding: '0.75rem 1.5rem', background: '#e63946', color: '#fff', border: 'none', borderRadius: '0.5rem', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.6 : 1 }}
          >
            {loading ? 'Buscando...' : 'Buscar'}
          </button>
        </form>

        {error && <p style={{ color: '#e63946', marginBottom: '1rem' }}>{error}</p>}

        {equipo && (
          <div style={{ background: '#111', border: '1px solid #222', borderRadius: '1rem', padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
              <div>
                <p style={{ color: '#888', fontSize: '0.8rem', marginBottom: '0.25rem' }}>Código de seguimiento</p>
                <p style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', fontFamily: 'monospace' }}>{equipo.codigoUnico}</p>
              </div>
              <span style={{ padding: '0.4rem 0.9rem', borderRadius: '999px', fontWeight: 600, fontSize: '0.85rem', background: `${ESTADO_COLORS[equipo.estado]}22`, color: ESTADO_COLORS[equipo.estado] }}>
                {ESTADO_LABELS[equipo.estado] || equipo.estado}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
              <div>
                <p style={{ color: '#666', fontSize: '0.75rem' }}>Equipo</p>
                <p style={{ color: '#fff' }}>{equipo.nombreEquipo || `${equipo.marca} ${equipo.modelo}`}</p>
              </div>
              {equipo.precioFinal && (
                <div>
                  <p style={{ color: '#666', fontSize: '0.75rem' }}>Precio estimado</p>
                  <p style={{ color: '#fff' }}>{formatCLP(equipo.precioFinal)}</p>
                </div>
              )}
              {equipo.descripcionServicio && (
                <div style={{ gridColumn: '1/-1' }}>
                  <p style={{ color: '#666', fontSize: '0.75rem' }}>Servicio solicitado</p>
                  <p style={{ color: '#fff' }}>{equipo.descripcionServicio}</p>
                </div>
              )}
            </div>

            {equipo.historial && equipo.historial.length > 0 && (
              <div>
                <h3 style={{ color: '#fff', fontWeight: 600, marginBottom: '0.75rem' }}>Historial de Intervenciones</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {equipo.historial.map((intervencion) => (
                    <div key={intervencion.id} style={{ background: '#0a0a0a', border: '1px solid #1a1a1a', borderRadius: '0.75rem', padding: '1rem' }}>
                      <p style={{ color: '#888', fontSize: '0.75rem', marginBottom: '0.5rem' }}>{formatFechaHora(intervencion.fecha)}</p>
                      {intervencion.diagnostico && (
                        <div style={{ marginBottom: '0.25rem' }}>
                          <span style={{ color: '#666', fontSize: '0.8rem' }}>Diagnóstico: </span>
                          <span style={{ color: '#ccc', fontSize: '0.875rem' }}>{intervencion.diagnostico}</span>
                        </div>
                      )}
                      {intervencion.solucionAplicada && (
                        <div>
                          <span style={{ color: '#666', fontSize: '0.8rem' }}>Solución: </span>
                          <span style={{ color: '#ccc', fontSize: '0.875rem' }}>{intervencion.solucionAplicada}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default BuscarEquipo
