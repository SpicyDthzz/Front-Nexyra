import { useEffect, useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../lib/authStore'
import { getProductos, buscarProductos, type Producto } from '../services/productoService'
import { agregarAlCarrito } from '../services/carritoService'
import { getResenasPorProducto, crearResena, type ResenaResponse } from '../services/resenaService'
import { useNotificationStore } from '../lib/notificationStore' 
import styles from '../styles/Tienda.module.css'

function Estrellas({ calificacion, interactiva = false, onChange = () => {} }: { calificacion: number, interactiva?: boolean, onChange?: (val: number) => void }) {
  return (
    <div className={styles.estrellasContenedor}>
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          viewBox="0 0 24 24"
          fill={star <= calificacion ? "#fbbf24" : "none"}
          stroke={star <= calificacion ? "#fbbf24" : "#6b7280"}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`${styles.estrella} ${interactiva ? styles.estrellaInteractiva : ''}`}
          onClick={() => interactiva && onChange(star)}
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </div>
  )
}

function ProductoCard({ producto, onAgregar, onVerDetalle }: { producto: Producto; onAgregar: (id: number) => void; onVerDetalle: (p: Producto) => void }) {
  const formatPrecio = (p: number) => `$${p.toLocaleString('es-CL')}`
  return (
    <div className={styles.card} onClick={() => onVerDetalle(producto)}>
      <div className={styles.cardImg}>
        {producto.imagen ? <img src={producto.imagen} alt={producto.nombre} /> : <div className={styles.imgPlaceholder}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg></div>}
        {producto.stock <= 3 && producto.stock > 0 && <span className={styles.badgePocas}>¡Últimas {producto.stock}!</span>}
        {producto.stock === 0 && <span className={styles.badgeSinStock}>Sin stock</span>}
      </div>
      <div className={styles.cardBody}>
        <h3 className={styles.cardNombre}>{producto.nombre}</h3>
        <div className={styles.cardFooter}>
          <span className={styles.precio}>{formatPrecio(producto.precio)}</span>
          <button className={styles.addBtn} onClick={(e) => { e.stopPropagation(); onAgregar(producto.id); }} disabled={producto.stock === 0}>
            {producto.stock === 0 ? 'Sin stock' : '+ Agregar'}
          </button>
        </div>
      </div>
    </div>
  )
}

