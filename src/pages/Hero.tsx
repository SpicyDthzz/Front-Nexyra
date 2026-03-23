import { Link } from 'react-router-dom'
import styles from '../styles/Hero.module.css'

function Hero() {
  return (
    <section className={styles.hero}>
      {/* Fondos decorativos */}
      <div className={styles.heroBg} />
      <div className={styles.heroGrid} />

      <div className={styles.heroContent}>
        {/* ─── Columna izquierda ─── */}
        <div className={styles.heroLeft}>
          <div className={styles.badge}>
            <span className={styles.dot} />
            Soporte técnico activo
          </div>

          <h1 className={styles.title}>
            Tu equipo,<br />
            <span className={styles.accent}>al máximo<br />rendimiento.</span>
          </h1>

          <p className={styles.subtitle}>
            Formateos, mantenimientos, ensamblado de PC y más.
            Trabajo profesional, rápido y con garantía incluida.
          </p>

          <div className={styles.actions}>
            <a href="#contact" className={styles.btnPrimary}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              <strong>Pedir servicio</strong>
            </a>
            <Link to="/tienda" className={styles.btnGhost}>
              <strong>Ver tienda →</strong>
            </Link>
          </div>
        </div>

        {/* ─── Columna derecha — card destacada ─── */}
        <div className={styles.heroVisual}>
          <div className={styles.heroCard}>
            <span className={styles.cardTag}>DESTACADO DEL MES</span>
            <h2 className={styles.cardTitle}>Ensamblado</h2>
            <p className={styles.cardSub}>PC gaming o workstation armada a medida</p>

            {/* Ilustración SVG */}
            <div className={styles.illustration}>
              <div className={styles.pcGlow} />
              <svg className={styles.pcSvg} viewBox="0 0 100 100" fill="none">
                <rect x="10" y="15" width="60" height="50" rx="4" stroke="#a78bfa" strokeWidth="2.5" />
                <rect x="15" y="20" width="50" height="40" rx="2" fill="rgba(124,58,237,0.08)" stroke="rgba(167,139,250,0.3)" strokeWidth="1" />
                <rect x="20" y="25" width="18" height="14" rx="2" fill="rgba(124,58,237,0.15)" stroke="#a78bfa" strokeWidth="1" />
                <rect x="42" y="25" width="18" height="6" rx="1" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                <rect x="42" y="34" width="18" height="5" rx="1" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                <rect x="20" y="43" width="40" height="6" rx="1" fill="rgba(124,58,237,0.1)" stroke="rgba(167,139,250,0.25)" strokeWidth="1" />
                <rect x="20" y="52" width="40" height="4" rx="1" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
                <rect x="70" y="30" width="18" height="30" rx="4" stroke="#a78bfa" strokeWidth="2" />
                <rect x="73" y="34" width="12" height="4" rx="1" fill="rgba(124,58,237,0.2)" stroke="rgba(167,139,250,0.4)" strokeWidth="0.8" />
                <rect x="73" y="40" width="12" height="4" rx="1" fill="rgba(124,58,237,0.2)" stroke="rgba(167,139,250,0.4)" strokeWidth="0.8" />
                <rect x="73" y="46" width="12" height="4" rx="1" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.12)" strokeWidth="0.8" />
                <line x1="30" y1="65" x2="30" y2="80" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
                <line x1="50" y1="65" x2="50" y2="80" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
                <rect x="20" y="80" width="60" height="6" rx="2" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" fill="rgba(255,255,255,0.03)" />
                <circle cx="88" cy="38" r="2" fill="#a78bfa" opacity="0.9" />
                <circle cx="88" cy="46" r="2" fill="#22c55e" opacity="0.8" />
              </svg>
            </div>

            {/* Estadísticas */}
            <div className={styles.stats}>
              {[
                { value: '50+', label: 'Trabajos' },
                { value: '24h',  label: 'Respuesta' },
                { value: '100%', label: 'Garantía' },
              ].map((stat) => (
                <div key={stat.label} className={styles.stat}>
                  <span className={styles.statVal}>{stat.value}</span>
                  <span className={styles.statLabel}>{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Banner de anuncio */}
      <div className={styles.announcement}>
        <strong>Diagnóstico GRATIS</strong> en tu primer servicio &nbsp;|&nbsp;
        Respuesta en menos de <strong>24 horas</strong> &nbsp;|&nbsp;
        Garantía en todos los trabajos
      </div>
    </section>
  )
}

export default Hero