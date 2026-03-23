import styles from '../styles/WhyUs.module.css'

const reasons = [
  {
    title: 'Garantía incluida',
    desc: 'Todos los servicios tienen revisión posterior sin costo adicional.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
  {
    title: 'Respuesta rápida',
    desc: 'Respondo en menos de 24 horas y coordino a tu horario.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
  {
    title: 'Precio transparente',
    desc: 'El diagnóstico es gratis. Sabes el valor antes de aprobar cualquier trabajo.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    ),
  },
  {
    title: 'Trabajo prolijo',
    desc: 'Testing de cada componente antes de entregar tu equipo.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
  },
]

function WhyUs() {
  return (
    <section className={styles.section} id="whyus">
      <div className={styles.inner}>
        <div className={styles.header}>
          <p className="section-tag">Por qué elegirnos</p>
          <h2 className="section-title">
            Técnico de confianza<br />
          </h2>
          <p className="section-sub">
            Cada trabajo se realiza con cuidado, y sin cobros adicionales.
          </p>
        </div>

        <div className={styles.grid}>
          {reasons.map((reason) => (
            <div key={reason.title} className={styles.card}>
              <div className={styles.icon}>{reason.icon}</div>
              <h3 className={styles.cardTitle}>{reason.title}</h3>
              <p className={styles.cardDesc}>{reason.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default WhyUs
