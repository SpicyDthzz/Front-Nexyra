import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../lib/authStore'
import { getProductos, buscarProductos, type Producto } from '../services/productoService'
import { agregarAlCarrito } from '../services/carritoService'
import styles from '../styles/Tienda.module.css'

function ProductoCard({ producto, onAgregar }: { producto: Producto; onAgregar: (id: number) => void }) {
  const formatPrecio = (p: number) => `$${p.toLocaleString('es-CL')}`

  return (
    <div className={styles.card}>
      <div className={styles.cardImg}>
        {producto.imagen ? (
          <img src={producto.imagen} alt={producto.nombre} />
        ) : (
          <div className={styles.imgPlaceholder}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <circle cx="8.5" cy="8.5" r="1.5"/>
              <polyline points="21 15 16 10 5 21"/>
            </svg>
          </div>
        )}
        {producto.stock <= 3 && producto.stock > 0 && (
          <span className={styles.badgePocas}>¡Últimas {producto.stock}!</span>
        )}
        {producto.stock === 0 && (
          <span className={styles.badgeSinStock}>Sin stock</span>
        )}
      </div>
      <div className={styles.cardBody}>
        {producto.categoria && (
          <span className={styles.categoria}>{producto.categoria}</span>
        )}
        <h3 className={styles.cardNombre}>{producto.nombre}</h3>
        <p className={styles.cardDesc}>{producto.descripcion}</p>
        <div className={styles.cardFooter}>
          <span className={styles.precio}>{formatPrecio(producto.precio)}</span>
          <button
            className={styles.addBtn}
            onClick={() => onAgregar(producto.id)}
            disabled={producto.stock === 0}
          >
            {producto.stock === 0 ? 'Sin stock' : '+ Agregar'}
          </button>
        </div>
      </div>
    </div>
  )
}

function Tienda() {
  const navigate = useNavigate()
  const { token, isAuthenticated } = useAuthStore()

  const [productos, setProductos] = useState<Producto[]>([])
  const [loading, setLoading] = useState(true)
  const [busqueda, setBusqueda] = useState('')
  const [categoriaActiva, setCategoriaActiva] = useState('Todos')
  const [feedback, setFeedback] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getProductos()
      .then(setProductos)
      .catch(() => setError('Error al cargar productos'))
      .finally(() => setLoading(false))
  }, [])

  // ─── Búsqueda ───
  useEffect(() => {
    if (busqueda.trim() === '') {
      getProductos().then(setProductos)
      return
    }
    const timeout = setTimeout(() => {
      buscarProductos(busqueda).then(setProductos)
    }, 400)
    return () => clearTimeout(timeout)
  }, [busqueda])

  // ─── Categorías únicas ───
  const categorias = ['Todos', ...Array.from(new Set(productos.map(p => p.categoria).filter(Boolean)))]

  // ─── Filtro por categoría ───
  const productosFiltrados = categoriaActiva === 'Todos'
    ? productos
    : productos.filter(p => p.categoria === categoriaActiva)

  const featured = productosFiltrados[0]
  const resto = productosFiltrados.slice(1)

  const handleAgregar = async (productoId: number) => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    if (!token) return
    try {
      await agregarAlCarrito(token, productoId, 1)
      setFeedback('¡Producto agregado al carrito!')
      setTimeout(() => setFeedback(null), 2500)
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message)
      setTimeout(() => setError(null), 3000)
    }
  }

  const formatPrecio = (p: number) => `$${p.toLocaleString('es-CL')}`

  return (
    <div className={styles.page}>
      {/* ─── Navbar simple ─── */}
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>
          Spicy<span className={styles.accent}>Techzz</span>
        </Link>
        <div className={styles.searchBar}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            type="text"
            placeholder="Buscar productos..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            className={styles.searchInput}
          />
        </div>
        <div className={styles.headerActions}>
          <Link to="/" className={styles.headerLink}>Inicio</Link>
          <Link to="/carrito" className={styles.carritoBtn}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 0 1-8 0"/>
            </svg>
            Carrito
          </Link>
        </div>
      </header>

      {/* ─── Feedback ─── */}
      {feedback && <div className={styles.feedback}>{feedback}</div>}
      {error && <div className={styles.errorMsg}>{error}</div>}

      <div className={styles.container}>
        {/* ─── Título ─── */}
        <div className={styles.titleRow}>
          <div>
            <p className={styles.sectionTag}>Tienda</p>
            <h1 className={styles.title}>Componentes y equipos</h1>
          </div>
        </div>

        {/* ─── Filtros de categoría ─── */}
        <div className={styles.categorias}>
          {categorias.map(cat => (
            <button
              key={cat}
              className={`${styles.catBtn} ${categoriaActiva === cat ? styles.catActivo : ''}`}
              onClick={() => setCategoriaActiva(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className={styles.loading}>Cargando productos...</div>
        ) : productosFiltrados.length === 0 ? (
          <div className={styles.empty}>
            <p>No se encontraron productos</p>
          </div>
        ) : (
          <>
            {/* ─── Producto destacado ─── */}
            {featured && (
              <div className={styles.featured}>
                <div className={styles.featuredImg}>
                  {featured.imagen ? (
                    <img src={featured.imagen} alt={featured.nombre} />
                  ) : (
                    <div className={styles.featuredImgPlaceholder}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1} strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="18" height="18" rx="2"/>
                        <circle cx="8.5" cy="8.5" r="1.5"/>
                        <polyline points="21 15 16 10 5 21"/>
                      </svg>
                    </div>
                  )}
                </div>
                <div className={styles.featuredInfo}>
                  <span className={styles.featuredTag}>Destacado</span>
                  {featured.categoria && (
                    <span className={styles.categoria}>{featured.categoria}</span>
                  )}
                  <h2 className={styles.featuredNombre}>{featured.nombre}</h2>
                  <p className={styles.featuredDesc}>{featured.descripcion}</p>
                  <div className={styles.featuredStock}>
                    {featured.stock > 0
                      ? <span className={styles.enStock}>{featured.stock} disponibles</span>
                      : <span className={styles.sinStock}>Sin stock</span>
                    }
                  </div>
                  <div className={styles.featuredFooter}>
                    <span className={styles.featuredPrecio}>{formatPrecio(featured.precio)}</span>
                    <button
                      className={styles.featuredBtn}
                      onClick={() => handleAgregar(featured.id)}
                      disabled={featured.stock === 0}
                    >
                      {featured.stock === 0 ? 'Sin stock' : 'Agregar al carrito'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ─── Grid de productos ─── */}
            {resto.length > 0 && (
              <>
                <h2 className={styles.gridTitle}>Más productos</h2>
                <div className={styles.grid}>
                  {resto.map(producto => (
                    <ProductoCard
                      key={producto.id}
                      producto={producto}
                      onAgregar={handleAgregar}
                    />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default Tienda
