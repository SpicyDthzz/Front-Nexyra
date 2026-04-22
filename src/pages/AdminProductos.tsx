import { useState, useRef } from 'react'
import {
  createProducto, updateProducto, toggleProducto,
  type ProductoAdmin, type ProductoForm
} from '../services/adminService'
import styles from '../styles/AdminProductos.module.css'

interface AdminProductosProps {
  productos: ProductoAdmin[]
  setProductos: (productos: ProductoAdmin[]) => void
  loading: boolean
  esVistaEquipos?: boolean // NUEVA PROP: Para diferenciar Componentes de PCs
}

// Categorías originales para la tienda
const CATEGORIAS_COMPONENTES = [
  'Procesadores', 'Placas Madres', 'Memorias RAM', 'Tarjetas de Video',
  'Almacenamiento', 'Fuentes de Poder', 'Gabinetes', 'Refrigeración',
  'Periféricos', 'Monitores', 'Notebooks'
]

// Categorías exclusivas para PCs armados
const CATEGORIAS_EQUIPOS = ['EQUIPO_GAMER', 'EQUIPO_OFICINA', 'EQUIPO_COTIDIANO']

const EMPTY_FORM: ProductoForm = {
  nombre: '', descripcion: '', precio: 0, stock: 0, categoria: '', imagen: null
}

const ITEMS_POR_PAGINA = 10

