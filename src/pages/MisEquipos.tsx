import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/shared/store/authStore';
import { getMisEquipos, getDetallesEquipo, type Equipo, type Intervencion } from '../services/historialService';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import styles from '../styles/MisEquipos.module.css';

const tipoIcono: Record<string, string> = {
  NOTEBOOK: '💻',
  DESKTOP:  '🖥️',
  CONSOLA:  '🎮',
  OTRO:     '🔧',
}

const tipoLabel: Record<string, string> = {
  NOTEBOOK: 'Notebook',
  DESKTOP:  'Desktop',
  CONSOLA:  'Consola',
  OTRO:     'Otro',
}

const estadoTallerLabel: Record<string, string> = {
  RECIBIDO:      'Recibido',
  EN_DIAGNOSTICO:'En diagnóstico',
  EN_REPARACION: 'En reparación',
  LISTO:         'Listo para retirar',
  ENTREGADO:     'Entregado',
}

const estadoTallerBadge: Record<string, string> = {
  RECIBIDO:      'badgeRecibido',
  EN_DIAGNOSTICO:'badgeDiagnostico',
  EN_REPARACION: 'badgeReparacion',
  LISTO:         'badgeListo',
  ENTREGADO:     'badgeEntregado',
}

export default function MisEquipos() {
  const navigate = useNavigate();
  const { usuario, isAuthenticated } = useAuthStore();
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandido, setExpandido] = useState<number | null>(null);
  const [historial, setHistorial] = useState<Record<number, Intervencion[]>>({});
  const [loadingHistorial, setLoadingHistorial] = useState<number | null>(null);

  useEffect(() => {
    if (!isAuthenticated) { navigate('/login'); return; }
    if (usuario) {
      getMisEquipos(usuario.id)
        .then(setEquipos)
        .catch(err => console.error('Error al cargar equipos:', err))
        .finally(() => setLoading(false));
    }
  }, [usuario, isAuthenticated, navigate]);

  const toggleEquipo = async (equipoId: number) => {
    if (expandido === equipoId) { setExpandido(null); return; }
    setExpandido(equipoId);
    if (historial[equipoId]) return;
    setLoadingHistorial(equipoId);
    try {
      const data = await getDetallesEquipo(equipoId);
      setHistorial(prev => ({ ...prev, [equipoId]: data }));
    } catch (err) {
      console.error('Error al cargar historial:', err);
    } finally {
      setLoadingHistorial(null);
    }
  };

  return (
    <>
      <Navbar />
      <main className={styles.page}>

        {/* ─── Hero ─── */}
        <div className={styles.hero}>
          <span className={styles.tag}>Taller Técnico</span>
          <h1>Mis equipos</h1>
          <p>Consulta el historial técnico y garantías de tus dispositivos registrados.</p>
        </div>

        {loading ? (
          <div className={styles.loading}>Cargando tus equipos...</div>
        ) : equipos.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcono}>🔧</div>
            <h3>Sin equipos registrados</h3>
            <p>Cuando traigas tu equipo al taller, aparecerá aquí con su historial completo.</p>
          </div>
        ) : (
          <div className={styles.lista}>
            {equipos.map(equipo => {
              const isOpen = expandido === equipo.id
              const ints = historial[equipo.id] ?? []
              const isLoadingThis = loadingHistorial === equipo.id

              return (
                <div key={equipo.id} className={`${styles.card} ${isOpen ? styles.cardOpen : ''}`}>

                  {/* ─── Cabecera del equipo ─── */}
                  <div className={styles.cardHeader} onClick={() => toggleEquipo(equipo.id)}>
                    <div className={styles.equipoIcono}>
                      {tipoIcono[equipo.tipo] ?? '🔧'}
                    </div>

                    <div className={styles.equipoInfo}>
                      <div className={styles.equipoNombreRow}>
                        <span className={styles.equipoNombre}>{equipo.marca} {equipo.modelo}</span>
                        {equipo.tipo && (
                          <span className={styles.tipoBadge}>{tipoLabel[equipo.tipo] ?? equipo.tipo}</span>
                        )}
                      </div>
                      <span className={styles.equipoSerie}>N/S: {equipo.serie || '—'}</span>
                    </div>

                    <div className={styles.cardMeta}>
                      <span className={`${styles.estadoBadge} ${styles[estadoTallerBadge[equipo.estado ?? ''] ?? 'badgeRecibido']}`}>
                        {estadoTallerLabel[equipo.estado ?? ''] ?? equipo.estado ?? 'Recibido'}
                      </span>
                      <span className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`}>▼</span>
                    </div>
                  </div>

                  {/* ─── Historial de intervenciones ─── */}
                  {isOpen && (
                    <div className={styles.historialSection}>
                      <div className={styles.historialHeader}>
                        <span className={styles.historialTitle}>Historial de intervenciones</span>
                        <span className={styles.historialCount}>
                          {isLoadingThis ? '...' : `${ints.length} registro${ints.length !== 1 ? 's' : ''}`}
                        </span>
                      </div>

                      {isLoadingThis ? (
                        <div className={styles.historialLoading}>Cargando historial...</div>
                      ) : ints.length === 0 ? (
                        <div className={styles.historialVacio}>
                          <span>Sin intervenciones registradas aún.</span>
                        </div>
                      ) : (
                        <div className={styles.timeline}>
                          {ints.map((h, idx) => (
                            <div key={h.id ?? idx} className={styles.timelineItem}>
                              <div className={styles.timelineDot} />
                              {idx < ints.length - 1 && <div className={styles.timelineLine} />}

                              <div className={styles.timelineContent}>
                                <div className={styles.timelineTop}>
                                  <span className={styles.timelineFecha}>
                                    {new Date(h.fecha).toLocaleDateString('es-CL', {
                                      day: 'numeric', month: 'long', year: 'numeric'
                                    })}
                                  </span>
                                  <span className={styles.timelinePrecio}>
                                    ${Number(h.precio).toLocaleString('es-CL')}
                                  </span>
                                </div>

                                <div className={styles.timelineBody}>
                                  <div className={styles.timelineRow}>
                                    <span className={styles.timelineLabel}>Problema</span>
                                    <span className={styles.timelineVal}>{h.problemaReportado}</span>
                                  </div>
                                  {h.diagnostico && (
                                    <div className={styles.timelineRow}>
                                      <span className={styles.timelineLabel}>Diagnóstico</span>
                                      <span className={styles.timelineVal}>{h.diagnostico}</span>
                                    </div>
                                  )}
                                  <div className={styles.timelineRow}>
                                    <span className={styles.timelineLabel}>Solución</span>
                                    <span className={styles.timelineVal}>{h.solucionAplicada}</span>
                                  </div>
                                  {h.tecnicoResponsable && (
                                    <div className={styles.timelineRow}>
                                      <span className={styles.timelineLabel}>Técnico</span>
                                      <span className={styles.timelineVal}>{h.tecnicoResponsable}</span>
                                    </div>
                                  )}
                                </div>

                                {h.garantiaHasta && (
                                  <div className={styles.garantia}>
                                    🛡️ Garantía hasta {new Date(h.garantiaHasta).toLocaleDateString('es-CL', {
                                      day: 'numeric', month: 'long', year: 'numeric'
                                    })}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
