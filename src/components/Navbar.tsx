import { useNavigate, Link, useLocation } from 'react-router-dom'
import { useState, useRef, useEffect } from 'react'
import { useAuthStore } from '@/shared/store/authStore'
import { usePageTransition } from '../lib/usePageTransition'
import { useNotificationStore } from '../lib/notificationStore'
import { useAdminBell } from '../lib/useAdminBell'
import styles from '../styles/Navbar.module.css'

// --- SE MODIFICÓ: Un solo enlace de seguimiento universal para todos ---
const navLinks = [
  { label: 'Servicios',    href: '/#services',    isRoute: false },
  { label: 'Planes',       href: '/#pricing',     isRoute: false },
  { label: 'Tienda',       href: '/tienda',       isRoute: true  },
  { label: 'Nosotros',     href: '/nosotros',     isRoute: true  },
  { label: 'Contáctanos',  href: '/contacto',     isRoute: true  },
]

function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, usuario, isAdmin, logout } = useAuthStore()
  const { navigateWithTransition } = usePageTransition()
  
  const mensaje = useNotificationStore((state) => state.mensaje)
  const visible = useNotificationStore((state) => state.visible)
  const pedidosPendientes = useAdminBell()

  const [menuAbierto, setMenuAbierto] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const esCarrito = location.pathname === '/carrito'

  const handleLogout = () => {
    logout()
    setMenuAbierto(false)
    navigate('/')
  }

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuAbierto(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <nav className={styles.navbar}>
      <Link to="/" className={styles.logo}>
        Nex<span className={styles.accent}>yra</span>
      </Link>

      <div className={styles.navRight}>
        <ul className={styles.navLinks}>
          {navLinks.map((link) => (
            <li key={link.label}>
              {link.isRoute ? (
                <Link to={link.href} className={styles.navLink}>{link.label}</Link>
              ) : (
                <a href={link.href} className={styles.navLink}>{link.label}</a>
              )}
            </li>
          ))}
        </ul>

        <div className={styles.authActions}>
          {isAuthenticated ? (
            <div className={styles.userMenuWrapper} ref={menuRef}>
              <button
                className={styles.userIconBtn}
                onClick={() => setMenuAbierto(!menuAbierto)}
                aria-label="Menú de usuario"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
                </svg>
                <span className={styles.userIconName}>{usuario?.nombre.split(' ')[0]}</span>
                <svg className={`${styles.chevron} ${menuAbierto ? styles.chevronOpen : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {menuAbierto && (
                <div className={styles.dropdown}>
                  <div className={styles.dropdownHeader}>
                    <span className={styles.dropdownNombre}>{usuario?.nombre}</span>
                    <span className={styles.dropdownEmail}>{usuario?.email}</span>
                  </div>
                  <div className={styles.dropdownDivider} />
                  
                  <button className={styles.dropdownItem} onClick={() => { setMenuAbierto(false); navigateWithTransition(() => navigate('/perfil')) }}>
                    Mi perfil
                  </button>
                  
                  <button className={styles.dropdownItem} onClick={() => { setMenuAbierto(false); navigateWithTransition(() => navigate('/carrito')) }}>
                    Mi carrito
                  </button>

                  <button className={styles.dropdownItem} onClick={() => { setMenuAbierto(false); navigateWithTransition(() => navigate('/mis-pedidos')) }}>
                    Mis pedidos
                  </button>

                  <button className={styles.dropdownItem} onClick={() => { setMenuAbierto(false); navigateWithTransition(() => navigate('/mis-equipos')) }}>
                    Historial Técnico
                  </button>

                  <button className={styles.dropdownItem} onClick={() => { setMenuAbierto(false); navigateWithTransition(() => navigate('/seguimiento')) }}>
                    Ver seguimiento
                  </button>

                  {isAdmin && (
                    <button className={styles.dropdownItemAdmin} onClick={() => { setMenuAbierto(false); navigateWithTransition(() => navigate('/admin')) }}>
                      Panel admin
                    </button>
                  )}
                  <div className={styles.dropdownDivider} />
                  
                  <button className={styles.dropdownItemDanger} onClick={handleLogout}>
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className={styles.authBtns}>
              <button className={styles.loginBtn} onClick={() => navigate('/login')}>Ingresar</button>
              <button className={styles.registerBtn} onClick={() => navigate('/register')}>Registrarse</button>
            </div>
          )}

          {isAdmin && (
            <div className={styles.bellWrapper}>
              <button
                className={styles.iconBtn}
                aria-label="Pedidos pendientes"
                onClick={() => navigate('/admin/pedidos')}
                title={pedidosPendientes > 0 ? `${pedidosPendientes} pedido${pedidosPendientes > 1 ? 's' : ''} pendiente${pedidosPendientes > 1 ? 's' : ''}` : 'Sin pedidos pendientes'}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
              </button>
              {pedidosPendientes > 0 && (
                <span className={styles.bellBadge}>{pedidosPendientes > 99 ? '99+' : pedidosPendientes}</span>
              )}
            </div>
          )}

          {!esCarrito && (
            <div className={styles.cartWrapper}>
              <button className={styles.iconBtn} aria-label="Carrito" onClick={() => navigate('/carrito')}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
              </button>
              
              {visible && (
                <div className={styles.cartTooltip}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className={styles.tooltipIcon}>
                     <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>{mensaje}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar