import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/shared/store/authStore'
import {
  getUsuarios, getProductosAdmin, getTodosPedidos, getAdminResumen,
  type UsuarioAdmin, type ProductoAdmin, type PedidoAdmin, type AdminResumen as AdminResumenData,
} from '../services/adminService'
import { getMensajes, type ContactoMensaje } from '../services/contactoService'

import AdminResumen from './AdminResumen'
import AdminUsuarios from './AdminUsuarios'
import AdminProductos from './AdminProductos'
import AdminPedidosPanel from './AdminPedidosPanel'
import AdminTaller from './AdminTaller'
import AdminContacto from './AdminContacto'
import AdminCupones from './AdminCupones'
import AdminDevoluciones from './AdminDevoluciones'
import AdminPcCustom from './AdminPcCustom'

import styles from '../styles/AdminDashboard.module.css'

type Seccion = 'resumen' | 'usuarios' | 'productos' | 'equipos' | 'pedidos' | 'taller' | 'contacto' | 'cupones' | 'devoluciones' | 'pc_custom'

function AdminDashboard() {
  const navigate = useNavigate()
  const { usuario, logout } = useAuthStore()

  const [seccion, setSeccion] = useState<Seccion>('resumen')

  // ─── Estado compartido ───
  const [usuarios, setUsuarios] = useState<UsuarioAdmin[]>([])
  const [productos, setProductos] = useState<ProductoAdmin[]>([])
  const [pedidos, setPedidos] = useState<PedidoAdmin[]>([])
  const [resumen, setResumen] = useState<AdminResumenData | null>(null)

  const [mensajes, setMensajes] = useState<ContactoMensaje[]>([])

  const [loadingUsuarios, setLoadingUsuarios] = useState(true)
  const [loadingProductos, setLoadingProductos] = useState(true)
  const [loadingPedidos, setLoadingPedidos] = useState(true)
  const [loadingMensajes, setLoadingMensajes] = useState(true)

  // ─── Carga inicial ───
  useEffect(() => {
    getUsuarios().then(setUsuarios).finally(() => setLoadingUsuarios(false))
    getProductosAdmin().then(setProductos).finally(() => setLoadingProductos(false))
    getTodosPedidos().then(setPedidos).finally(() => setLoadingPedidos(false))
    getAdminResumen().then(setResumen).catch(() => {})
    getMensajes().then(setMensajes).catch(() => {}).finally(() => setLoadingMensajes(false))
  }, [])

  const handleLogout = () => { logout(); navigate('/') }

  // ─── KPIs y Filtros ───
  const totalActivos = usuarios.filter(u => u.activo).length
  const totalAdmins = usuarios.filter(u => u.roles.includes('ROLE_ADMIN')).length
  
  // NUEVO: Filtros para separar la vista de Componentes de la de PCs Armados
  const soloEquipos = productos.filter(p => p.categoria?.startsWith('EQUIPO_'))
  const soloComponentes = productos.filter(p => !p.categoria?.startsWith('EQUIPO_'))

  const pedidosPendientes = resumen?.pedidosPendientes ?? pedidos.filter(p => p.estado === 'PENDIENTE').length
  const totalVentas = resumen?.totalVentas ?? pedidos
    .filter(p => p.estado !== 'CANCELADO')
    .reduce((acc, p) => acc + p.total, 0)

  const mensajesNoLeidos = mensajes.filter(m => m.estado === 'NUEVO').length

  const tituloSeccion: Record<Seccion, string> = {
    resumen:   'Dashboard General',
    usuarios:  'Gestión de usuarios',
    productos: 'Gestión de productos',
    equipos:   'Gestión de Equipos Armados',
    pedidos:   'Gestión de pedidos',
    taller:    'Taller Técnico',
    contacto:  'Mensajes de Contacto',
    cupones:      'Cupones de Descuento',
    devoluciones: 'Gestión de Devoluciones',
    pc_custom:    'Solicitudes PC a Medida',
  }

  return (
    <div className={styles.page}>

      {/* ─── SIDEBAR ─── */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarLogo}>Nex<span className={styles.accent}>yra</span></div>
        <nav className={styles.sidebarNav}>
          <button
            className={`${styles.navItem} ${seccion === 'resumen' ? styles.active : ''}`}
            onClick={() => setSeccion('resumen')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>
            </svg>
            Resumen (Dashboard)
          </button>
          <button
            className={`${styles.navItem} ${seccion === 'usuarios' ? styles.active : ''}`}
            onClick={() => setSeccion('usuarios')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
            Usuarios
          </button>
          <button
            className={`${styles.navItem} ${seccion === 'productos' ? styles.active : ''}`}
            onClick={() => setSeccion('productos')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
            </svg>
            Productos
          </button>

          {/* NUEVO BOTÓN: Equipos Armados */}
          <button
            className={`${styles.navItem} ${seccion === 'equipos' ? styles.active : ''}`}
            onClick={() => setSeccion('equipos')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
            </svg>
            Equipos Armados
          </button>

          <button
            className={`${styles.navItem} ${seccion === 'pedidos' ? styles.active : ''}`}
            onClick={() => setSeccion('pedidos')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>
            </svg>
            Pedidos
            {pedidosPendientes > 0 && (
              <span className={styles.badge_count}>{pedidosPendientes}</span>
            )}
          </button>
          <button
            className={`${styles.navItem} ${seccion === 'taller' ? styles.active : ''}`}
            onClick={() => setSeccion('taller')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
            </svg>
            Taller Técnico
          </button>
          <button
            className={`${styles.navItem} ${seccion === 'contacto' ? styles.active : ''}`}
            onClick={() => setSeccion('contacto')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
            Mensajes
            {mensajesNoLeidos > 0 && (
              <span className={styles.badge_count}>{mensajesNoLeidos}</span>
            )}
          </button>
          <button
            className={`${styles.navItem} ${seccion === 'cupones' ? styles.active : ''}`}
            onClick={() => setSeccion('cupones')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 12v10H4V12"/><path d="M22 7H2v5h20V7z"/><path d="M12 22V7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>
            </svg>
            Cupones
          </button>
          <button
            className={`${styles.navItem} ${seccion === 'devoluciones' ? styles.active : ''}`}
            onClick={() => setSeccion('devoluciones')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.73"/>
            </svg>
            Devoluciones
          </button>
          <button
            className={`${styles.navItem} ${seccion === 'pc_custom' ? styles.active : ''}`}
            onClick={() => setSeccion('pc_custom')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>
              <path d="M9 8h6M9 11h4"/>
            </svg>
            PC a Medida
          </button>
        </nav>
        <div className={styles.sidebarFooter}>
          <div className={styles.adminInfo}>
            <div className={styles.adminAvatar}>{usuario?.nombre.charAt(0).toUpperCase()}</div>
            <div>
              <p className={styles.adminName}>{usuario?.nombre.split(' ')[0]}</p>
              <p className={styles.adminRole}>Administrador</p>
            </div>
          </div>
          <button className={styles.logoutBtn} onClick={handleLogout}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            Salir
          </button>
        </div>
      </aside>

      {/* ─── MAIN ─── */}
      <main className={styles.main}>

        {/* Header */}
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>{tituloSeccion[seccion]}</h1>
            <p className={styles.subtitle}>Panel de administración Nexyra</p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className={styles.backBtn} onClick={() => navigate('/')}>← Volver al inicio</button>
          </div>
        </div>

        {/* KPIs dinámicos */}
        <div className={styles.stats}>
          {seccion === 'resumen' && (
            <>
              <div className={styles.stat}>
                <span className={styles.statVal}>${totalVentas.toLocaleString('es-CL')}</span>
                <span className={styles.statLabel}>Ingresos Totales</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>{resumen?.totalPedidos ?? pedidos.length}</span>
                <span className={styles.statLabel}>Pedidos Totales</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>{resumen?.totalUsuarios ?? usuarios.length}</span>
                <span className={styles.statLabel}>Usuarios Registrados</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>{resumen?.totalProductos ?? productos.length}</span>
                <span className={styles.statLabel}>Catálogo de Productos</span>
              </div>
            </>
          )}
          {seccion === 'usuarios' && (
            <>
              <div className={styles.stat}>
                <span className={styles.statVal}>{usuarios.length}</span>
                <span className={styles.statLabel}>Total usuarios</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>{totalActivos}</span>
                <span className={styles.statLabel}>Activos</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>{usuarios.length - totalActivos}</span>
                <span className={styles.statLabel}>Inactivos</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>{totalAdmins}</span>
                <span className={styles.statLabel}>Admins</span>
              </div>
            </>
          )}
          
          {/* KPIs para Componentes */}
          {seccion === 'productos' && (
            <>
              <div className={styles.stat}>
                <span className={styles.statVal}>{soloComponentes.length}</span>
                <span className={styles.statLabel}>Total componentes</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>{soloComponentes.filter(p => p.activo).length}</span>
                <span className={styles.statLabel}>Activos</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>{soloComponentes.filter(p => p.stock === 0).length}</span>
                <span className={styles.statLabel}>Sin stock</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>{soloComponentes.reduce((acc, p) => acc + p.stock, 0)}</span>
                <span className={styles.statLabel}>Unidades totales</span>
              </div>
            </>
          )}

          {/* NUEVO: KPIs para Equipos Armados */}
          {seccion === 'equipos' && (
            <>
              <div className={styles.stat}>
                <span className={styles.statVal}>{soloEquipos.length}</span>
                <span className={styles.statLabel}>Equipos en catálogo</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>{soloEquipos.filter(p => p.activo).length}</span>
                <span className={styles.statLabel}>Activos</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>{soloEquipos.filter(p => p.stock === 0).length}</span>
                <span className={styles.statLabel}>Sin stock</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>{soloEquipos.reduce((acc, p) => acc + p.stock, 0)}</span>
                <span className={styles.statLabel}>Unidades totales</span>
              </div>
            </>
          )}

          {seccion === 'pedidos' && (
            <>
              <div className={styles.stat}>
                <span className={styles.statVal}>{pedidos.length}</span>
                <span className={styles.statLabel}>Total pedidos</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>{pedidosPendientes}</span>
                <span className={styles.statLabel}>Pendientes</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>{pedidos.filter(p => p.estado === 'ENTREGADO').length}</span>
                <span className={styles.statLabel}>Entregados</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>${totalVentas.toLocaleString('es-CL')}</span>
                <span className={styles.statLabel}>Total ventas</span>
              </div>
            </>
          )}
          {seccion === 'taller' && (
            <>
              <div className={styles.stat}>
                <span className={styles.statVal}>{usuarios.length}</span>
                <span className={styles.statLabel}>Clientes Registrados</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>6 Meses</span>
                <span className={styles.statLabel}>Garantía Legal</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>Activo</span>
                <span className={styles.statLabel}>Estado Sistema</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>{usuario?.nombre.split(' ')[0]}</span>
                <span className={styles.statLabel}>Técnico en turno</span>
              </div>
            </>
          )}
          {seccion === 'contacto' && (
            <>
              <div className={styles.stat}>
                <span className={styles.statVal}>{mensajes.length}</span>
                <span className={styles.statLabel}>Total mensajes</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>{mensajesNoLeidos}</span>
                <span className={styles.statLabel}>Sin leer</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>{mensajes.length - mensajesNoLeidos}</span>
                <span className={styles.statLabel}>Leídos</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>{mensajes.filter(m => m.tipoServicio === 'MANTENCION').length}</span>
                <span className={styles.statLabel}>Mantenciones</span>
              </div>
            </>
          )}
          {seccion === 'devoluciones' && (
            <>
              <div className={styles.stat}>
                <span className={styles.statVal}>—</span>
                <span className={styles.statLabel}>Total solicitudes</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>—</span>
                <span className={styles.statLabel}>Pendientes</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>—</span>
                <span className={styles.statLabel}>Aprobadas</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>—</span>
                <span className={styles.statLabel}>Rechazadas</span>
              </div>
            </>
          )}
          {seccion === 'pc_custom' && (
            <>
              <div className={styles.stat}>
                <span className={styles.statVal}>—</span>
                <span className={styles.statLabel}>Total solicitudes</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>—</span>
                <span className={styles.statLabel}>Pendientes</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>—</span>
                <span className={styles.statLabel}>Gestionadas</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statVal}>—</span>
                <span className={styles.statLabel}>Esta semana</span>
              </div>
            </>
          )}
        </div>

        {/* ─── RENDERIZADO DE SECCIONES ─── */}

        {seccion === 'resumen' && (
          <AdminResumen
            pedidos={pedidos}
            usuarios={usuarios.length}
            productos={productos.length}
          />
        )}

        {seccion === 'usuarios' && (
          <AdminUsuarios
            usuarios={usuarios}
            setUsuarios={setUsuarios}
            loading={loadingUsuarios}
          />
        )}

        {/* Vista de Componentes (Filtramos para que NO se vean equipos) */}
        {seccion === 'productos' && (
          <AdminProductos
            productos={soloComponentes}
            setProductos={setProductos}
            loading={loadingProductos}
            esVistaEquipos={false} 
          />
        )}

        {/* NUEVO: Vista de Equipos (Filtramos para que SOLO se vean equipos) */}
        {seccion === 'equipos' && (
          <AdminProductos
            productos={soloEquipos}
            setProductos={setProductos}
            refetchProductos={() => getProductosAdmin().then(setProductos)}
            loading={loadingProductos}
            esVistaEquipos={true}
          />
        )}

        {seccion === 'pedidos' && (
          <AdminPedidosPanel
            pedidos={pedidos}
            setPedidos={setPedidos}
            loading={loadingPedidos}
          />
        )}

        {seccion === 'taller' && (
          <AdminTaller
            usuarios={usuarios}
          />
        )}

        {seccion === 'contacto' && (
          <AdminContacto
            mensajes={mensajes}
            setMensajes={setMensajes}
            loading={loadingMensajes}
          />
        )}

        {seccion === 'cupones' && <AdminCupones />}

        {seccion === 'devoluciones' && <AdminDevoluciones />}

        {seccion === 'pc_custom' && <AdminPcCustom />}

      </main>
    </div>
  )
}

export default AdminDashboard