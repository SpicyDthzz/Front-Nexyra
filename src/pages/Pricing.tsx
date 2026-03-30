import styles from '../styles/Pricing.module.css'

interface Feature {
  text: string
  included: boolean
}

interface Plan {
  name: string
  desc: string
  price: string
  featured: boolean
  features: Feature[]
}

const plans: Plan[] = [
  {
    name: 'Básico, Modificar',
    desc: 'Ideal para soluciones rápidas de software.',
    price: '20.000',
    featured: false,
    features: [
      { text: 'Instalación de software esencial',   included: true  },
      { text: 'Instalación y actualización de drivers', included: true  },
      { text: 'Activación Windows u Office',         included: true  },
      { text: 'Formateo e instalación de SO',        included: false },
      { text: 'Mantenimiento preventivo',            included: false },
      { text: 'Respaldo de datos',                   included: false },
      { text: 'Ensamblado de PC',                    included: false }
    ],
  },
  {
    name: 'Estándar, Modificar',
    desc: 'Formateo completo más mantenimiento físico del equipo.',
    price: '35.000',
    featured: true,
    features: [
      { text: 'Todo lo del plan Básico',             included: true  },
      { text: 'Formateo e instalación de Windows',   included: true  },
      { text: 'Mantenimiento preventivo completo',   included: true  },
      { text: 'Cambio de pasta térmica',             included: true  },
      { text: 'Respaldo de datos',                   included: true },
      { text: 'Ensamblado de PC',                    included: false }
      
    ],
  },
  {
    name: 'Premium, Modificar',
    desc: 'Para quienes quieren una PC ensamblada a medida.',
    price: '50.000',
    featured: false,
    features: [
      { text: 'Todo lo del plan Estándar',           included: true },
      { text: 'Ensamblado de PC completo',           included: true },
      { text: 'Gestión de cables incluida',          included: true },
      { text: 'Testing de cada componente',          included: true },
      { text: 'SO instalado y configurado',          included: true },
      { text: 'Respaldo de datos',                   included: true },
      { text: 'Soporte post-entrega 7 días',         included: true }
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
            Servicios técnicos realizados con estándares profesionales, adaptados a las necesidades de cada equipo. Valores referenciales en CLP. Modificar luego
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
              <p className={styles.planDesc}>{plan.desc}</p>

              <div className={styles.priceBlock}>
                <span className={styles.priceFrom}>Desde</span>
                <div className={styles.priceVal}>
                  <span className={styles.priceCur}>$</span>
                  {plan.price}
                </div>
                <span className={styles.priceNote}>Precio referencial · CLP</span>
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
          ¿No sabes qué plan necesitas?{' '}
          <a href="#contact">Escríbeme y te oriento sin compromiso →</a>
        </p>
      </div>
    </section>
  )
}

export default Pricing
