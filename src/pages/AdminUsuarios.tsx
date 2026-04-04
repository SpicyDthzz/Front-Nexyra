import { useState } from 'react'
import { getUsuarios, updateUsuario, toggleUsuario, deleteUsuario, type UsuarioAdmin } from '../services/adminService'
import styles from '../styles/AdminDashboard.module.css'

interface AdminUsuariosProps {
  usuarios: UsuarioAdmin[]
  setUsuarios: (usuarios: UsuarioAdmin[]) => void
  loading: boolean
}

export default function AdminUsuarios({ usuarios, setUsuarios, loading }: AdminUsuariosProps) {
  const [pageUsuarios, setPageUsuarios] = useState(1)
  const [editando, setEditando] = useState<UsuarioAdmin | null>(null)
  const [editForm, setEditForm] = useState({ nombre: '', telefono: '' })

  const ITEMS_POR_PAGINA = 10
  const usuariosPaginados = usuarios.slice(
    (pageUsuarios - 1) * ITEMS_POR_PAGINA,
    pageUsuarios * ITEMS_POR_PAGINA
  )
  const totalPages = Math.ceil(usuarios.length / ITEMS_POR_PAGINA)

  const handleToggleUsuario = async (id: number) => {
    await toggleUsuario(id)
    setUsuarios(usuarios.map(u => u.id === id ? { ...u, activo: !u.activo } : u))
  }

  const handleDeleteUsuario = async (id: number) => {
    if (!confirm('¿Eliminar este usuario?')) return
    await deleteUsuario(id)
    setUsuarios(usuarios.filter(u => u.id !== id))
  }

  const handleEditUsuario = (u: UsuarioAdmin) => {
    setEditando(u)
    setEditForm({ nombre: u.nombre, telefono: u.telefono || '' })
  }

  const handleEditSave = async () => {
    if (!editando) return
    const updated = await updateUsuario(editando.id, editForm)
    setUsuarios(usuarios.map(u => u.id === updated.id ? updated : u))
    setEditando(null)
  }

  if (loading) return <div className={styles.loading}>Cargando usuarios...</div>

  return (
    <div className={styles.section}>
      <h2>👥 Gestión de Usuarios ({usuarios.length})</h2>

      <table className={styles.table}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Email</th>
            <th>Teléfono</th>
            <th>Activo</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {usuariosPaginados.map(u => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>
                {editando?.id === u.id ? (
                  <input
                    value={editForm.nombre}
                    onChange={e => setEditForm({ ...editForm, nombre: e.target.value })}
                    className={styles.input}
                  />
                ) : (
                  u.nombre
                )}
              </td>
              <td>{u.email}</td>
              <td>
                {editando?.id === u.id ? (
                  <input
                    value={editForm.telefono}
                    onChange={e => setEditForm({ ...editForm, telefono: e.target.value })}
                    className={styles.input}
                  />
                ) : (
                  u.telefono || '-'
                )}
              </td>
              <td>
                <button
                  className={u.activo ? styles.badgeActive : styles.badgeInactive}
                  onClick={() => handleToggleUsuario(u.id)}
                >
                  {u.activo ? '✓ Activo' : '✗ Inactivo'}
                </button>
              </td>
              <td className={styles.actions}>
                {editando?.id === u.id ? (
                  <>
                    <button className={styles.btnSuccess} onClick={handleEditSave}>Guardar</button>
                    <button className={styles.btnCancel} onClick={() => setEditando(null)}>Cancelar</button>
                  </>
                ) : (
                  <>
                    <button className={styles.btnWarning} onClick={() => handleEditUsuario(u)}>Editar</button>
                    <button className={styles.btnDanger} onClick={() => handleDeleteUsuario(u.id)}>Eliminar</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className={styles.pagination}>
        {Array.from({ length: totalPages }).map((_, i) => (
          <button
            key={i + 1}
            className={pageUsuarios === i + 1 ? styles.active : ''}
            onClick={() => setPageUsuarios(i + 1)}
          >
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  )
}
