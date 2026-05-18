import { useState } from 'react'
import { enviarSolicitudPcCustom } from '@/features/pc_custom/services/pcCustomService'
import type { PcCustomRequest } from '@/types/equipment.types'

const COMPONENTES = [
  { key: 'procesador', label: 'Procesador', placeholder: 'Ej: AMD Ryzen 5 7600X' },
  { key: 'placaMadre', label: 'Placa Madre', placeholder: 'Ej: ASUS ROG STRIX B650-A' },
  { key: 'ram', label: 'Memoria RAM', placeholder: 'Ej: 32GB DDR5 6000MHz' },
  { key: 'gpu', label: 'Tarjeta Gráfica', placeholder: 'Ej: RTX 4070 Super' },
  { key: 'almacenamiento', label: 'Almacenamiento', placeholder: 'Ej: 1TB NVMe Gen4' },
  { key: 'gabinete', label: 'Gabinete', placeholder: 'Ej: Lian Li O11 Dynamic' },
  { key: 'fuentePoder', label: 'Fuente de Poder', placeholder: 'Ej: Corsair RM850x 80+ Gold' },
] as const

type ComponenteKey = (typeof COMPONENTES)[number]['key']

function SolicitarPcAMedida() {
  const [componentes, setComponentes] = useState<Partial<Record<ComponenteKey, string>>>({})
  const [contacto, setContacto] = useState({ nombre: '', email: '', telefono: '', notasAdicionales: '' })
  const [loading, setLoading] = useState(false)
  const [enviado, setEnviado] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleComponente = (key: ComponenteKey, value: string) => {
    setComponentes((prev) => ({ ...prev, [key]: value }))
  }

  const handleContacto = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setContacto((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!contacto.nombre || !contacto.email || !contacto.telefono) {
      setError('Nombre, correo y teléfono son obligatorios')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const payload: PcCustomRequest = {
        ...componentes,
        nombre: contacto.nombre,
        email: contacto.email,
        telefono: contacto.telefono,
        notasAdicionales: contacto.notasAdicionales || undefined,
      }
      await enviarSolicitudPcCustom(payload)
      setEnviado(true)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al enviar la solicitud')
    } finally {
      setLoading(false)
    }
  }

  if (enviado) {
    return (
      <div style={{ minHeight: '100vh', background: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ background: '#111', border: '1px solid #222', borderRadius: '1rem', padding: '2.5rem', maxWidth: '480px', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</div>
          <h2 style={{ color: '#fff', fontSize: '1.5rem', marginBottom: '0.5rem' }}>¡Solicitud enviada!</h2>
          <p style={{ color: '#888' }}>Recibimos tu solicitud de PC a medida. Nuestro equipo te contactará pronto al correo <strong style={{ color: '#fff' }}>{contacto.email}</strong>.</p>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', padding: '2rem 1rem' }}>
      <div style={{ maxWidth: '720px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 700, color: '#fff', marginBottom: '0.5rem' }}>PC a Medida</h1>
        <p style={{ color: '#888', marginBottom: '2rem' }}>Especifica los componentes que deseas y te contactaremos con una cotización personalizada. Puedes dejar en blanco los componentes que no tienes preferencia.</p>

        <form onSubmit={handleSubmit}>
          <div style={{ background: '#111', border: '1px solid #222', borderRadius: '1rem', padding: '1.5rem', marginBottom: '1.5rem' }}>
            <h2 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Componentes</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              {COMPONENTES.map(({ key, label, placeholder }) => (
                <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <label style={{ fontSize: '0.875rem', color: '#aaa' }}>{label}</label>
                  <input
                    value={componentes[key] || ''}
                    onChange={(e) => handleComponente(key, e.target.value)}
                    placeholder={placeholder}
                    style={{ background: '#0a0a0a', border: '1px solid #333', borderRadius: '0.5rem', padding: '0.6rem 0.9rem', color: '#fff', fontSize: '0.875rem' }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div style={{ background: '#111', border: '1px solid #222', borderRadius: '1rem', padding: '1.5rem', marginBottom: '1.5rem' }}>
            <h2 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Datos de contacto</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.875rem', color: '#aaa' }}>Nombre *</label>
                <input name="nombre" value={contacto.nombre} onChange={handleContacto} required style={{ background: '#0a0a0a', border: '1px solid #333', borderRadius: '0.5rem', padding: '0.6rem 0.9rem', color: '#fff', fontSize: '0.875rem' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.875rem', color: '#aaa' }}>Teléfono *</label>
                <input name="telefono" value={contacto.telefono} onChange={handleContacto} required style={{ background: '#0a0a0a', border: '1px solid #333', borderRadius: '0.5rem', padding: '0.6rem 0.9rem', color: '#fff', fontSize: '0.875rem' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', gridColumn: '1/-1' }}>
                <label style={{ fontSize: '0.875rem', color: '#aaa' }}>Correo electrónico *</label>
                <input type="email" name="email" value={contacto.email} onChange={handleContacto} required style={{ background: '#0a0a0a', border: '1px solid #333', borderRadius: '0.5rem', padding: '0.6rem 0.9rem', color: '#fff', fontSize: '0.875rem' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', gridColumn: '1/-1' }}>
                <label style={{ fontSize: '0.875rem', color: '#aaa' }}>Notas adicionales</label>
                <textarea name="notasAdicionales" value={contacto.notasAdicionales} onChange={handleContacto} rows={3} placeholder="Cuéntanos para qué usarás el equipo, presupuesto, etc." style={{ background: '#0a0a0a', border: '1px solid #333', borderRadius: '0.5rem', padding: '0.6rem 0.9rem', color: '#fff', fontSize: '0.875rem', resize: 'vertical' }} />
              </div>
            </div>
          </div>

          {error && <p style={{ color: '#e63946', marginBottom: '1rem' }}>{error}</p>}

          <button type="submit" disabled={loading} style={{ width: '100%', padding: '0.9rem', background: '#e63946', color: '#fff', border: 'none', borderRadius: '0.75rem', fontSize: '1rem', fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.6 : 1 }}>
            {loading ? 'Enviando...' : 'Enviar Solicitud'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default SolicitarPcAMedida
