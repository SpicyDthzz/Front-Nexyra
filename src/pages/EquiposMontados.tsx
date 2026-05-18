import { useEffect, useState, useMemo } from 'react';
import { getProductos, type Producto } from '../services/productoService';
import { agregarAlCarrito } from '../services/carritoService';
import { useNotificationStore } from '../lib/notificationStore';
import api from '@/shared/services/api';
import ProductoCard from '../components/ProductoCard';
import Navbar from '../components/Navbar';
import styles from '../styles/Equipos.module.css';

const CATEGORIAS_EQUIPOS = [
  { id: 'Todos', label: 'Todos los equipos' },
  { id: 'EQUIPO_OFICINA', label: 'Oficina' },
  { id: 'EQUIPO_GAMER', label: 'Gamer' },
  { id: 'EQUIPO_COTIDIANO', label: 'Uso Cotidiano' }
];

function EquiposMontados() {
  const showNotification = useNotificationStore(state => state.showNotification);

  const [productos, setProductos] = useState<Producto[]>([]);
  const [filtroActivo, setFiltroActivo] = useState('Todos');
  const [cargando, setCargando] = useState(true);
  
  const [equipoSeleccionado, setEquipoSeleccionado] = useState<Producto | null>(null);
  const [imgPrincipal, setImgPrincipal] = useState<string | null>(null);
  const [cantidad, setCantidad] = useState(1);
  const [restockEmail, setRestockEmail] = useState('');
  const [restockMsg, setRestockMsg] = useState<string | null>(null);
  const [restockLoading, setRestockLoading] = useState(false);
  const [cerrando, setCerrando] = useState(false);

  useEffect(() => {
    const cargarEquipos = async () => {
      try {
        const data = await getProductos();
        const soloEquipos = data.filter(p => p.categoria?.startsWith('EQUIPO_'));
        setProductos(soloEquipos);
      } catch (error) {
        console.error("Error cargando equipos montados:", error);
      } finally {
        setCargando(false);
      }
    };
    cargarEquipos();
  }, []);

  const equiposFiltrados = useMemo(() => {
    if (filtroActivo === 'Todos') return productos;
    return productos.filter(p => p.categoria === filtroActivo);
  }, [productos, filtroActivo]);

  const cerrarDetalle = () => {
    setCerrando(true)
    setTimeout(() => { setEquipoSeleccionado(null); setCerrando(false) }, 250)
  }

  const handleSeleccionarEquipo = (p: Producto) => {
    setEquipoSeleccionado(p);
    setImgPrincipal(p.imagen);
    setCantidad(1);
    setRestockEmail('');
    setRestockMsg(null);
  };

  const handleRestockSubmit = async (productoId: number) => {
    if (!restockEmail.trim()) return;
    setRestockLoading(true);
    setRestockMsg(null);
    try {
      await api.post('/restock/registrar', { productoId, email: restockEmail });
      setRestockMsg('ok');
    } catch (err: any) {
      setRestockMsg(err.response?.data?.message || 'Ya estás registrado para este producto.');
    } finally {
      setRestockLoading(false);
    }
  };

  const handleAgregar = async (productoId: number, qty = 1) => {
    try {
      await agregarAlCarrito(productoId, qty);
      showNotification('¡Equipo agregado al carrito!');
      cerrarDetalle();
    } catch (err: any) {
      console.error(err.message);
    }
  };

  const formatPrecio = (p: number) => `$${p.toLocaleString('es-CL')}`;

  return (
    <div className={styles.equiposPage}>
      <Navbar />

      <header className={styles.hero}>
        <span className={styles.badge}>Sistemas Listos</span>
        <h1 className={styles.title}>Equipos Montados</h1>
        <p className={styles.subtitle}>
          Configuraciones de alto rendimiento diseñadas y testeadas por técnicos especializados.
        </p>
      </header>

      <div className={styles.container}>
        <aside className={styles.filters}>
          <h2 className={styles.filterTitle}>Categorías</h2>
          <div className={styles.filterList}>
            {CATEGORIAS_EQUIPOS.map(cat => (
              <button
                key={cat.id}
                className={`${styles.filterBtn} ${filtroActivo === cat.id ? styles.active : ''}`}
                onClick={() => setFiltroActivo(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </aside>

        <main className={styles.content}>
          {cargando ? (
            <div className={styles.loading}>Cargando hardware...</div>
          ) : equiposFiltrados.length > 0 ? (
            <div className={styles.grid}>
              {equiposFiltrados.map(p => (
                // USAMOS LA NUEVA FUNCIÓN DE SELECCIÓN AQUÍ
                <div key={p.id} onClick={() => handleSeleccionarEquipo(p)} style={{ cursor: 'pointer' }}>
                  <ProductoCard producto={p} />
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.empty}>
              No hay equipos disponibles en esta categoría actualmente.
            </div>
          )}
        </main>
      </div>

      {equipoSeleccionado && (
        <div className={`${styles.detalleOverlay} ${cerrando ? styles.detalleOverlayCerrando : ''}`} onClick={cerrarDetalle}>
          <div className={styles.detalleWrap} onClick={e => e.stopPropagation()}>

            {/* Botón cerrar */}
            <div className={styles.detalleCerrar}>
              <button className={styles.detalleCerrarBtn} onClick={cerrarDetalle}>✕</button>
            </div>

            {/* Cuerpo: galería + info */}
            <div className={styles.detalleBody}>

              {/* Columna izquierda: imágenes */}
              <div className={styles.detalleGaleria}>
                <div className={styles.detalleImgBox}>
                  {imgPrincipal
                    ? <img src={imgPrincipal} alt={equipoSeleccionado.nombre} className={styles.mainImgAnim} key={imgPrincipal} />
                    : <span style={{ color: 'var(--gray)', fontSize: '0.9rem' }}>Sin imagen</span>
                  }
                </div>
                {equipoSeleccionado.galeria && equipoSeleccionado.galeria.length > 0 && (
                  <div className={styles.detalleThumbs}>
                    <div
                      className={`${styles.detalleThumb} ${imgPrincipal === equipoSeleccionado.imagen ? styles.detalleThumbActiva : ''}`}
                      onClick={() => setImgPrincipal(equipoSeleccionado.imagen)}
                    >
                      <img src={equipoSeleccionado.imagen || ''} alt="Principal" />
                    </div>
                    {equipoSeleccionado.galeria.map((url, idx) => (
                      <div
                        key={idx}
                        className={`${styles.detalleThumb} ${imgPrincipal === url ? styles.detalleThumbActiva : ''}`}
                        onClick={() => setImgPrincipal(url)}
                      >
                        <img src={url} alt={`Ángulo ${idx + 1}`} />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Columna derecha: detalles */}
              <div className={styles.detalleInfo}>
                {equipoSeleccionado.categoria && (
                  <span className={styles.detalleCategoria}>
                    {equipoSeleccionado.categoria.replace('EQUIPO_', '')}
                  </span>
                )}
                <h2 className={styles.detalleNombre}>{equipoSeleccionado.nombre}</h2>
                <p className={styles.detallePrecio}>{formatPrecio(equipoSeleccionado.precio)}</p>

                <div className={styles.detalleStockRow}>
                  {equipoSeleccionado.stock === 0
                    ? <span className={`${styles.detalleStockBadge} ${styles.stockNone}`}>Sin stock</span>
                    : equipoSeleccionado.stock <= 3
                    ? <span className={`${styles.detalleStockBadge} ${styles.stockLow}`}>¡Últimas {equipoSeleccionado.stock} unidades!</span>
                    : <span className={`${styles.detalleStockBadge} ${styles.stockOk}`}>En stock · {equipoSeleccionado.stock} unidades</span>
                  }
                </div>

                {equipoSeleccionado.descripcion && (
                  <>
                    <hr className={styles.detalleSep} />
                    <div className={styles.detalleSpecsBox}>
                      <p className={styles.detalleSpecsTitle}>Especificaciones técnicas</p>
                      <p className={styles.detalleSpecsText}>{equipoSeleccionado.descripcion}</p>
                    </div>
                  </>
                )}

                <hr className={styles.detalleSep} />

                {equipoSeleccionado.stock > 0 ? (
                  <>
                    <div className={styles.detalleQtyRow}>
                      <span className={styles.detalleQtyLabel}>Cantidad</span>
                      <div className={styles.detalleQtyControl}>
                        <button
                          className={styles.detalleQtyBtn}
                          onClick={() => setCantidad(q => Math.max(1, q - 1))}
                          disabled={cantidad <= 1}
                        >−</button>
                        <span className={styles.detalleQtyNum}>{cantidad}</span>
                        <button
                          className={styles.detalleQtyBtn}
                          onClick={() => setCantidad(q => Math.min(equipoSeleccionado.stock, q + 1))}
                          disabled={cantidad >= equipoSeleccionado.stock}
                        >+</button>
                      </div>
                    </div>
                    <button
                      className={styles.detalleAddBtn}
                      onClick={() => handleAgregar(equipoSeleccionado.id, cantidad)}
                    >
                      Agregar equipo al carrito
                    </button>
                  </>
                ) : (
                  <div style={{ display:'flex', flexDirection:'column', gap:'0.75rem', padding:'1.25rem', background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'10px' }}>
                    {restockMsg === 'ok' ? (
                      <p style={{ margin:0, fontSize:'0.88rem', color:'#4ade80', fontWeight:500, textAlign:'center' }}>
                        ¡Listo! Te avisaremos cuando vuelva al stock.
                      </p>
                    ) : (
                      <>
                        <p style={{ margin:0, fontSize:'0.82rem', fontWeight:600, color:'#94a3b8' }}>Avísame cuando llegue</p>
                        <div style={{ display:'flex', gap:'0.6rem' }}>
                          <input
                            type="email"
                            placeholder="tu@correo.com"
                            value={restockEmail}
                            onChange={e => setRestockEmail(e.target.value)}
                            style={{ flex:1, background:'#0c0c0e', border:'1px solid #2d2d2d', borderRadius:'8px', padding:'0.65rem 1rem', color:'#fff', fontFamily:'inherit', fontSize:'0.88rem', outline:'none' }}
                          />
                          <button
                            onClick={() => handleRestockSubmit(equipoSeleccionado.id)}
                            disabled={restockLoading || !restockEmail.trim()}
                            style={{ background:'rgba(168,85,247,0.1)', border:'1px solid rgba(168,85,247,0.3)', color:'#a855f7', borderRadius:'8px', padding:'0.65rem 1.1rem', fontFamily:'inherit', fontSize:'0.85rem', fontWeight:600, cursor:'pointer', whiteSpace:'nowrap', opacity: (restockLoading || !restockEmail.trim()) ? 0.4 : 1 }}
                          >
                            {restockLoading ? '...' : 'Notificarme'}
                          </button>
                        </div>
                        {restockMsg && <p style={{ margin:0, fontSize:'0.8rem', color:'#f87171' }}>{restockMsg}</p>}
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

export default EquiposMontados;