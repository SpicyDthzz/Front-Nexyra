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
        <div className={`${styles.heroLeft} ${styles.fadeInUp}`}>
          <div className={styles.badge}>
            <span className={styles.dot} />
            Soporte técnico
          </div>

          <h1 className={styles.title}>
            Tu equipo,<br />
            <span className={styles.accent}>al máximo<br />rendimiento.</span>
          </h1>

          <p className={styles.subtitle}>
            Formateos, mantenimientos, ensamblado de PC y más.
            Y con garantía incluida.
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

          {/* NUEVA SECCIÓN: Equipos Montados */}
          <div className={styles.extraActions}>
            <Link to="/equipos" className={styles.btnTertiary}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={styles.btnIcon}>
                <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
                <line x1="8" y1="21" x2="16" y2="21"/>
                <line x1="12" y1="17" x2="12" y2="21"/>
              </svg>
              <strong>Explorar Equipos Montados</strong>
            </Link>
          </div>
        </div>

        {/* ─── Columna derecha ─── */}
        <div className={`${styles.heroVisual} ${styles.fadeInRight}`}>
          <div className={styles.glassContainer}>
            <div className={styles.heroCard}>
              <h2 className={styles.cardTitle}>Ensamblado</h2>
              <p className={styles.cardSub}>Armamos equipos según tus necesidades.</p>

              <div className={styles.illustration}>
                <div className={styles.pcGlow} />
                <svg className={styles.pcSvg} viewBox="0 0 100 100" fill="none">
                  <rect x="15" y="20" width="55" height="60" rx="4" stroke="#a78bfa" strokeWidth="2.5" />
                  <rect x="15" y="65" width="55" height="15" rx="2" fill="rgba(124,58,237,0.1)" stroke="rgba(167,139,250,0.3)" strokeWidth="1" />
                  <rect x="22" y="45" width="42" height="12" rx="2" fill="rgba(124,58,237,0.2)" stroke="#a78bfa" strokeWidth="1.5" />
                  <rect x="52" y="48" width="6" height="6" rx="1" fill="rgba(255,255,255,0.1)" />
                  <circle cx="28" cy="35" r="5" stroke="rgba(167,139,250,0.4)" strokeWidth="1" />
                  <circle cx="28" cy="35" r="2" fill="rgba(167,139,250,0.2)" />
                  <line x1="60" y1="30" x2="60" y2="45" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
                  <line x1="64" y1="30" x2="64" y2="45" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
                  <circle cx="75" cy="40" r="1.5" fill="#a78bfa" opacity="0.9" />
                  <circle cx="75" cy="45" r="1.5" fill="#22c55e" opacity="0.8" />
                </svg>
              </div>

              <div className={styles.stats}>
                {[
                  { value: '50+', label: 'Trabajos' },
                  { value: '100%', label: 'Garantía' },
                ].map((stat) => (
                  <div key={stat.label} className={styles.stat}>
                    <span className={styles.statVal}>{stat.value}</span>
                    <span className={styles.statLabel}>{stat.label}</span>
                  </div>
                ))}
              </div>
              <Link to="/solicitar-pc" className={styles.heroCardBtn}>
                Solicitar mi PC →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero