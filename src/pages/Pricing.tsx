import styles from '../styles/Pricing.module.css'

interface Feature {
  text: string
  included: boolean
}

interface Plan {
  name: string
  
  price: string
  featured: boolean
  features: Feature[]
}

const plans: Plan[] = [
  {
    name: 'Plan Básico',
   
    price: '25.000',
    featured: false,
    features: [
      { text: 'Mantenimiento preventivo',                             included: true  },
      { text: 'Detección y limpieza de Software malicioso',           included: true  },
      { text: 'Actualización de controladores y sistema operativo',   included: true  },
      { text: 'Formateo e instalación de SO',                         included: false },
      { text: 'Respaldo de datos',                                    included: false },
      { text: 'Ensamblado de PC',                                     included: false }
    ],
  },
  {
    name: 'Plan Estándar',
    
    price: '35.000',
    featured: true,
    features: [
      { text: 'Respaldo de datos',                   included: true  },
      { text: 'Formateo e instalación de Windows',   included: true  },
      { text: 'Mantenimiento preventivo completo',   included: true  },
      { text: 'Instalación de Software Básico',      included: true  },
      { text: 'Optimización de disco y procesador',  included: true  },
      { text: 'Ensamblado de PC',                    included: false }
      
    ],
  },
  {
    name: 'Plan Premium',
    
    price: '50.000',
    featured: false,
    features: [
      { text: 'Mantenimiento preventivo completo',    included: true },
      { text: 'Ensamblado de PC completo',            included: true },
      { text: 'Gestión de cables incluida',           included: true },
      { text: 'S.O instalado y configurado',          included: true },
      { text: 'Instalación de Software Básico',       included: true },
      { text: 'Optimización de disco y procesador',   included: true },
      { text: 'Respaldo de datos',                    included: true },
    ],
  },
]

const CheckIcon = () => (
  <svg viewBox="0 0 10 10" fill="none">
    <polyline
      points="1.5,5 4,7.5 8.5,2.5"
      stroke="#a78bfa"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const CrossIcon = () => (
  <svg viewBox="0 0 10 10" fill="none">
    <line x1="2" y1="2" x2="8" y2="8" stroke="#555" strokeWidth="1.5" strokeLinecap="round" />
    <line x1="8" y1="2" x2="2" y2="8" stroke="#555" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
)

function Pricing() {
  return (
    <section className={styles.section} id="pricing">
      <div className={styles.inner}>

        {/* ─── Header ─── */}
        <div className={styles.header}>
          <p className="section-tag">Planes y precios</p>
          <h2 className="section-title">Elige tu plan</h2>
          <p className="section-sub">
            Servicios técnicos realizados con estándares altos, adaptados a las necesidades de cada cliente.
          </p>
        </div>

        {/* ─── Cards ─── */}
        <div className={styles.grid}>
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`${styles.card} ${plan.featured ? styles.featured : ''}`}
            >
              {plan.featured && (
                <span className={styles.popularBadge}>Más popular</span>
              )}

              <h3 className={styles.planName}>{plan.name}</h3>
              

              <div className={styles.priceBlock}>
                <span className={styles.priceFrom}>Desde</span>
                <div className={styles.priceVal}>
                  <span className={styles.priceCur}>$</span>
                  {plan.price}
                </div>
                <span className={styles.priceNote}>*Incluye costo de visita</span>
              </div>

              <ul className={styles.features}>
                {plan.features.map((feat) => (
                  <li
                    key={feat.text}
                    className={`${styles.feat} ${feat.included ? styles.on : styles.off}`}
                  >
                    <span className={`${styles.check} ${feat.included ? styles.checkY : styles.checkN}`}>
                      {feat.included ? <CheckIcon /> : <CrossIcon />}
                    </span>
                    {feat.text}
                  </li>
                ))}
              </ul>

              <div className={styles.divider} />

              <a
                href="#contact"
                className={`${styles.planBtn} ${plan.featured ? styles.solid : styles.outline}`}
              >
                Consultar por WhatsApp
              </a>
            </div>
          ))}
        </div>

        <p className={styles.note}>
          ¿No está seguro de qué plan necesita?{' '}
          <a href="#contact">contáctanos y te orientaremos sin compromiso →</a>
        </p>
      </div>
    </section>
  )
}

export default Pricing
