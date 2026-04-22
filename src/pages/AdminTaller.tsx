import { useState } from 'react'
import {
  getMisEquipos, registrarEquipoAdmin, agregarIntervencionAdmin, getDetallesEquipo,
  type Equipo, type Intervencion
} from '../services/historialService'
import { type UsuarioAdmin } from '../services/adminService'
// ¡OJO ACÁ! Cambiamos la ruta para usar el nuevo archivo CSS
import styles from '../styles/AdminTaller.module.css'

interface AdminTallerProps {
  usuarios: UsuarioAdmin[]
}

const TIPO_EQUIPO_OPTIONS = ['NOTEBOOK', 'DESKTOP', 'CONSOLA', 'OTRO']

export default function AdminTaller({ usuarios }: AdminTallerProps) {
  const [busquedaEmail, setBusquedaEmail] = useState('')
  const [equiposUsuario, setEquiposUsuario] = useState<Equipo[]>([])
  const [equipoSeleccionado, setEquipoSeleccionado] = useState<Equipo | null>(null)
  const [historialEquipo, setHistorialEquipo] = useState<Intervencion[]>([])
  const [loadingTaller, setLoadingTaller] = useState(false)
  const [modalEquipo, setModalEquipo] = useState(false)
  const [modalIntervencion, setModalIntervencion] = useState(false)
  const [modalHistorial, setModalHistorial] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [nuevoEquipoForm, setNuevoEquipoForm] = useState({
    tipo: 'NOTEBOOK', marca: '', modelo: '', serie: '', especificaciones: '', observaciones: ''
  })

  const [nuevaIntForm, setNuevaIntForm] = useState({
    problemaReportado: '', diagnostico: '', solucionAplicada: '', precio: 0, tecnicoResponsable: ''
  })

  const buscarEquiposCliente = async (e?: React.FormEvent) => {
    if (e) e.preventDefault(); // Por si se envía con Enter
    if (!busquedaEmail) return
    setLoadingTaller(true)
    setError(null)
    try {
      const user = usuarios.find(u => u.email === busquedaEmail)
      if (!user) throw new Error("Usuario no encontrado en la base de datos")
      const data = await getMisEquipos(user.id)
      setEquiposUsuario(data)
    } catch (err: any) {
      setError(err.message)
      setEquiposUsuario([])
    } finally {
      setLoadingTaller(false)
    }
  }

  const handleGuardarEquipo = async () => {
    try {
      await registrarEquipoAdmin({
        tipo: nuevoEquipoForm.tipo as 'NOTEBOOK' | 'DESKTOP' | 'CONSOLA' | 'OTRO',
        marca: nuevoEquipoForm.marca,
        modelo: nuevoEquipoForm.modelo,
        serie: nuevoEquipoForm.serie,
        especificaciones: nuevoEquipoForm.especificaciones,
        observaciones: nuevoEquipoForm.observaciones
      }, busquedaEmail)
      setModalEquipo(false)
      buscarEquiposCliente()
      setNuevoEquipoForm({ tipo: 'NOTEBOOK', marca: '', modelo: '', serie: '', especificaciones: '', observaciones: '' })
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
      alert("Intervención registrada con éxito")
    } catch (err: any) {
      setError(err.message)
    }
  }

  const abrirHistorial = async (equipo: Equipo) => {
    setEquipoSeleccionado(equipo)
    try {
      const data = await getDetallesEquipo(equipo.id)
      setHistorialEquipo(data)
      setModalHistorial(true)
    } catch (err: any) {
      setError("Error al cargar el historial técnico")
    }
  }

  return (
    <div className={styles.tallerWrapper}>
      
      {/* TARJETA DEL BUSCADOR */}
      <div className={styles.searchCard}>
        <div className={styles.searchHeader}>
          <h3>🛠️ Panel de Taller Técnico</h3>
        </div>
        
        <form className={styles.searchForm} onSubmit={buscarEquiposCliente}>
          <input
            type="email"
            placeholder="Ingresa email del cliente para buscar equipos..."
            value={busquedaEmail}
            onChange={e => setBusquedaEmail(e.target.value)}
            className={styles.searchInput}
          />
          <button type="submit" className={styles.btnPrimary} disabled={loadingTaller}>
            {loadingTaller ? 'Buscando...' : 'Buscar Equipos'}
          </button>
        </form>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {/* GRID DE EQUIPOS DEL CLIENTE */}
      {busquedaEmail && equiposUsuario.length > 0 && (
        <>
          <div className={styles.headerActions}>
            <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Equipos Registrados</h3>
            <button className={styles.btnPrimary} onClick={() => setModalEquipo(true)}>
              + Registrar Nuevo Equipo
            </button>
          </div>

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
                  <strong>Especificaciones:</strong> {eq.especificaciones || 'No especificadas'} <br/><br/>
                  <strong>Observaciones:</strong> {eq.observaciones || 'Ninguna'}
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
        </>
      )}

      {/* MODAL NUEVO EQUIPO */}
      {modalEquipo && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h3>Registrar Nuevo Equipo</h3>

            <select
              value={nuevoEquipoForm.tipo}
              onChange={e => setNuevoEquipoForm({ ...nuevoEquipoForm, tipo: e.target.value })}
              className={styles.modalInput}
            >
              {TIPO_EQUIPO_OPTIONS.map(tipo => (
                <option key={tipo} value={tipo}>{tipo}</option>
              ))}
            </select>

            <input type="text" placeholder="Marca" value={nuevoEquipoForm.marca} onChange={e => setNuevoEquipoForm({ ...nuevoEquipoForm, marca: e.target.value })} className={styles.modalInput} />
            <input type="text" placeholder="Modelo" value={nuevoEquipoForm.modelo} onChange={e => setNuevoEquipoForm({ ...nuevoEquipoForm, modelo: e.target.value })} className={styles.modalInput} />
            <input type="text" placeholder="Serie/Número" value={nuevoEquipoForm.serie} onChange={e => setNuevoEquipoForm({ ...nuevoEquipoForm, serie: e.target.value })} className={styles.modalInput} />
            <textarea placeholder="Especificaciones" value={nuevoEquipoForm.especificaciones} onChange={e => setNuevoEquipoForm({ ...nuevoEquipoForm, especificaciones: e.target.value })} className={styles.modalInput} rows={2} />
            <textarea placeholder="Observaciones" value={nuevoEquipoForm.observaciones} onChange={e => setNuevoEquipoForm({ ...nuevoEquipoForm, observaciones: e.target.value })} className={styles.modalInput} rows={2} />

            <div className={styles.modalActions}>
              <button className={styles.btnCancel} onClick={() => setModalEquipo(false)}>Cancelar</button>
              <button className={styles.btnPrimary} onClick={handleGuardarEquipo}>Guardar Equipo</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL INTERVENCIÓN */}
      {modalIntervencion && equipoSeleccionado && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h3>Intervención - {equipoSeleccionado.marca} {equipoSeleccionado.modelo}</h3>

            <textarea placeholder="Problema Reportado" value={nuevaIntForm.problemaReportado} onChange={e => setNuevaIntForm({ ...nuevaIntForm, problemaReportado: e.target.value })} className={styles.modalInput} rows={2} />
            <textarea placeholder="Diagnóstico" value={nuevaIntForm.diagnostico} onChange={e => setNuevaIntForm({ ...nuevaIntForm, diagnostico: e.target.value })} className={styles.modalInput} rows={2} />
            <textarea placeholder="Solución Aplicada" value={nuevaIntForm.solucionAplicada} onChange={e => setNuevaIntForm({ ...nuevaIntForm, solucionAplicada: e.target.value })} className={styles.modalInput} rows={2} />
            <input type="number" placeholder="Precio de Servicios ($)" value={nuevaIntForm.precio || ''} onChange={e => setNuevaIntForm({ ...nuevaIntForm, precio: parseFloat(e.target.value) || 0 })} className={styles.modalInput} />
            <input type="text" placeholder="Técnico Responsable" value={nuevaIntForm.tecnicoResponsable} onChange={e => setNuevaIntForm({ ...nuevaIntForm, tecnicoResponsable: e.target.value })} className={styles.modalInput} />

            <div className={styles.modalActions}>
              <button className={styles.btnCancel} onClick={() => setModalIntervencion(false)}>Cancelar</button>
              <button className={styles.btnPrimary} onClick={handleGuardarIntervencion}>Guardar Registro</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL HISTORIAL */}
      {modalHistorial && equipoSeleccionado && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent} style={{ maxWidth: '700px' }}>
            <h3>Historial - {equipoSeleccionado.marca} {equipoSeleccionado.modelo}</h3>

            {historialEquipo.length > 0 ? (
              <div style={{ overflowX: 'auto' }}>
                <table className={styles.tableSmall}>
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Problema</th>
                      <th>Solución</th>
                      <th>Precio</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historialEquipo.map((int, i) => (
                      <tr key={i}>
                        <td>{new Date(int.fecha).toLocaleDateString('es-CL')}</td>
                        <td>{int.problemaReportado}</td>
                        <td>{int.solucionAplicada}</td>
                        <td style={{ color: 'var(--purple-light)', fontWeight: 'bold' }}>
                          ${int.precio.toLocaleString('es-CL')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ color: 'var(--gray)' }}>Este equipo no tiene intervenciones previas registradas.</p>
            )}

            <div className={styles.modalActions}>
              <button className={styles.btnCancel} onClick={() => setModalHistorial(false)}>Cerrar Ventana</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}