import { useEffect, useState, useMemo } from 'react';
import { getProductos, type Producto } from '../services/productoService';
import ProductoCard from '../components/ProductoCard';
import styles from '../styles/Equipos.module.css';

const CATEGORIAS_EQUIPOS = [
  { id: 'Todos', label: 'Todos los equipos' },
  { id: 'EQUIPO_OFICINA', label: 'Oficina' },
  { id: 'EQUIPO_GAMER', label: 'Gamer' },
  { id: 'EQUIPO_COTIDIANO', label: 'Uso Cotidiano' }
];

function EquiposMontados() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [filtroActivo, setFiltroActivo] = useState('Todos');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarEquipos = async () => {
      try {
        const data = await getProductos();
        // Filtramos para que solo aparezcan productos que empiecen con "EQUIPO_"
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

  return (
    <div className={styles.equiposPage}>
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
                <ProductoCard key={p.id} producto={p} />
              ))}
            </div>
          ) : (
            <div className={styles.empty}>
              No hay equipos disponibles en esta categoría actualmente.
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default EquiposMontados;