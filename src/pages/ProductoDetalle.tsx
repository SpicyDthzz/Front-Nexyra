import { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getProductoById, type Producto } from '../services/productoService'
import { getResenasPorProducto, crearResena, type ResenaResponse } from '../services/resenaService'
import { agregarAlCarrito } from '../services/carritoService'
import { useNotificationStore } from '../lib/notificationStore'
import { useAuthStore } from '@/shared/store/authStore'
import api from '@/shared/services/api'
import Navbar from '../components/Navbar'
import styles from '../styles/ProductoDetalle.module.css'

function Estrellas({ calificacion, interactiva = false, onChange = () => {} }: {
  calificacion: number; interactiva?: boolean; onChange?: (v: number) => void
}) {
  return (
    <div className={styles.estrellas}>
      {[1, 2, 3, 4, 5].map(s => (
        <svg key={s} viewBox="0 0 24 24"
          fill={s <= calificacion ? '#fbbf24' : 'none'}
          stroke={s <= calificacion ? '#fbbf24' : '#6b7280'}
          strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
          className={`${styles.estrella} ${interactiva ? styles.estrellaInteractiva : ''}`}
          onClick={() => interactiva && onChange(s)}
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </div>
  )
}

function ProductoDetalle() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const showNotification = useNotificationStore(s => s.showNotification)

  const [producto, setProducto] = useState<Producto | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [imgPrincipal, setImgPrincipal] = useState<string | null>(null)
  const [cantidad, setCantidad] = useState(1)
  const [agregando, setAgregando] = useState(false)

  const [resenas, setResenas] = useState<ResenaResponse[]>([])
  const [miCalificacion, setMiCalificacion] = useState(0)
  const [miComentario, setMiComentario] = useState('')
  const [enviandoResena, setEnviandoResena] = useState(false)

  const [restockEmail, setRestockEmail] = useState('')
  const [restockMsg, setRestockMsg] = useState<string | null>(null)
  const [restockLoading, setRestockLoading] = useState(false)

  useEffect(() => {
    if (!id) return
    const numId = parseInt(id)
    if (isNaN(numId)) { setError('Producto no válido'); setLoading(false); return }

    Promise.all([
      getProductoById(numId),
      getResenasPorProducto(numId),
    ]).then(([p, r]) => {
      setProducto(p)
      setImgPrincipal(p.imagen)
      setResenas(r)
    }).catch(() => {
      setError('Producto no encontrado')
    }).finally(() => setLoading(false))
  }, [id])

  const handleAgregar = async () => {
    if (!producto) return
    setAgregando(true)
    try {
      await agregarAlCarrito(producto.id, cantidad)
      showNotification('¡Agregado al carrito!')
    } catch (err: unknown) {
      setError((err as Error).message)
      setTimeout(() => setError(null), 3000)
    } finally {
      setAgregando(false)
    }
  }

  const handleRestockSubmit = async () => {
    if (!restockEmail.trim() || !producto) return
    setRestockLoading(true)
    try {
      await api.post('/restock/registrar', { productoId: producto.id, email: restockEmail })
      setRestockMsg('ok')
    } catch (err: unknown) {
      setRestockMsg((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Ya estás registrado para este producto.')
    } finally {
      setRestockLoading(false)
    }
  }

  const handleEnviarResena = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isAuthenticated) return navigate('/login')
    if (!producto || miCalificacion === 0) return
    setEnviandoResena(true)
    try {
      const nueva = await crearResena({ productoId: producto.id, calificacion: miCalificacion, comentario: miComentario })
      setResenas([nueva, ...resenas])
      setMiCalificacion(0); setMiComentario('')
      showNotification('¡Reseña enviada!')
    } catch (err: unknown) {
      setError((err as Error).message)
    } finally {
      setEnviandoResena(false)
    }
  }

  if (loading) return (
    <div className={styles.page}>
      <Navbar />
      <div className={styles.loading}>Cargando producto...</div>
    </div>
  )

  if (error || !producto) return (
    <div className={styles.page}>
      <Navbar />
      <div className={styles.notFound}>
        <h2>{error || 'Producto no encontrado'}</h2>
        <Link to="/tienda" className={styles.backBtn}>← Volver a la tienda</Link>
      </div>
    </div>
  )

  const formatPrecio = (p: number) => `$${p.toLocaleString('es-CL')}`
  const promedio = resenas.length > 0
    ? (resenas.reduce((a, r) => a + r.calificacion, 0) / resenas.length).toFixed(1)
    : '0'

  return (
    <div className={styles.page}>
      <Helmet>
        <title>{producto.nombre} | Nexyra</title>
        <meta name="description" content={producto.descripcion ? producto.descripcion.slice(0, 155) : `Compra ${producto.nombre} en Nexyra. Stock disponible y envío gratis.`} />
        <meta property="og:title" content={`${producto.nombre} — Nexyra`} />
        <meta property="og:description" content={producto.descripcion?.slice(0, 155) ?? ''} />
        {producto.imagen && <meta property="og:image" content={producto.imagen} />}
      </Helmet>
      <Navbar />

      <div className={styles.container}>
        <div className={styles.breadcrumb}>
          <Link to="/tienda" className={styles.breadcrumbLink}>Tienda</Link>
          <span className={styles.breadcrumbSep}>/</span>
          {producto.categoria && <><span className={styles.breadcrumbLink}>{producto.categoria}</span><span className={styles.breadcrumbSep}>/</span></>}
          <span className={styles.breadcrumbCurrent}>{producto.nombre}</span>
        </div>

        <div className={styles.productRow}>
          {/* Galería */}
          <div className={styles.galeria}>
            <div className={styles.imgBox}>
              {imgPrincipal
                ? <img src={imgPrincipal} alt={producto.nombre} className={styles.mainImg} />
                : <div className={styles.imgPlaceholder}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg></div>
              }
            </div>
            {producto.galeria && producto.galeria.length > 0 && (
              <div className={styles.thumbs}>
                <div
                  className={`${styles.thumb} ${imgPrincipal === producto.imagen ? styles.thumbActiva : ''}`}
                  onClick={() => setImgPrincipal(producto.imagen)}
                >
                  <img src={producto.imagen || ''} alt="Principal" />
                </div>
                {producto.galeria.map((url, i) => (
                  <div
                    key={i}
                    className={`${styles.thumb} ${imgPrincipal === url ? styles.thumbActiva : ''}`}
                    onClick={() => setImgPrincipal(url)}
                  >
                    <img src={url} alt={`Imagen ${i + 1}`} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className={styles.info}>
            {producto.categoria && <span className={styles.categoria}>{producto.categoria}</span>}
            <h1 className={styles.nombre}>{producto.nombre}</h1>

            <div className={styles.ratingRow}>
              <Estrellas calificacion={Math.round(Number(promedio))} />
              <span className={styles.ratingText}>{promedio} ({resenas.length} opiniones)</span>
            </div>

            <p className={styles.precio}>{formatPrecio(producto.precio)}</p>

            <div className={styles.stockRow}>
              {producto.stock === 0
                ? <span className={`${styles.stockBadge} ${styles.stockNone}`}>Sin stock</span>
                : producto.stock <= 3
                ? <span className={`${styles.stockBadge} ${styles.stockLow}`}>¡Últimas {producto.stock} unidades!</span>
                : <span className={`${styles.stockBadge} ${styles.stockOk}`}>En stock · {producto.stock} disponibles</span>
              }
            </div>

            {producto.descripcion && (
              <p className={styles.descripcion}>{producto.descripcion}</p>
            )}

            <hr className={styles.sep} />

            {producto.stock > 0 ? (
              <>
                <div className={styles.cantidadRow}>
                  <span className={styles.cantidadLabel}>Cantidad</span>
                  <div className={styles.cantidadControl}>
                    <button className={styles.cantBtn} onClick={() => setCantidad(q => Math.max(1, q - 1))} disabled={cantidad <= 1}>−</button>
                    <span className={styles.cantNum}>{cantidad}</span>
                    <button className={styles.cantBtn} onClick={() => setCantidad(q => Math.min(producto.stock, q + 1))} disabled={cantidad >= producto.stock}>+</button>
                  </div>
                </div>
                {error && <p className={styles.errorMsg}>{error}</p>}
                <button className={styles.addBtn} onClick={handleAgregar} disabled={agregando}>
                  {agregando ? 'Agregando...' : 'Agregar al carrito'}
                </button>
              </>
            ) : (
              <div className={styles.restockBox}>
                {restockMsg === 'ok' ? (
                  <div className={styles.restockOk}>¡Listo! Te avisaremos por correo cuando vuelva al stock.</div>
                ) : (
                  <>
                    <p className={styles.restockLabel}>Avísame cuando llegue</p>
                    <div className={styles.restockRow}>
                      <input
                        type="email"
                        className={styles.restockInput}
                        placeholder="tu@correo.com"
                        value={restockEmail}
                        onChange={e => setRestockEmail(e.target.value)}
                      />
                      <button className={styles.restockBtn} onClick={handleRestockSubmit} disabled={restockLoading || !restockEmail.trim()}>
                        {restockLoading ? '...' : 'Notificarme'}
                      </button>
                    </div>
                    {restockMsg && <p className={styles.restockError}>{restockMsg}</p>}
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Sección de reseñas */}
        <div className={styles.resenasSection}>
          <h2 className={styles.resenasTitle}>Opiniones de clientes</h2>
          <div className={styles.resenasHeader}>
            <Estrellas calificacion={Math.round(Number(promedio))} />
            <span className={styles.ratingText}>{promedio} de 5 — {resenas.length} reseña{resenas.length !== 1 ? 's' : ''}</span>
          </div>

          <form className={styles.resenaForm} onSubmit={handleEnviarResena}>
            <p className={styles.resenaFormTitle}>Deja tu opinión</p>
            <Estrellas calificacion={miCalificacion} interactiva onChange={setMiCalificacion} />
            <textarea
              className={styles.resenaTextarea}
              placeholder="¿Qué te pareció este componente?"
              value={miComentario}
              onChange={e => setMiComentario(e.target.value)}
              rows={3}
            />
            <button type="submit" className={styles.enviarBtn} disabled={enviandoResena || miCalificacion === 0}>
              {enviandoResena ? 'Enviando...' : 'Publicar opinión'}
            </button>
          </form>

          <div className={styles.resenasList}>
            {resenas.length === 0 ? (
              <p className={styles.sinResenas}>Sé el primero en dejar una opinión.</p>
            ) : resenas.map(r => (
              <div key={r.id} className={styles.resenaItem}>
                <div className={styles.resenaItemHeader}>
                  <span className={styles.resenaUsuario}>{r.usuarioNombre}</span>
                  <span className={styles.resenaFecha}>{new Date(r.fechaCreacion).toLocaleDateString('es-CL')}</span>
                </div>
                <Estrellas calificacion={r.calificacion} />
                <p className={styles.resenaComentario}>{r.comentario}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductoDetalle
