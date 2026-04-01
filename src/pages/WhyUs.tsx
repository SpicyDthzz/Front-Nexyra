import styles from '../styles/WhyUs.module.css'

const reasons = [
  {
    title: 'Garantía incluida',
    desc: 'Todos nuestros servicios incluyen emisión de boleta y garantía legal de 6 meses.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
  {
    title: 'Rápida respuesta ',
    desc: 'Nos pondremos en contacto a la brevedad posible para coordinar el servicio de acuerdo con su disponibilidad.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
  {
    title: 'Precios',
    desc: 'Ofrecemos diagnóstico sin costo y tarifas definidas desde el inicio. Ante la detección de fallas adicionales, el valor del servicio podrá ajustarse, previa comunicación al cliente.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    ),
  },

  {
    title: 'Atención personalizada',
    desc: 'Brindamos asesoría individual en cada servicio, adaptándonos a las necesidades específicas de cada cliente.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
},
]

function WhyUs() {
  return (
    <section className={styles.section} id="whyus">
      <div className={styles.inner}>
        {/* Nuevo contenedor centrado */}
        <div className={styles.sectionHeader}>
          <p className={styles.sectionTag}>Por qué elegirnos</p>
          <h2 className={styles.sectionTitle}>Servicio técnico de confianza</h2>
          <p className={styles.sectionDesc}>
            Garantizamos un servicio profesional, claro y sin cobros adicionales.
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
