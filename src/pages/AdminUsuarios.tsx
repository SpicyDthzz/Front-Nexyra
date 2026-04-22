import { useState } from 'react'
import { updateUsuario, toggleUsuario, deleteUsuario, type UsuarioAdmin } from '../services/adminService'
import styles from '../styles/AdminUsuarios.module.css'

interface AdminUsuariosProps {
  usuarios: UsuarioAdmin[]
  setUsuarios: (usuarios: UsuarioAdmin[]) => void
  loading: boolean
}

const ITEMS_POR_PAGINA = 10

export default function AdminUsuarios({ usuarios, setUsuarios, loading }: AdminUsuariosProps) {
  const [page, setPage] = useState(1)
  const [editando, setEditando] = useState<UsuarioAdmin | null>(null)
  const [editForm, setEditForm] = useState({ nombre: '', telefono: '' })

  const totalPages = Math.ceil(usuarios.length / ITEMS_POR_PAGINA) || 1
  const paginados = usuarios.slice((page - 1) * ITEMS_POR_PAGINA, page * ITEMS_POR_PAGINA)

  const handleToggle = async (id: number) => {
    await toggleUsuario(id)
    setUsuarios(usuarios.map(u => u.id === id ? { ...u, activo: !u.activo } : u))
  }

  const handleDelete = async (id: number) => {
    if (!confirm('¿Eliminar este usuario? Esta acción no se puede deshacer.')) return
    await deleteUsuario(id)
    setUsuarios(usuarios.filter(u => u.id !== id))
  }

  const handleEdit = (u: UsuarioAdmin) => {
    setEditando(u)
    setEditForm({ nombre: u.nombre, telefono: u.telefono || '' })
  }

  const handleSave = async () => {
    if (!editando) return
    const updated = await updateUsuario(editando.id, editForm)
    setUsuarios(usuarios.map(u => u.id === updated.id ? updated : u))
    setEditando(null)
  }

  if (loading) return <div className={styles.loading}>Cargando usuarios...</div>
  if (!usuarios.length) return <div className={styles.empty}>No hay usuarios registrados.</div>

  return (
    <div className={styles.wrapper}>
      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Email</th>
              <th>Teléfono</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Registro</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {paginados.map(u => (
              <tr key={u.id}>
                <td className={styles.cellId}>#{u.id}</td>

                <td className={styles.cellNombre}>
                  {editando?.id === u.id ? (
                    <input
                      className={styles.inlineInput}
                      value={editForm.nombre}
                      onChange={e => setEditForm({ ...editForm, nombre: e.target.value })}
                    />
                  ) : u.nombre}
                </td>

                <td className={styles.cellEmail}>{u.email}</td>

                <td>
                  {editando?.id === u.id ? (
                    <input
                      className={styles.inlineInput}
                      value={editForm.telefono}
                      onChange={e => setEditForm({ ...editForm, telefono: e.target.value })}
                    />
                  ) : (u.telefono || '—')}
                </td>

                <td>
                  <span className={`${styles.badge} ${u.roles.includes('ROLE_ADMIN') ? styles.badgeAdmin : styles.badgeUser}`}>
                    {u.roles.includes('ROLE_ADMIN') ? 'Admin' : 'Usuario'}
                  </span>
                </td>

                <td>
                  <span className={`${styles.badge} ${u.activo ? styles.badgeActive : styles.badgeInactive}`}>
                    {u.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </td>

                <td className={styles.cellFecha}>
                  {new Date(u.fechaRegistro).toLocaleDateString('es-CL')}
                </td>

                <td>
                  <div className={styles.actions}>
                    {editando?.id === u.id ? (
                      <>
                        <button className={styles.btnSave} onClick={handleSave}>Guardar</button>
                        <button className={styles.btnCancel} onClick={() => setEditando(null)}>Cancelar</button>
                      </>
                    ) : (
                      <>
                        <button className={styles.btnEdit} onClick={() => handleEdit(u)}>Editar</button>
                        <button
                          className={u.activo ? styles.btnToggleOn : styles.btnToggleOff}
                          onClick={() => handleToggle(u.id)}
                        >
                          {u.activo ? 'Desactivar' : 'Activar'}
                        </button>
                        <button className={styles.btnDelete} onClick={() => handleDelete(u.id)}>Eliminar</button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {usuarios.length > ITEMS_POR_PAGINA && (
          <div className={styles.pagination}>
            <button className={styles.pageBtn} disabled={page === 1} onClick={() => setPage(p => p - 1)}>
              ← Anterior
            </button>
            <span className={styles.pageInfo}>Página {page} de {totalPages}</span>
            <button className={styles.pageBtn} disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>
              Siguiente →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}