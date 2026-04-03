import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../lib/authStore';
import { getMisEquipos, getDetallesEquipo, type Equipo, type Intervencion } from '../services/historialService';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import styles from '../styles/MisEquipos.module.css';

export default function MisEquipos() {
  const navigate = useNavigate();
  const { usuario, isAuthenticated } = useAuthStore(); // Quitamos token, no es necesario aquí
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [loading, setLoading] = useState(true);
  const [equipoSeleccionado, setEquipoSeleccionado] = useState<number | null>(null);
  const [historial, setHistorial] = useState<Intervencion[]>([]);

  useEffect(() => {
    // Si no está autenticado, enviamos al login
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (usuario) {
      // Llamada limpia al servicio (Axios inyecta el token solo)
      getMisEquipos(usuario.id)
        .then(setEquipos)
        .catch(err => console.error("Error al cargar equipos:", err))
        .finally(() => setLoading(false));
    }
  }, [usuario, isAuthenticated, navigate]);

  const cargarHistorial = async (equipoId: number) => {
    if (equipoSeleccionado === equipoId) {
      setEquipoSeleccionado(null);
      return;
    }
    setEquipoSeleccionado(equipoId);
    try {
      const data = await getDetallesEquipo(equipoId); // Llamada limpia
      setHistorial(data);
    } catch (err) {
      console.error("Error al cargar historial:", err);
    }
  };

  return (
    <>
      <Navbar />
      <main className={styles.container}>
        <header className={styles.header}>
          <p className="section-tag">Consulta sobre tu equipo</p>
          <h1 className="section-title">Mis Equipos</h1>
          <p className="section-sub">Consulta el historial técnico y garantías de tus dispositivos.</p>
        </header>

        {loading ? (
          <div className={styles.loader}>Cargando tus equipos...</div>
        ) : equipos.length === 0 ? (
          <div className={styles.empty}>Aún no tienes equipos registrados en SpicyTechzz.</div>
        ) : (
          <div className={styles.grid}>
            {equipos.map((equipo) => (
              <div key={equipo.id} className={styles.card}>
                <div className={styles.cardInfo} onClick={() => cargarHistorial(equipo.id)}>
                  <div className={styles.typeIcon}>{equipo.tipo === 'NOTEBOOK' ? '💻' : '🖥️'}</div>
                  <div className={styles.details}>
                    <h3>{equipo.marca} {equipo.modelo}</h3>
                    <p>S/N: {equipo.serie}</p>
                  </div>
                  <span className={styles.arrow}>{equipoSeleccionado === equipo.id ? '▲' : '▼'}</span>
                </div>

                {equipoSeleccionado === equipo.id && (
                  <div className={styles.historySection}>
                    <h4>Historial de Intervenciones</h4>
                    {historial.length === 0 ? (
                      <p className={styles.noHistory}>No hay reparaciones registradas aún.</p>
                    ) : (
                      historial.map((h) => (
                        <div key={h.id} className={styles.timelineItem}>
                          <div className={styles.timeHeader}>
                            <span className={styles.date}>{new Date(h.fecha).toLocaleDateString()}</span>
                            <span className={styles.price}>${h.precio.toLocaleString()}</span>
                          </div>
                          <p><strong>Problema:</strong> {h.problemaReportado}</p>
                          <p><strong>Solución:</strong> {h.solucionAplicada}</p>
                          {h.garantiaHasta && (
                            <div className={styles.warranty}>
                               🛡️ Garantía hasta: {new Date(h.garantiaHasta).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}