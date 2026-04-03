import { useEffect, useState } from 'react'
import api from '../services/api' // Usamos la nueva instancia en vez de fetch nativo
import styles from '../styles/Admin.module.css'

// Estos deben coincidir EXACTAMENTE con tu Enum en Java
const ESTADOS_DISPONIBLES = ['RECIBIDO', 'DIAGNOSTICO', 'REPARACION', 'LISTO', 'ENTREGADO']

interface Pedido {
  id: number;
  usuarioNombre: string;
  descripcion: string;
  estado: string;
  fechaCreacion: string;
}

function AdminPedidos() {
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPedidos()
  }, [])

  const fetchPedidos = async () => {
    try {
      // Llamada limpia con Axios (el interceptor pone el token)
      const res = await api.get('/pedidos/admin/todos')
      setPedidos(res.data)
    } catch (err) {
      console.error("Error cargando pedidos", err)
    } finally {
      setLoading(false)
    }
  }

  const handleCambioEstado = async (id: number, nuevoEstado: string) => {
    try {
      // Llamada limpia con Axios
      await api.put(`/pedidos/${id}/estado`, { estado: nuevoEstado })
      
      // Actualización optimista en la interfaz
      setPedidos(prev => prev.map(p => p.id === id ? { ...p, estado: nuevoEstado } : p))
    } catch (err) {
      alert("No se pudo actualizar el estado")
    }
  }

  if (loading) return <div className={styles.loading}>Cargando órdenes...</div>

  return (
    <div className={styles.adminContainer}>
      <h1 className={styles.adminTitle}>Gestión de Órdenes <span className={styles.accent}>Spicy</span></h1>
      
      <div className={styles.tableWrapper}>
        <table className={styles.adminTable}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Cliente</th>
              <th>Servicio / Equipo</th>
              <th>Estado</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {pedidos.map(p => (
              <tr key={p.id}>
                <td>#{p.id}</td>
                <td>{p.usuarioNombre}</td>
                <td className={styles.descCol}>{p.descripcion}</td>
                <td>
                  <span className={`${styles.statusBadge} ${styles[p.estado.toLowerCase()]}`}>
                    {p.estado}
                  </span>
                </td>
                <td>
                  <select 
                    className={styles.statusSelect}
                    value={p.estado}
                    onChange={(e) => handleCambioEstado(p.id, e.target.value)}
                  >
                    {ESTADOS_DISPONIBLES.map(e => (
                      <option key={e} value={e}>{e}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default AdminPedidos