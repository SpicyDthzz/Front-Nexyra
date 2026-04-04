import { useState } from 'react'
import {
  getMisEquipos, registrarEquipoAdmin, agregarIntervencionAdmin, getDetallesEquipo,
  type Equipo, type Intervencion
} from '../services/historialService'
import { type UsuarioAdmin } from '../services/adminService'
import styles from '../styles/AdminDashboard.module.css'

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

  const buscarEquiposCliente = async () => {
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
    <div className={styles.section}>
      <h2>🔧 Taller Técnico</h2>

      <div className={styles.tallerSearch}>
        <input
          type="email"
          placeholder="Ingresa email del cliente..."
          value={busquedaEmail}
          onChange={e => setBusquedaEmail(e.target.value)}
          className={styles.input}
        />
        <button className={styles.btnSuccess} onClick={buscarEquiposCliente} disabled={loadingTaller}>
          {loadingTaller ? 'Buscando...' : 'Buscar Equipos'}
        </button>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {busquedaEmail && equiposUsuario.length > 0 && (
        <>
          <button className={styles.btnPrimary} onClick={() => setModalEquipo(true)}>
            + Registrar Nuevo Equipo
          </button>

          <table className={styles.table}>
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Marca</th>
                <th>Modelo</th>
                <th>Serie</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {equiposUsuario.map(eq => (
                <tr key={eq.id}>
                  <td>{eq.tipo}</td>
                  <td>{eq.marca}</td>
                  <td>{eq.modelo}</td>
                  <td>{eq.serie}</td>
                  <td>
                    <span className={eq.estado === 'ACTIVO' ? styles.badgeActive : styles.badgeInactive}>
                      {eq.estado}
                    </span>
                  </td>
                  <td className={styles.actions}>
                    <button className={styles.btnInfo} onClick={() => abrirHistorial(eq)}>Ver Historial</button>
                    <button className={styles.btnWarning} onClick={() => {
                      setEquipoSeleccionado(eq)
                      setModalIntervencion(true)
                    }}>
                      + Intervención
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {/* Modal Nuevo Equipo */}
      {modalEquipo && (
        <div className={styles.modal}>
          <div className={styles.modalContent}>
            <h3>Registrar Nuevo Equipo</h3>

            <select
              value={nuevoEquipoForm.tipo}
              onChange={e => setNuevoEquipoForm({ ...nuevoEquipoForm, tipo: e.target.value })}
              className={styles.input}
            >
              {TIPO_EQUIPO_OPTIONS.map(tipo => (
                <option key={tipo} value={tipo}>{tipo}</option>
              ))}
            </select>

            <input type="text" placeholder="Marca" value={nuevoEquipoForm.marca} onChange={e => setNuevoEquipoForm({ ...nuevoEquipoForm, marca: e.target.value })} className={styles.input} />
            <input type="text" placeholder="Modelo" value={nuevoEquipoForm.modelo} onChange={e => setNuevoEquipoForm({ ...nuevoEquipoForm, modelo: e.target.value })} className={styles.input} />
            <input type="text" placeholder="Serie/Número" value={nuevoEquipoForm.serie} onChange={e => setNuevoEquipoForm({ ...nuevoEquipoForm, serie: e.target.value })} className={styles.input} />
            <textarea placeholder="Especificaciones" value={nuevoEquipoForm.especificaciones} onChange={e => setNuevoEquipoForm({ ...nuevoEquipoForm, especificaciones: e.target.value })} className={styles.input} rows={2} />
            <textarea placeholder="Observaciones" value={nuevoEquipoForm.observaciones} onChange={e => setNuevoEquipoForm({ ...nuevoEquipoForm, observaciones: e.target.value })} className={styles.input} rows={2} />

            <div className={styles.modalActions}>
              <button className={styles.btnSuccess} onClick={handleGuardarEquipo}>Guardar</button>
              <button className={styles.btnCancel} onClick={() => setModalEquipo(false)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Intervención */}
      {modalIntervencion && equipoSeleccionado && (
        <div className={styles.modal}>
          <div className={styles.modalContent}>
            <h3>Registrar Intervención - {equipoSeleccionado.marca} {equipoSeleccionado.modelo}</h3>

            <textarea placeholder="Problema Reportado" value={nuevaIntForm.problemaReportado} onChange={e => setNuevaIntForm({ ...nuevaIntForm, problemaReportado: e.target.value })} className={styles.input} rows={2} />
            <textarea placeholder="Diagnóstico" value={nuevaIntForm.diagnostico} onChange={e => setNuevaIntForm({ ...nuevaIntForm, diagnostico: e.target.value })} className={styles.input} rows={2} />
            <textarea placeholder="Solución Aplicada" value={nuevaIntForm.solucionAplicada} onChange={e => setNuevaIntForm({ ...nuevaIntForm, solucionAplicada: e.target.value })} className={styles.input} rows={2} />
            <input type="number" placeholder="Precio de Servicios" value={nuevaIntForm.precio} onChange={e => setNuevaIntForm({ ...nuevaIntForm, precio: parseFloat(e.target.value) })} className={styles.input} />
            <input type="text" placeholder="Técnico Responsable" value={nuevaIntForm.tecnicoResponsable} onChange={e => setNuevaIntForm({ ...nuevaIntForm, tecnicoResponsable: e.target.value })} className={styles.input} />

            <div className={styles.modalActions}>
              <button className={styles.btnSuccess} onClick={handleGuardarIntervencion}>Guardar</button>
              <button className={styles.btnCancel} onClick={() => setModalIntervencion(false)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Historial */}
      {modalHistorial && equipoSeleccionado && (
        <div className={styles.modal}>
          <div className={styles.modalContent}>
            <h3>Historial - {equipoSeleccionado.marca} {equipoSeleccionado.modelo}</h3>

            {historialEquipo.length > 0 ? (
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
                      <td>${int.precio.toLocaleString('es-CL')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p>Sin intervenciones registradas</p>
            )}

            <button className={styles.btnCancel} onClick={() => setModalHistorial(false)}>Cerrar</button>
          </div>
        </div>
      )}
    </div>
  )
}
