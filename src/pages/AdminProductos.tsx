import { useState, useRef } from 'react'
import { getProductosAdmin, createProducto, updateProducto, toggleProducto, type ProductoAdmin, type ProductoForm } from '../services/adminService'
import styles from '../styles/AdminDashboard.module.css'

interface AdminProductosProps {
  productos: ProductoAdmin[]
  setProductos: (productos: ProductoAdmin[]) => void
  loading: boolean
}

const CATEGORIAS_TIENDA = [
  'Procesadores', 'Placas Madres', 'Memorias RAM', 'Tarjetas de Video',
  'Almacenamiento', 'Fuentes de Poder', 'Gabinetes', 'Refrigeración',
  'Periféricos', 'Monitores', 'Notebooks'
]

const emptyProductoForm: ProductoForm = {
  nombre: '', descripcion: '', precio: 0,
  stock: 0, categoria: '', imagen: null,
}

export default function AdminProductos({ productos, setProductos, loading }: AdminProductosProps) {
  const [pageProductos, setPageProductos] = useState(1)
  const [modalProducto, setModalProducto] = useState<ProductoAdmin | null | 'nuevo'>(null)
  const [productoForm, setProductoForm] = useState<ProductoForm>(emptyProductoForm)
  const [error, setError] = useState<string | null>(null)
  const [archivoImagen, setArchivoImagen] = useState<File | null>(null)
  const [uploadingImg, setUploadingImg] = useState(false)
  const [previewImg, setPreviewImg] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const ITEMS_POR_PAGINA = 10
  const productosPaginados = productos.slice(
    (pageProductos - 1) * ITEMS_POR_PAGINA,
    pageProductos * ITEMS_POR_PAGINA
  )
  const totalPages = Math.ceil(productos.length / ITEMS_POR_PAGINA)

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setArchivoImagen(file)
    const reader = new FileReader()
    reader.onloadend = () => {
      setPreviewImg(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleEditProducto = (p: ProductoAdmin) => {
    setProductoForm({
      nombre: p.nombre, descripcion: p.descripcion || '',
      precio: p.precio, stock: p.stock,
      categoria: p.categoria || '', imagen: p.imagen,
    })
    setPreviewImg(p.imagen)
    setArchivoImagen(null)
    setModalProducto(p)
  }

  const handleNuevoProducto = () => {
    setProductoForm(emptyProductoForm)
    setPreviewImg(null)
    setArchivoImagen(null)
    setModalProducto('nuevo')
  }

  const handleProductoSave = async () => {
    if (!productoForm.categoria) {
      setError("Debes seleccionar una categoría")
      return
    }
    setError(null)
    setUploadingImg(true)

    try {
      const formData = new FormData()
      const productoBlob = new Blob([JSON.stringify(productoForm)], { type: 'application/json' })
      formData.append('producto', productoBlob)

      if (archivoImagen) {
        formData.append('imagen', archivoImagen)
      }

      if (modalProducto === 'nuevo') {
        const nuevo = await createProducto(formData as any)
        setProductos([nuevo, ...productos])
      } else if (modalProducto) {
        const updated = await updateProducto((modalProducto as ProductoAdmin).id, formData as any)
        setProductos(productos.map(p => p.id === updated.id ? updated : p))
      }
      setModalProducto(null)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setUploadingImg(false)
    }
  }

  const handleToggleProducto = async (id: number) => {
    await toggleProducto(id)
    setProductos(productos.map(p => p.id === id ? { ...p, activo: !p.activo } : p))
  }

  if (loading) return <div className={styles.loading}>Cargando productos...</div>

  return (
    <div className={styles.section}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>📦 Productos ({productos.length})</h2>
        <button className={styles.btnSuccess} onClick={handleNuevoProducto}>+ Nuevo Producto</button>
      </div>

      <table className={styles.table}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Categoría</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Activo</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {productosPaginados.map(p => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.nombre}</td>
              <td>{p.categoria}</td>
              <td>${p.precio.toLocaleString('es-CL')}</td>
              <td>{p.stock}</td>
              <td>
                <button
                  className={p.activo ? styles.badgeActive : styles.badgeInactive}
                  onClick={() => handleToggleProducto(p.id)}
                >
                  {p.activo ? '✓' : '✗'}
                </button>
              </td>
              <td className={styles.actions}>
                <button className={styles.btnWarning} onClick={() => handleEditProducto(p)}>Editar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className={styles.pagination}>
        {Array.from({ length: totalPages }).map((_, i) => (
          <button
            key={i + 1}
            className={pageProductos === i + 1 ? styles.active : ''}
            onClick={() => setPageProductos(i + 1)}
          >
            {i + 1}
          </button>
        ))}
      </div>

      {/* Modal Producto */}
      {modalProducto && (
        <div className={styles.modal}>
          <div className={styles.modalContent}>
            <h3>{modalProducto === 'nuevo' ? 'Nuevo Producto' : 'Editar Producto'}</h3>

            {error && <div className={styles.error}>{error}</div>}

            <input
              type="text"
              placeholder="Nombre"
              value={productoForm.nombre}
              onChange={e => setProductoForm({ ...productoForm, nombre: e.target.value })}
              className={styles.input}
            />

            <select
              value={productoForm.categoria}
              onChange={e => setProductoForm({ ...productoForm, categoria: e.target.value })}
              className={styles.input}
            >
              <option value="">Seleccionar Categoría</option>
              {CATEGORIAS_TIENDA.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>

            <textarea
              placeholder="Descripción"
              value={productoForm.descripcion}
              onChange={e => setProductoForm({ ...productoForm, descripcion: e.target.value })}
              className={styles.input}
              rows={3}
            />

            <input
              type="number"
              placeholder="Precio"
              value={productoForm.precio}
              onChange={e => setProductoForm({ ...productoForm, precio: parseFloat(e.target.value) })}
              className={styles.input}
            />

            <input
              type="number"
              placeholder="Stock"
              value={productoForm.stock}
              onChange={e => setProductoForm({ ...productoForm, stock: parseInt(e.target.value) })}
              className={styles.input}
            />

            <div className={styles.uploadBox}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                style={{ display: 'none' }}
              />
              <button onClick={() => fileInputRef.current?.click()} className={styles.btnInfo}>
                Subir Imagen
              </button>
              {previewImg && <img src={previewImg} alt="Preview" style={{ maxWidth: '100px', marginTop: '10px' }} />}
            </div>

            <div className={styles.modalActions}>
              <button className={styles.btnSuccess} onClick={handleProductoSave} disabled={uploadingImg}>
                {uploadingImg ? 'Guardando...' : 'Guardar'}
              </button>
              <button className={styles.btnCancel} onClick={() => setModalProducto(null)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
