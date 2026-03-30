import styles from '../styles/Services.module.css'

const services = [
  {
    title: 'Formateo e instalación de S.O',
    desc: 'Instalación de Windows 10 u 11, listo para su uso.',
    tag: 'Más solicitado',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <line x1="8" y1="21" x2="16" y2="21" />
        <line x1="12" y1="17" x2="12" y2="21" />
      </svg>
    ),
  },
  {
    title: 'Mantenimiento preventivo',
    desc: 'Limpieza interna, cambio de pasta térmica y diagnóstico para asegurar un rendimiento óptimo.',
    tag: 'Recomendado',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
      </svg>
    ),
  },
  {
    title: 'Ensamblado de PC',
    desc: 'Armado de equipos a medida, y gestión del cableado.',
    tag: 'Premium',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 3 21 3 21 8" />
        <line x1="4" y1="20" x2="21" y2="3" />
        <polyline points="21 16 21 21 16 21" />
        <line x1="15" y1="15" x2="21" y2="21" />
      </svg>
    ),
  },
  {
    title: 'Instalación de software',
    desc: 'Instalación y configuración de software de ofimática, diseño, gaming. Modificar luego',
    tag: 'Rápido',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M3 9h18M9 21V9" />
      </svg>
    ),
  },
  {
    title: 'Drivers y actualizaciones',
    desc: 'Instalación y actualización de controladores de video, audio y red.',
    tag: 'Esencial',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
      </svg>
    ),
  },
  {
    title: 'Activaciones Windows y Office',
    desc: 'Licencias originales de Microsoft con instalación y activación de Windows y Office.',
    tag: 'Incluido',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
        <line x1="12" y1="12" x2="12" y2="16" />
        <line x1="10" y1="14" x2="14" y2="14" />
      </svg>
    ),
  },
]

function Services() {
  return (
    <section className={styles.section} id="services">
      <div className={styles.inner}>
        {/* Encabezado limpio y centrado */}
        <div className={styles.header}>
          <p className={styles.sectionTag}>Nuestros Servicios</p>
          <h2 className={styles.sectionTitle}>Servicios técnicos</h2>
          <a href="#contact" className={styles.seeAll}>
            Ver todos los servicios <span>→</span>
          </a>
        </div>

        <div className={styles.grid}>
          {services.map((service) => (
            <div key={service.title} className={styles.card}>
              <div className={styles.icon}>{service.icon}</div>
              <h3 className={styles.cardTitle}>{service.title}</h3>
              <p className={styles.cardDesc}>{service.desc}</p>
              {/* Usamos cardBadge para no chocar con el tag del header */}
              <span className={styles.cardBadge}>{service.tag}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Services