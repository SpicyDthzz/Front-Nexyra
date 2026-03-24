import { Link } from 'react-router-dom'
import styles from '../styles/Footer.module.css'

const footerLinks = {
  Servicios: [
    { label: 'Formateo de PC',       href: '#services' },
    { label: 'Mantenimiento',        href: '#services' },
    { label: 'Ensamblado',           href: '#services' },
    { label: 'Instalación software', href: '#services' },
    { label: 'Drivers',              href: '#services' },
    { label: 'Activaciones',         href: '#services' },
  ],
  Empresa: [
    { label: 'Nosotros', href: '/nosotros' },
    { label: 'Planes',   href: '/#pricing' },
    { label: 'Tienda',   href: '/tienda'   },
    { label: 'Blog',     href: '/blog'     },
  ],
  Soporte: [
    { label: 'Centro de ayuda',   href: '/centro-ayuda' },
    { label: 'Estado del pedido', href: '/estado-envio' },
    { label: 'Garantías',         href: '/garantias'    },
    { label: 'Contacto',          href: '/#contact'     },
  ],
}

function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.top}>

          {/* ─── Marca ─── */}
          <div className={styles.brand}>
            <a href="#" className={styles.logo}>
              Spicy<span className={styles.accent}>Techzz</span>
            </a>
            <p className={styles.brandDesc}>
              Soporte técnico en Santiago. Formateos,
              mantenimientos, ensamblado de PC y más.
            </p>
            <div className={styles.socials}>
              {/* WhatsApp */}
              <a href="https://wa.me/56969030349" className={styles.socialBtn} aria-label="WhatsApp" target="_blank" rel="noreferrer">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.18 2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6.29 6.29l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </a>
              {/* Instagram */}
              <a href="#" className={styles.socialBtn} aria-label="Instagram" target="_blank" rel="noreferrer">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
              {/* Facebook */}
              <a href="#" className={styles.socialBtn} aria-label="Facebook" target="_blank" rel="noreferrer">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
            </div>
          </div>

          {/* ─── Columnas de links ─── */}
          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section} className={styles.col}>
              <h4 className={styles.colTitle}>{section}</h4>
              <ul className={styles.colLinks}>
                {links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} className={styles.colLink}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* ─── Bottom ─── */}
        <div className={styles.bottom}>
          <p>© 2026 SpicyTechzz — Todos los derechos reservados</p>
          <p>Santiago, Chile</p>
          <p>
            <Link to="/privacidad" className={styles.bottomLink}>Privacidad</Link>
            {' · '}
            <Link to="/terminos" className={styles.bottomLink}>Términos</Link>
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