function Tienda() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  
  const showNotification = useNotificationStore(state => state.showNotification)
  const mensaje = useNotificationStore(state => state.mensaje)
  const visible = useNotificationStore(state => state.visible)

  const [productos, setProductos] = useState<Producto[]>([])
  const [loading, setLoading] = useState(true)
  const [busqueda, setBusqueda] = useState('')
  const [categoriaActiva, setCategoriaActiva] = useState('Todos')
  
  const [mostrarFiltros, setMostrarFiltros] = useState(false) 
  const [soloStock, setSoloStock] = useState(false)
  const [precioMax, setPrecioMax] = useState<number>(0)
  const [maxPosible, setMaxPosible] = useState<number>(0)

  const [error, setError] = useState<string | null>(null)

  const [productoSeleccionado, setProductoSeleccionado] = useState<Producto | null>(null)
  const [resenas, setResenas] = useState<ResenaResponse[]>([])
  const [loadingResenas, setLoadingResenas] = useState(false)
  const [miCalificacion, setMiCalificacion] = useState(0)
  const [miComentario, setMiComentario] = useState('')
  const [enviandoResena, setEnviandoResena] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const data = await getProductos()
      setProductos(data)
      const max = Math.max(...data.map(p => p.precio), 0)
      setMaxPosible(max)
      setPrecioMax(max)
    } catch (err) {
      setError('Error al cargar productos')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (busqueda.trim() === '') {
      fetchData()
      return
    }
    const timeout = setTimeout(() => {
      buscarProductos(busqueda).then(setProductos)
    }, 400)
    return () => clearTimeout(timeout)
  }, [busqueda])

  const categoriasDisponibles = useMemo(() => {
    const cats = productos.map(p => p.categoria?.trim()).filter(Boolean)
    return ['Todos', ...Array.from(new Set(cats))]
  }, [productos])

  const productosFiltrados = useMemo(() => {
    return productos.filter(p => {
      const matchesCat = categoriaActiva === 'Todos' || p.categoria?.trim() === categoriaActiva
      const matchesStock = soloStock ? p.stock > 0 : true
      const matchesPrecio = p.precio <= precioMax
      return matchesCat && matchesStock && matchesPrecio
    })
  }, [productos, categoriaActiva, soloStock, precioMax])

  // --- CORRECCIÓN: Quitamos mostrarFiltros para que los títulos NO desaparezcan ---
  const productosAgrupados = useMemo(() => {
    if (categoriaActiva !== 'Todos' || busqueda !== '' || soloStock || (precioMax > 0 && precioMax < maxPosible)) return null
    const grupos: Record<string, Producto[]> = {}
    productos.forEach(p => {
      const cat = p.categoria?.trim() || 'Otros'
      if (!grupos[cat]) grupos[cat] = []
      grupos[cat].push(p)
    })
    return grupos
  }, [productos, categoriaActiva, busqueda, soloStock, precioMax, maxPosible])

  const relacionados = useMemo(() => {
    if (!productoSeleccionado) return []
    return productos
      .filter(p => p.categoria === productoSeleccionado.categoria && p.id !== productoSeleccionado.id)
      .slice(0, 4)
  }, [productoSeleccionado, productos])

  const handleAgregar = async (productoId: number) => {
    if (!isAuthenticated) return navigate('/login')
    try {
      await agregarAlCarrito(productoId, 1)
      showNotification('¡Agregado al carrito!')
    } catch (err: any) {
      setError(err.message)
      setTimeout(() => setError(null), 3000)
    }
  }

  const abrirDetalle = (p: Producto) => {
    setProductoSeleccionado(p)
    setLoadingResenas(true)
    setMiCalificacion(0)
    setMiComentario('')
    getResenasPorProducto(p.id).then(setResenas).catch(() => setResenas([])).finally(() => setLoadingResenas(false))
  }

  const handleEnviarResena = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isAuthenticated) return navigate('/login')
    if (!productoSeleccionado || miCalificacion === 0) return
    setEnviandoResena(true)
    try {
      const nueva = await crearResena({ productoId: productoSeleccionado.id, calificacion: miCalificacion, comentario: miComentario })
      setResenas([nueva, ...resenas])
      setMiCalificacion(0); setMiComentario(''); showNotification('¡Reseña enviada!')
    } catch (err: any) {
      setError(err.message)
      setTimeout(() => setError(null), 3000)
    } finally {
      setEnviandoResena(false)
    }
  }

  const formatPrecio = (p: number) => `$${p.toLocaleString('es-CL')}`
  const promedioResenas = resenas.length > 0 ? (resenas.reduce((acc, r) => acc + r.calificacion, 0) / resenas.length).toFixed(1) : '0'

  return (
    <div className={styles.page}>
      <div 
        className={`${styles.sidebarOverlay} ${mostrarFiltros ? styles.overlayVisible : ''}`}
        onClick={() => setMostrarFiltros(false)}
      />

      <header className={styles.header}>
        <Link to="/" className={styles.logo}>Spicy<span className={styles.accent}>Techzz</span></Link>
        <div className={styles.searchBar}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" placeholder="¿Qué buscas hoy?" value={busqueda} onChange={e => setBusqueda(e.target.value)} className={styles.searchInput} />
        </div>
        <div className={styles.headerActions}>
          <div className={styles.cartWrapper}>
            <Link to="/carrito" className={styles.carritoBtn}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
              Carrito
            </Link>
            
            {visible && (
              <div className={styles.cartTooltip}>
                <svg viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth={2.5} className={styles.tooltipIcon}>
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>{mensaje}</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {error && <div className={styles.errorMsg}>{error}</div>}

      <div className={styles.container}>
        <div className={styles.titleRow}>
          <div>
            <p className={styles.sectionTag}>Tienda Oficial</p>
            <h1 className={styles.title}>Nuestros Componentes</h1>
          </div>
          
          <button 
            className={`${styles.filterToggle} ${mostrarFiltros ? styles.filterActive : ''}`}
            onClick={() => setMostrarFiltros(!mostrarFiltros)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
            </svg>
            {mostrarFiltros ? 'Ocultar Filtros' : 'Filtros y Categorías'}
          </button>
        </div>

        <div className={`${styles.filtrosBar} ${mostrarFiltros ? styles.filtrosVisible : ''}`}>
          <div className={styles.sidebarHeader}>
            <h2 className={styles.sidebarTitle}>Filtros</h2>
            <button className={styles.closeSidebarBtn} onClick={() => setMostrarFiltros(false)}>✕</button>
          </div>

          <div className={styles.categorias}>
            {categoriasDisponibles.map(cat => (
              <button key={cat} className={`${styles.catBtn} ${categoriaActiva === cat ? styles.catActivo : ''}`} onClick={() => setCategoriaActiva(cat)}>
                {cat}
              </button>
            ))}
          </div>
          
          <div className={styles.filtrosExtras}>
            <label className={styles.toggleStock}>
              <input type="checkbox" checked={soloStock} onChange={e => setSoloStock(e.target.checked)} />
              <span>Solo en stock</span>
            </label>
            <div className={styles.precioFiltro}>
              <span>Precio máx: {formatPrecio(precioMax)}</span>
              <input type="range" min="0" max={maxPosible} step="10000" value={precioMax} onChange={e => setPrecioMax(Number(e.target.value))} className={styles.rangeInput} />
            </div>
          </div>
        </div>

        {loading ? (
          <div className={styles.loading}>Cargando catálogo...</div>
        ) : (
          <>
            {productosAgrupados ? (
              Object.entries(productosAgrupados).map(([cat, items]) => (
                <div key={cat} className={styles.categoriaSeccion}>
                  <h2 className={styles.gridTitle}>{cat}</h2>
                  <div className={styles.grid}>
                    {items.map(p => <ProductoCard key={p.id} producto={p} onAgregar={handleAgregar} onVerDetalle={abrirDetalle} />)}
                  </div>
                </div>
              ))
            ) : (
              <div className={styles.grid}>
                {productosFiltrados.length > 0 ? (
                   productosFiltrados.map(p => <ProductoCard key={p.id} producto={p} onAgregar={handleAgregar} onVerDetalle={abrirDetalle} />)
                ) : (
                  <div className={styles.noResults}>
                    <p>No hay productos que coincidan con los filtros.</p>
                    <button className={styles.resetBtn} onClick={() => { setCategoriaActiva('Todos'); setPrecioMax(maxPosible); setSoloStock(false); setBusqueda(''); }}>
                      Limpiar todos los filtros
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {productoSeleccionado && (
        <div className={styles.panelOverlay} onClick={() => setProductoSeleccionado(null)}>
          <div className={styles.panel} onClick={e => e.stopPropagation()}>
            <div className={styles.panelHeader}>
              <h2 className={styles.panelTitle}>Detalle del producto</h2>
              <button className={styles.closeBtn} onClick={() => setProductoSeleccionado(null)}>✕</button>
            </div>
            <div className={styles.panelContent}>
              <div className={styles.panelImgBox}>
                {productoSeleccionado.imagen ? <img src={productoSeleccionado.imagen} alt={productoSeleccionado.nombre} /> : <div className={styles.imgPlaceholder}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg></div>}
              </div>
              <h3 className={styles.panelNombre}>{productoSeleccionado.nombre}</h3>
              <p className={styles.panelPrecio}>{formatPrecio(productoSeleccionado.precio)}</p>
              <p className={styles.panelDesc}>{productoSeleccionado.descripcion}</p>
              <button className={styles.panelAddBtn} onClick={() => handleAgregar(productoSeleccionado.id)} disabled={productoSeleccionado.stock === 0}>
                {productoSeleccionado.stock === 0 ? 'Sin stock' : 'Agregar al carrito'}
              </button>

              {relacionados.length > 0 && (
                <div className={styles.relacionadosSection}>
                  <h4 className={styles.relTitle}>También te puede interesar</h4>
                  <div className={styles.relGrid}>
                    {relacionados.map(rp => (
                      <div key={rp.id} className={styles.relCard} onClick={() => abrirDetalle(rp)}>
                        <img src={rp.imagen || ''} alt={rp.nombre} className={styles.relImg} />
                        <p className={styles.relNombre}>{rp.nombre}</p>
                        <p className={styles.relPrecio}>{formatPrecio(rp.precio)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <hr className={styles.panelDivider} />
              
              <div className={styles.resenasSection}>
                <div className={styles.resenasHeader}>
                  <h3 className={styles.resenasTitle}>Opiniones</h3>
                  <div className={styles.promedioBox}>
                    <Estrellas calificacion={Math.round(Number(promedioResenas))} />
                    <span className={styles.promedioText}>{promedioResenas} ({resenas.length})</span>
                  </div>
                </div>
                <form className={styles.resenaForm} onSubmit={handleEnviarResena}>
                  <Estrellas calificacion={miCalificacion} interactiva={true} onChange={setMiCalificacion} />
                  <textarea className={styles.resenaTextarea} placeholder="¿Qué te pareció este componente?" value={miComentario} onChange={e => setMiComentario(e.target.value)} rows={3} required />
                  <button type="submit" className={styles.enviarResenaBtn} disabled={enviandoResena}>Enviar opinión</button>
                </form>
                <div className={styles.resenasList}>
                  {resenas.map(r => (
                    <div key={r.id} className={styles.resenaItem}>
                      <div className={styles.resenaHeaderItem}>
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
        </div>
      )}
    </div>
  )
}

export default Tienda