export default function AdminProductos({ productos, setProductos, loading, esVistaEquipos }: AdminProductosProps) {
  const [page, setPage] = useState(1)
  const [modal, setModal] = useState<ProductoAdmin | 'nuevo' | null>(null)
  const [form, setForm] = useState<ProductoForm>(EMPTY_FORM)
  const [error, setError] = useState<string | null>(null)
  const [archivo, setArchivo] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const totalPages = Math.ceil(productos.length / ITEMS_POR_PAGINA) || 1
  const paginados = productos.slice((page - 1) * ITEMS_POR_PAGINA, page * ITEMS_POR_PAGINA)

  // NUEVO: Determinamos qué categorías mostrar en el modal
  const categoriasAMostrar = esVistaEquipos ? CATEGORIAS_EQUIPOS : CATEGORIAS_COMPONENTES

  const abrirNuevo = () => {
    setForm(EMPTY_FORM)
    setPreview(null)
    setArchivo(null)
    setError(null)
    setModal('nuevo')
  }

  const abrirEditar = (p: ProductoAdmin) => {
    setForm({ nombre: p.nombre, descripcion: p.descripcion || '', precio: p.precio, stock: p.stock, categoria: p.categoria || '', imagen: p.imagen })
    setPreview(p.imagen)
    setArchivo(null)
    setError(null)
    setModal(p)
  }

  const cerrarModal = () => { setModal(null); setError(null) }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setArchivo(file)
    const reader = new FileReader()
    reader.onloadend = () => setPreview(reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    if (!form.categoria) { setError('Debes seleccionar una categoría'); return }
    if (!form.nombre.trim()) { setError('El nombre es obligatorio'); return }
    setError(null)
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('producto', new Blob([JSON.stringify(form)], { type: 'application/json' }))
      if (archivo) formData.append('imagen', archivo)

      if (modal === 'nuevo') {
        const nuevo = await createProducto(formData as any)
        setProductos([nuevo, ...productos])
      } else if (modal) {
        const updated = await updateProducto((modal as ProductoAdmin).id, formData as any)
        setProductos(productos.map(p => p.id === updated.id ? updated : p))
      }
      cerrarModal()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }

  const handleToggle = async (id: number) => {
    await toggleProducto(id)
    setProductos(productos.map(p => p.id === id ? { ...p, activo: !p.activo } : p))
  }

  const stockBadgeClass = (stock: number) => {
    if (stock === 0) return styles.badgeStockEmpty
    if (stock <= 3) return styles.badgeStockLow
    return styles.badgeStockOk
  }

  if (loading) return <div className={styles.loading}>Cargando productos...</div>

  return (
    <div className={styles.wrapper}>
      <div className={styles.toolbar}>
        {/* NUEVO: El texto del botón cambia según la vista */}
        <button className={styles.btnNew} onClick={abrirNuevo}>
          {esVistaEquipos ? '+ Nuevo PC Armado' : '+ Nuevo producto'}
        </button>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Imagen</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {paginados.map(p => (
              <tr key={p.id}>
                <td className={styles.cellId}>#{p.id}</td>

                <td>
                  {p.imagen
                    ? <img src={p.imagen} alt={p.nombre} className={styles.imgThumb} />
                    : <div className={styles.imgPlaceholder}>📦</div>
                  }
                </td>

                <td className={styles.cellNombre}>{p.nombre}</td>
                <td className={styles.cellCategoria}>{p.categoria || '—'}</td>
                <td>${p.precio.toLocaleString('es-CL')}</td>

                <td>
                  <span className={`${styles.badge} ${stockBadgeClass(p.stock)}`}>
                    {p.stock} uds
                  </span>
                </td>

                <td>
                  <span className={`${styles.badge} ${p.activo ? styles.badgeActive : styles.badgeInactive}`}>
                    {p.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </td>

                <td>
                  <div className={styles.actions}>
                    <button className={styles.btnEdit} onClick={() => abrirEditar(p)}>Editar</button>
                    <button
                      className={p.activo ? styles.btnToggleOn : styles.btnToggleOff}
                      onClick={() => handleToggle(p.id)}
                    >
                      {p.activo ? 'Desactivar' : 'Activar'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {productos.length > ITEMS_POR_PAGINA && (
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

      {/* ─── Modal ─── */}
      {modal && (
        <div className={styles.modalOverlay} onClick={cerrarModal}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <h2 className={styles.modalTitle}>
              {/* NUEVO: Título dinámico */}
              {modal === 'nuevo' 
                ? (esVistaEquipos ? 'Nuevo PC Armado' : 'Nuevo producto') 
                : (esVistaEquipos ? 'Editar PC' : 'Editar producto')}
            </h2>

            {error && <div className={styles.error}>{error}</div>}

            <div className={styles.modalGrid}>
              <div className={styles.modalField}>
                <label>Nombre *</label>
                <input
                  className={styles.modalInput}
                  value={form.nombre}
                  onChange={e => setForm({ ...form, nombre: e.target.value })}
                />
              </div>
              <div className={styles.modalField}>
                <label>Categoría *</label>
                <select
                  className={styles.modalInput}
                  value={form.categoria}
                  onChange={e => setForm({ ...form, categoria: e.target.value })}
                >
                  <option value="" disabled>Selecciona una categoría</option>
                  {/* NUEVO: Usamos las categorías filtradas */}
                  {categoriasAMostrar.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className={styles.modalField}>
                <label>Precio (CLP) *</label>
                <input
                  type="number"
                  className={styles.modalInput}
                  value={form.precio}
                  onChange={e => setForm({ ...form, precio: Number(e.target.value) })}
                />
              </div>
              <div className={styles.modalField}>
                <label>Stock *</label>
                <input
                  type="number"
                  className={styles.modalInput}
                  value={form.stock}
                  onChange={e => setForm({ ...form, stock: Number(e.target.value) })}
                />
              </div>
            </div>

            <div className={styles.modalField}>
              {/* NUEVO: Label dinámico para la descripción */}
              <label>{esVistaEquipos ? 'Especificaciones Técnicas (CPU, GPU, RAM...)' : 'Descripción'}</label>
              <textarea
                className={styles.modalTextarea}
                rows={3}
                value={form.descripcion}
                onChange={e => setForm({ ...form, descripcion: e.target.value })}
              />
            </div>

            <div className={styles.modalField}>
              <label>Imagen del producto</label>
              <div className={styles.imageUploader} onClick={() => fileRef.current?.click()}>
                {preview ? (
                  <img src={preview} alt="Preview" className={styles.imagePreview} />
                ) : (
                  <div className={styles.imagePlaceholder}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="3" width="18" height="18" rx="2"/>
                      <circle cx="8.5" cy="8.5" r="1.5"/>
                      <polyline points="21 15 16 10 5 21"/>
                    </svg>
                    <span>{uploading ? 'Procesando...' : 'Clic para subir imagen'}</span>
                    <span className={styles.imageHint}>JPG, PNG o WebP · Máx 5MB</span>
                  </div>
                )}
              </div>
              {preview && !uploading && (
                <button
                  className={styles.removeImgBtn}
                  onClick={() => { setPreview(null); setArchivo(null); setForm(f => ({ ...f, imagen: null })) }}
                >
                  Quitar imagen
                </button>
              )}
              <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
            </div>

            <div className={styles.modalActions}>
              <button className={styles.btnModalCancel} onClick={cerrarModal}>Cancelar</button>
              <button className={styles.btnModalSave} onClick={handleSave} disabled={uploading}>
                {uploading ? 'Subiendo...' : modal === 'nuevo' ? 'Confirmar' : 'Guardar cambios'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}