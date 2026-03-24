import { useNavigate, Link } from 'react-router-dom'
import { useState, useRef, useEffect } from 'react'
import { useAuthStore } from '../lib/authStore'
import { usePageTransition } from '../lib/usePageTransition'
import styles from '../styles/Navbar.module.css'

const navLinks = [
  { label: 'Servicios', href: '/#services', isRoute: false },
  { label: 'Planes',    href: '/#pricing',  isRoute: false },
  { label: 'Tienda',    href: '/tienda',   isRoute: true  },
  { label: 'Nosotros',  href: '/nosotros', isRoute: true },
  { label: 'Blog',      href: '/blog',     isRoute: true},
]

function Navbar() {
  const navigate = useNavigate()
  const { isAuthenticated, usuario, isAdmin, logout } = useAuthStore()
  const { navigateWithTransition } = usePageTransition()
  const [menuAbierto, setMenuAbierto] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const handleLogout = () => {
    logout()
    setMenuAbierto(false)
    navigate('/')
  }

  // ─── Cerrar menú al hacer clic fuera ───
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
        Spicy<span className={styles.accent}>Techzz</span>
      </Link>

      <div className={styles.searchBar}>
        <input
          type="text"
          placeholder="Busca servicios, componentes, equipos..."
          className={styles.searchInput}
        />
        <button className={styles.searchBtn} aria-label="Buscar">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </button>
      </div>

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

      {/* ─── Auth ─── */}
      {isAuthenticated ? (
        <div className={styles.userMenuWrapper} ref={menuRef}>
          <button
            className={styles.userIconBtn}
            onClick={() => setMenuAbierto(!menuAbierto)}
            aria-label="Menú de usuario"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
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
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
                Mi perfil
              </button>
              <button className={styles.dropdownItem} onClick={() => { setMenuAbierto(false); navigateWithTransition(() => navigate('/carrito')) }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <path d="M16 10a4 4 0 0 1-8 0"/>
                </svg>
                Mi carrito
              </button>
              <button className={styles.dropdownItem} onClick={() => { setMenuAbierto(false); navigateWithTransition(() => navigate('/mis-pedidos')) }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                </svg>
                Mis pedidos
              </button>
              {isAdmin && (
                <>
                  <div className={styles.dropdownDivider} />
                  <button className={styles.dropdownItemAdmin} onClick={() => { setMenuAbierto(false); navigateWithTransition(() => navigate('/admin')) }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="3" width="18" height="18" rx="2"/>
                      <path d="M3 9h18M9 21V9"/>
                    </svg>
                    Panel admin
                  </button>
                </>
              )}
              <div className={styles.dropdownDivider} />
              <button className={styles.dropdownItemDanger} onClick={handleLogout}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                  <polyline points="16 17 21 12 16 7"/>
                  <line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className={styles.authBtns}>
          <button className={styles.loginBtn} onClick={() => navigate('/login')}>
            Ingresar
          </button>
          <button className={styles.registerBtn} onClick={() => navigate('/register')}>
            Registrarse
          </button>
        </div>
      )}

      <button className={styles.iconBtn} aria-label="Carrito" onClick={() => navigate('/carrito')}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      </button>
    </nav>
  )
}

export default Navbar