import { useEffect, useState } from 'react'
import { getCupones, crearCupon, eliminarCupon, type Cupon } from '../services/adminService'
import styles from '../styles/AdminCupones.module.css'

export default function AdminCupones() {
  const [cupones, setCupones] = useState<Cupon[]>([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ codigo: '', descuentoPorcentaje: '', fechaExpiracion: '' })
  const [creando, setCreando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmId, setConfirmId] = useState<number | null>(null)

  useEffect(() => {
    getCupones().then(setCupones).finally(() => setLoading(false))
  }, [])

  const handleCrear = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!form.codigo.trim() || !form.descuentoPorcentaje) return
    setCreando(true)
    setError(null)
    try {
      const nuevo = await crearCupon({
        codigo: form.codigo.trim().toUpperCase(),
        descuentoPorcentaje: parseInt(form.descuentoPorcentaje),
        ...(form.fechaExpiracion ? { fechaExpiracion: form.fechaExpiracion } : {}),
      })
      setCupones(prev => [...prev, nuevo])
      setForm({ codigo: '', descuentoPorcentaje: '', fechaExpiracion: '' })
    } catch (err: unknown) {
      setError((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Error al crear cupón')
    } finally {
      setCreando(false)
    }
  }

  const handleEliminar = async (id: number) => {
    try {
      await eliminarCupon(id)
      setCupones(prev => prev.filter(c => c.id !== id))
    } catch {
      setError('Error al eliminar cupón')
    } finally {
      setConfirmId(null)
    }
  }

  if (loading) return <div className={styles.loading}>Cargando cupones...</div>

  return (
    <div className={styles.wrapper}>
      {/* Formulario de creación */}
      <div className={styles.formCard}>
        <h3 className={styles.formTitle}>Nuevo cupón</h3>
        <form className={styles.form} onSubmit={handleCrear}>
          <input
            className={styles.input}
            type="text"
            placeholder="Código (ej: SPICY10)"
            value={form.codigo}
            onChange={e => setForm(p => ({ ...p, codigo: e.target.value.toUpperCase() }))}
            required
          />
          <input
            className={styles.input}
            type="number"
            placeholder="Descuento %"
            min={1}
            max={100}
            value={form.descuentoPorcentaje}
            onChange={e => setForm(p => ({ ...p, descuentoPorcentaje: e.target.value }))}
            required
          />
          <input
            className={styles.input}
            type="date"
            placeholder="Expiración (opcional)"
            value={form.fechaExpiracion}
            onChange={e => setForm(p => ({ ...p, fechaExpiracion: e.target.value }))}
          />
          <button type="submit" className={styles.crearBtn} disabled={creando}>
            {creando ? 'Creando...' : '+ Crear'}
          </button>
        </form>
        {error && <p className={styles.error}>{error}</p>}
      </div>

      {/* Lista de cupones */}
      {cupones.length === 0 ? (
        <div className={styles.empty}>No hay cupones creados aún.</div>
      ) : (
        <div className={styles.list}>
          {cupones.map(c => (
            <div key={c.id} className={styles.cuponRow}>
              <div className={styles.cuponInfo}>
                <span className={styles.codigo}>{c.codigo}</span>
                <span className={styles.descuento}>{c.descuentoPorcentaje}% off</span>
                {c.fechaExpiracion && (
                  <span className={styles.expira}>Expira: {new Date(c.fechaExpiracion).toLocaleDateString('es-CL')}</span>
                )}
                <span className={`${styles.estadoBadge} ${c.activo ? styles.activo : styles.inactivo}`}>
                  {c.activo ? 'Activo' : 'Inactivo'}
                </span>
              </div>
              <div className={styles.cuponActions}>
                {confirmId === c.id ? (
                  <>
                    <span className={styles.confirmText}>¿Eliminar?</span>
                    <button className={styles.confirmBtn} onClick={() => handleEliminar(c.id)}>Sí</button>
                    <button className={styles.cancelBtn} onClick={() => setConfirmId(null)}>No</button>
                  </>
                ) : (
                  <button className={styles.deleteBtn} onClick={() => setConfirmId(c.id)}>Eliminar</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
