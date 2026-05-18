import { useState, useRef } from 'react'
import {
  createProducto, updateProducto, toggleProducto,
  type ProductoAdmin, type ProductoForm
} from '../services/adminService'
import styles from '../styles/AdminProductos.module.css'

interface AdminProductosProps {
  productos: ProductoAdmin[]
  setProductos: (productos: ProductoAdmin[]) => void
  refetchProductos?: () => Promise<void>
  loading: boolean
  esVistaEquipos?: boolean
}

const CATEGORIAS_COMPONENTES = [
  'Procesadores', 'Placas Madres', 'Memorias RAM', 'Tarjetas de Video',
  'Almacenamiento', 'Fuentes de Poder', 'Gabinetes', 'Refrigeración',
  'Periféricos', 'Monitores', 'Notebooks'
]

const CATEGORIAS_EQUIPOS = ['EQUIPO_GAMER', 'EQUIPO_OFICINA', 'EQUIPO_COTIDIANO']

const EMPTY_FORM: ProductoForm = {
  nombre: '', descripcion: '', precio: 0, stock: 0, categoria: '', imagen: null
}

const ITEMS_POR_PAGINA = 10

export default function AdminProductos({ productos, setProductos, refetchProductos, loading, esVistaEquipos }: AdminProductosProps) {
  const [page, setPage] = useState(1)
  const [modal, setModal] = useState<ProductoAdmin | 'nuevo' | null>(null)
  const [form, setForm] = useState<ProductoForm>(EMPTY_FORM)
  const [error, setError] = useState<string | null>(null)
  const [archivo, setArchivo] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  type GaleriaItem = { type: 'existing'; url: string } | { type: 'new'; file: File; preview: string }
  const [galeriaItems, setGaleriaItems] = useState<GaleriaItem[]>([])
  const fileGaleriaRef = useRef<HTMLInputElement>(null)

  const totalPages = Math.ceil(productos.length / ITEMS_POR_PAGINA) || 1
  const paginados = productos.slice((page - 1) * ITEMS_POR_PAGINA, page * ITEMS_POR_PAGINA)

  const categoriasAMostrar = esVistaEquipos ? CATEGORIAS_EQUIPOS : CATEGORIAS_COMPONENTES

  const abrirNuevo = () => {
    setForm(EMPTY_FORM)
    setPreview(null)
    setArchivo(null)
    setGaleriaItems([])
    setError(null)
    setModal('nuevo')
  }

  const abrirEditar = (p: ProductoAdmin) => {
    setForm({ nombre: p.nombre, descripcion: p.descripcion || '', precio: p.precio, stock: p.stock, categoria: p.categoria || '', imagen: p.imagen })
    setPreview(p.imagen)
    setArchivo(null)
    setGaleriaItems((p.galeria || []).map(url => ({ type: 'existing' as const, url })))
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

  // ─── NUEVA FUNCIÓN: CARGA MÚLTIPLE ───
  const handleGaleriaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return
    files.forEach(file => {
      const reader = new FileReader()
      reader.onloadend = () => {
        setGaleriaItems(prev => [...prev, { type: 'new', file, preview: reader.result as string }])
      }
      reader.readAsDataURL(file)
    })
    e.target.value = ''
  }

  const handleSave = async () => {
    if (!form.categoria) { setError('Debes seleccionar una categoría'); return }
    if (!form.nombre.trim()) { setError('El nombre es obligatorio'); return }
    setError(null)
    setUploading(true)
    try {
      const existingUrls = galeriaItems.filter(i => i.type === 'existing').map(i => (i as { type: 'existing'; url: string }).url)
      const newFiles = galeriaItems.filter(i => i.type === 'new').map(i => (i as { type: 'new'; file: File; preview: string }).file)

      const formData = new FormData()
      formData.append('producto', new Blob([JSON.stringify({ ...form, galeria: existingUrls })], { type: 'application/json' }))

      if (archivo) formData.append('imagen', archivo)
      newFiles.forEach(f => formData.append('galeria', f))

      if (modal === 'nuevo') {
        const nuevo = await createProducto(formData as any)
        if (refetchProductos) await refetchProductos()
        else setProductos([nuevo, ...productos])
      } else if (modal) {
        const updated = await updateProducto((modal as ProductoAdmin).id, formData as any)
        if (refetchProductos) await refetchProductos()
        else setProductos(productos.map(p => p.id === updated.id ? updated : p))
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

      {modal && (
        <div className={styles.modalOverlay} onClick={cerrarModal}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <h2 className={styles.modalTitle}>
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
                  {categoriasAMostrar.map(cat => (
                    <option key={cat} value={cat}>{cat.replace('EQUIPO_', '')}</option>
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
              <label>{esVistaEquipos ? 'Especificaciones Técnicas (CPU, GPU, RAM...)' : 'Descripción'}</label>
              <textarea
                className={styles.modalTextarea}
                rows={3}
                value={form.descripcion}
                onChange={e => setForm({ ...form, descripcion: e.target.value })}
              />
            </div>

            {/* SECCIÓN DE IMÁGENES: Principal y Galería */}
            <div className={styles.modalImageGrid}>
              <div className={styles.modalField}>
                <label>Imagen Principal</label>
                <div className={styles.imageUploader} onClick={() => fileRef.current?.click()}>
                  {preview ? (
                    <img src={preview} alt="Preview" className={styles.imagePreview} />
                  ) : (
                    <div className={styles.imagePlaceholder}>
                      <span>Principal</span>
                    </div>
                  )}
                </div>
                <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
              </div>

              <div className={styles.modalField}>
                <label>Galería (Otros ángulos)</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.4rem' }}>
                  {galeriaItems.map((item, idx) => (
                    <div key={idx} style={{ position: 'relative', width: '80px', height: '80px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border)', background: 'var(--dark3)' }}>
                      <img
                        src={item.type === 'existing' ? item.url : item.preview}
                        alt={`Galería ${idx + 1}`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      <button
                        onClick={() => setGaleriaItems(prev => prev.filter((_, i) => i !== idx))}
                        style={{ position: 'absolute', top: '3px', right: '3px', width: '20px', height: '20px', borderRadius: '50%', background: 'rgba(239,68,68,0.9)', border: 'none', color: '#fff', fontSize: '11px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}
                      >✕</button>
                    </div>
                  ))}
                  <button
                    onClick={() => fileGaleriaRef.current?.click()}
                    style={{ width: '80px', height: '80px', borderRadius: '8px', border: '2px dashed var(--border)', background: 'var(--dark3)', color: 'var(--gray)', fontSize: '1.5rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'border-color 0.2s' }}
                  >+</button>
                </div>
                <input ref={fileGaleriaRef} type="file" multiple accept="image/*" style={{ display: 'none' }} onChange={handleGaleriaUpload} />
              </div>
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