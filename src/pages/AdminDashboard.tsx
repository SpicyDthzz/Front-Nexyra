import { useEffect, useState, useRef, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../lib/authStore'
import {
  getUsuarios, updateUsuario, toggleUsuario, deleteUsuario,
  getProductosAdmin, createProducto, updateProducto, toggleProducto,
  getTodosPedidos, updateEstadoPedido,
  type UsuarioAdmin, type ProductoAdmin, type ProductoForm, type PedidoAdmin,
} from '../services/adminService'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts'
import styles from '../styles/AdminDashboard.module.css'

// ─── LISTA OFICIAL DE CATEGORÍAS (Para evitar errores de tipeo) ───
const CATEGORIAS_TIENDA = [
  'Procesadores',
  'Placas Madres',
  'Memorias RAM',
  'Tarjetas de Video',
  'Almacenamiento',
  'Fuentes de Poder',
  'Gabinetes',
  'Refrigeración',
  'Periféricos',
  'Monitores',
  'Notebooks'
]

const emptyProductoForm: ProductoForm = {
  nombre: '', descripcion: '', precio: 0,
  stock: 0, categoria: '', imagen: null,
}

const ESTADOS = ['PENDIENTE', 'CONFIRMADO', 'EN_PROCESO', 'ENTREGADO', 'CANCELADO']
const ITEMS_POR_PAGINA = 10

const estadoColor: Record<string, string> = {
  PENDIENTE:  styles.badgeWarn,
  CONFIRMADO: styles.badgeBlue,
  EN_PROCESO: styles.badgeAdmin,
  ENTREGADO:  styles.badgeActive,
  CANCELADO:  styles.badgeInactive,
}

const estadoLabel: Record<string, string> = {
  PENDIENTE:  'Pendiente',
  CONFIRMADO: 'Confirmado',
  EN_PROCESO: 'En proceso',
  ENTREGADO:  'Entregado',
  CANCELADO:  'Cancelado',
}

const COLORS = ['#fbbf24', '#60a5fa', '#a78bfa', '#4ade80', '#f87171']

function AdminDashboard() {
  const navigate = useNavigate()
  const { token, usuario, logout } = useAuthStore()

  const [seccion, setSeccion] = useState<'resumen' | 'usuarios' | 'productos' | 'pedidos'>('resumen')

  const [pageUsuarios, setPageUsuarios] = useState(1)
  const [pageProductos, setPageProductos] = useState(1)
  const [pagePedidos, setPagePedidos] = useState(1)

  const [usuarios, setUsuarios] = useState<UsuarioAdmin[]>([])
  const [loadingUsuarios, setLoadingUsuarios] = useState(true)
  const [editando, setEditando] = useState<UsuarioAdmin | null>(null)
  const [editForm, setEditForm] = useState({ nombre: '', telefono: '' })

  const [productos, setProductos] = useState<ProductoAdmin[]>([])
  const [loadingProductos, setLoadingProductos] = useState(true)
  const [modalProducto, setModalProducto] = useState<ProductoAdmin | null | 'nuevo'>(null)
  const [productoForm, setProductoForm] = useState<ProductoForm>(emptyProductoForm)

  const [pedidos, setPedidos] = useState<PedidoAdmin[]>([])
  const [loadingPedidos, setLoadingPedidos] = useState(true)
  const [pedidoExpandido, setPedidoExpandido] = useState<number | null>(null)

  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploadingImg, setUploadingImg] = useState(false)
  const [previewImg, setPreviewImg] = useState<string | null>(null)

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !token) return
    setUploadingImg(true)
    setError(null)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('http://localhost:8080/api/imagenes/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      })
      if (!res.ok) throw new Error('Error al subir la imagen')
      const data = await res.json()
      setProductoForm(prev => ({ ...prev, imagen: data.url }))
      setPreviewImg(data.url)
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message)
    } finally {
      setUploadingImg(false)
    }
  }

  useEffect(() => {
    if (!token) return
    getUsuarios(token).then(setUsuarios).finally(() => setLoadingUsuarios(false))
    getProductosAdmin(token).then(setProductos).finally(() => setLoadingProductos(false))
    getTodosPedidos(token).then(setPedidos).finally(() => setLoadingPedidos(false))
  }, [token])

  const handleLogout = () => { logout(); navigate('/') }

  useEffect(() => {
    setPageUsuarios(1); setPageProductos(1); setPagePedidos(1);
    setPedidoExpandido(null);
  }, [seccion])

  const handleToggleUsuario = async (id: number) => {
    if (!token) return
    await toggleUsuario(token, id)
    setUsuarios(prev => prev.map(u => u.id === id ? { ...u, activo: !u.activo } : u))
  }

  const handleDeleteUsuario = async (id: number) => {
    if (!token || !confirm('¿Eliminar este usuario?')) return
    await deleteUsuario(token, id)
    setUsuarios(prev => prev.filter(u => u.id !== id))
  }

  const handleEditUsuario = (u: UsuarioAdmin) => {
    setEditando(u)
    setEditForm({ nombre: u.nombre, telefono: u.telefono || '' })
  }

  const handleEditSave = async () => {
    if (!token || !editando) return
    const updated = await updateUsuario(token, editando.id, editForm)
    setUsuarios(prev => prev.map(u => u.id === updated.id ? updated : u))
    setEditando(null)
  }

  const handleEditProducto = (p: ProductoAdmin) => {
    setProductoForm({
      nombre: p.nombre, descripcion: p.descripcion || '',
      precio: p.precio, stock: p.stock,
      categoria: p.categoria || '', imagen: p.imagen,
    })
    setPreviewImg(p.imagen)
    setModalProducto(p)
  }

  const handleNuevoProducto = () => {
    setProductoForm(emptyProductoForm)
    setPreviewImg(null)
    setModalProducto('nuevo')
  }

  const handleProductoSave = async () => {
    if (!token) return
    if (!productoForm.categoria) {
      setError("Debes seleccionar una categoría");
      return;
    }
    setError(null)
    try {
      if (modalProducto === 'nuevo') {
        const nuevo = await createProducto(token, productoForm)
        setProductos(prev => [nuevo, ...prev])
      } else if (modalProducto) {
        const updated = await updateProducto(token, (modalProducto as ProductoAdmin).id, productoForm)
        setProductos(prev => prev.map(p => p.id === updated.id ? updated : p))
      }
      setModalProducto(null)
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message)
    }
  }

  const handleToggleProducto = async (id: number) => {
    if (!token) return
    await toggleProducto(token, id)
    setProductos(prev => prev.map(p => p.id === id ? { ...p, activo: !p.activo } : p))
  }

  const handleEstadoPedido = async (id: number, estado: string) => {
    if (!token) return
    setError(null)
    try {
      const updated = await updateEstadoPedido(token, id, estado)
      setPedidos(prev => prev.map(p => p.id === updated.id ? { ...p, estado: updated.estado } : p))
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message)
    }
  }

  const totalActivos = usuarios.filter(u => u.activo).length
  const totalAdmins = usuarios.filter(u => u.roles.includes('ROLE_ADMIN')).length
  const totalStock = productos.reduce((acc, p) => acc + p.stock, 0)
  const pedidosPendientes = pedidos.filter(p => p.estado === 'PENDIENTE').length
  const totalVentas = pedidos
    .filter(p => p.estado !== 'CANCELADO')
    .reduce((acc, p) => acc + p.total, 0)

  const datosVentas = useMemo(() => {
    const ventasPorDia: Record<string, number> = {}
    const pedidosFiltrados = pedidos.filter(p => p.estado !== 'CANCELADO')
    pedidosFiltrados.forEach(p => {
      const fecha = new Date(p.fechaPedido).toLocaleDateString('es-CL', { month: 'short', day: 'numeric' })
      ventasPorDia[fecha] = (ventasPorDia[fecha] || 0) + p.total
    })
    return Object.keys(ventasPorDia).map(fecha => ({
      fecha, total: ventasPorDia[fecha]
    })).reverse()
  }, [pedidos])

  const datosEstadosPedidos = useMemo(() => {
    return ESTADOS.map(estado => ({
      name: estadoLabel[estado],
      value: pedidos.filter(p => p.estado === estado).length
    })).filter(d => d.value > 0)
  }, [pedidos])

  const datosTopProductos = useMemo(() => {
    return [...productos]
      .filter(p => p.activo)
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 5)
      .map(p => ({
        nombre: p.nombre.length > 15 ? p.nombre.substring(0, 15) + '...' : p.nombre,
        stock: p.stock
      }))
  }, [productos])

  const totalPagesUsuarios = Math.ceil(usuarios.length / ITEMS_POR_PAGINA) || 1
  const usuariosPaginados = usuarios.slice((pageUsuarios - 1) * ITEMS_POR_PAGINA, pageUsuarios * ITEMS_POR_PAGINA)

  const totalPagesProductos = Math.ceil(productos.length / ITEMS_POR_PAGINA) || 1
  const productosPaginados = productos.slice((pageProductos - 1) * ITEMS_POR_PAGINA, pageProductos * ITEMS_POR_PAGINA)

  const totalPagesPedidos = Math.ceil(pedidos.length / ITEMS_POR_PAGINA) || 1
  const pedidosPaginados = pedidos.slice((pagePedidos - 1) * ITEMS_POR_PAGINA, pagePedidos * ITEMS_POR_PAGINA)

  return (
    <div className={styles.page}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarLogo}>Spicy<span className={styles.accent}>Techzz</span></div>
        <nav className={styles.sidebarNav}>
          <button className={`${styles.navItem} ${seccion === 'resumen' ? styles.active : ''}`} onClick={() => setSeccion('resumen')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>
            Resumen (Dashboard)
          </button>
          <button className={`${styles.navItem} ${seccion === 'usuarios' ? styles.active : ''}`} onClick={() => setSeccion('usuarios')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            Usuarios
          </button>
          <button className={`${styles.navItem} ${seccion === 'productos' ? styles.active : ''}`} onClick={() => setSeccion('productos')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
            Productos
          </button>
          <button className={`${styles.navItem} ${seccion === 'pedidos' ? styles.active : ''}`} onClick={() => setSeccion('pedidos')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
            Pedidos
            {pedidosPendientes > 0 && <span className={styles.badge_count}>{pedidosPendientes}</span>}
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
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            Salir
          </button>
        </div>
      </aside>

      <main className={styles.main}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>
              {seccion === 'resumen' ? 'Dashboard General' : seccion === 'usuarios' ? 'Gestión de usuarios' : seccion === 'productos' ? 'Gestión de productos' : 'Gestión de pedidos'}
            </h1>
            <p className={styles.subtitle}>Panel de administración SpicyTechzz</p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            {seccion === 'productos' && <button className={styles.newBtn} onClick={handleNuevoProducto}>+ Nuevo producto</button>}
            <button className={styles.backBtn} onClick={() => navigate('/')}>← Volver al inicio</button>
          </div>
        </div>

        <div className={styles.stats}>
          {seccion === 'resumen' && (
            <>
              <div className={styles.stat}><span className={styles.statVal}>${totalVentas.toLocaleString('es-CL')}</span><span className={styles.statLabel}>Ingresos Totales</span></div>
              <div className={styles.stat}><span className={styles.statVal}>{pedidos.length}</span><span className={styles.statLabel}>Pedidos Totales</span></div>
              <div className={styles.stat}><span className={styles.statVal}>{usuarios.length}</span><span className={styles.statLabel}>Usuarios Registrados</span></div>
              <div className={styles.stat}><span className={styles.statVal}>{productos.length}</span><span className={styles.statLabel}>Catálogo de Productos</span></div>
            </>
          )}
          {seccion === 'usuarios' && (
            <>
              <div className={styles.stat}><span className={styles.statVal}>{usuarios.length}</span><span className={styles.statLabel}>Total usuarios</span></div>
              <div className={styles.stat}><span className={styles.statVal}>{totalActivos}</span><span className={styles.statLabel}>Activos</span></div>
              <div className={styles.stat}><span className={styles.statVal}>{usuarios.length - totalActivos}</span><span className={styles.statLabel}>Inactivos</span></div>
              <div className={styles.stat}><span className={styles.statVal}>{totalAdmins}</span><span className={styles.statLabel}>Admins</span></div>
            </>
          )}
          {seccion === 'productos' && (
            <>
              <div className={styles.stat}><span className={styles.statVal}>{productos.length}</span><span className={styles.statLabel}>Total productos</span></div>
              <div className={styles.stat}><span className={styles.statVal}>{productos.filter(p => p.activo).length}</span><span className={styles.statLabel}>Activos</span></div>
              <div className={styles.stat}><span className={styles.statVal}>{productos.filter(p => p.stock === 0).length}</span><span className={styles.statLabel}>Sin stock</span></div>
              <div className={styles.stat}><span className={styles.statVal}>{totalStock}</span><span className={styles.statLabel}>Unidades totales</span></div>
            </>
          )}
          {seccion === 'pedidos' && (
            <>
              <div className={styles.stat}><span className={styles.statVal}>{pedidos.length}</span><span className={styles.statLabel}>Total pedidos</span></div>
              <div className={styles.stat}><span className={styles.statVal}>{pedidosPendientes}</span><span className={styles.statLabel}>Pendientes</span></div>
              <div className={styles.stat}><span className={styles.statVal}>{pedidos.filter(p => p.estado === 'ENTREGADO').length}</span><span className={styles.statLabel}>Entregados</span></div>
              <div className={styles.stat}><span className={styles.statVal}>${totalVentas.toLocaleString('es-CL')}</span><span className={styles.statLabel}>Total ventas</span></div>
            </>
          )}
        </div>

        {error && <p className={styles.error}>{error}</p>}

        {seccion === 'resumen' && (
          <div className={styles.chartsGrid}>
            <div className={styles.chartCardFull}>
              <h3 className={styles.chartTitle}>Historial de Ingresos</h3>
              <div className={styles.chartContainerFull}>
                {datosVentas.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={datosVentas}>
                      <defs><linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#a78bfa" stopOpacity={0.3}/><stop offset="95%" stopColor="#a78bfa" stopOpacity={0}/></linearGradient></defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                      <XAxis dataKey="fecha" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value.toLocaleString()}`} />
                      <Tooltip contentStyle={{ backgroundColor: '#111111', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '8px', color: '#f8f8f8' }} itemStyle={{ color: '#a78bfa' }} formatter={(value: any) => [`$${Number(value).toLocaleString('es-CL')}`, 'Ingresos']} />
                      <Area type="monotone" dataKey="total" stroke="#a78bfa" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : <div className={styles.emptyChart}>No hay datos de ventas aún</div>}
              </div>
            </div>
            <div className={styles.chartCardHalf}>
              <h3 className={styles.chartTitle}>Distribución de Pedidos</h3>
              <div className={styles.chartContainerHalf}>
                {datosEstadosPedidos.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={datosEstadosPedidos} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                        {datosEstadosPedidos.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#111111', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '8px', color: '#f8f8f8' }} />
                      <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: '12px', color: '#888888' }}/>
                    </PieChart>
                  </ResponsiveContainer>
                ) : <div className={styles.emptyChart}>No hay pedidos registrados</div>}
              </div>
            </div>
            <div className={styles.chartCardHalf}>
              <h3 className={styles.chartTitle}>Alerta de Stock (Top 5 bajos)</h3>
              <div className={styles.chartContainerHalf}>
                {datosTopProductos.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={datosTopProductos} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                      <XAxis type="number" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis dataKey="nombre" type="category" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} width={100} />
                      <Tooltip contentStyle={{ backgroundColor: '#111111', borderColor: 'rgba(255,255,255,0.08)', borderRadius: '8px', color: '#f8f8f8' }} cursor={{fill: 'rgba(255,255,255,0.02)'}} />
                      <Bar dataKey="stock" fill="#f87171" radius={[0, 4, 4, 0]} barSize={20}>
                        {datosTopProductos.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.stock <= 3 ? '#f87171' : '#a78bfa'} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : <div className={styles.emptyChart}>No hay productos registrados</div>}
              </div>
            </div>
          </div>
        )}

        {seccion === 'usuarios' && (
          loadingUsuarios ? <div className={styles.loading}>Cargando...</div> : (
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead><tr><th>ID</th><th>Nombre</th><th>Email</th><th>Teléfono</th><th>Rol</th><th>Estado</th><th>Registro</th><th>Acciones</th></tr></thead>
                <tbody>
                  {usuariosPaginados.map(u => (
                    <tr key={u.id}>
                      <td className={styles.id}>#{u.id}</td><td className={styles.nombre}>{u.nombre}</td><td className={styles.email}>{u.email}</td><td>{u.telefono || '—'}</td>
                      <td><span className={`${styles.badge} ${u.roles.includes('ROLE_ADMIN') ? styles.badgeAdmin : styles.badgeUser}`}>{u.roles.includes('ROLE_ADMIN') ? 'Admin' : 'Usuario'}</span></td>
                      <td><span className={`${styles.badge} ${u.activo ? styles.badgeActive : styles.badgeInactive}`}>{u.activo ? 'Activo' : 'Inactivo'}</span></td>
                      <td className={styles.fecha}>{new Date(u.fechaRegistro).toLocaleDateString('es-CL')}</td>
                      <td><div className={styles.actions}><button className={styles.editBtn} onClick={() => handleEditUsuario(u)}>Editar</button><button className={`${styles.toggleBtn} ${u.activo ? styles.deactivate : styles.activate}`} onClick={() => handleToggleUsuario(u.id)}>{u.activo ? 'Desactivar' : 'Activar'}</button><button className={styles.deleteBtn} onClick={() => handleDeleteUsuario(u.id)}>Eliminar</button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {usuarios.length > ITEMS_POR_PAGINA && <div className={styles.pagination}><button className={styles.pageBtn} disabled={pageUsuarios === 1} onClick={() => setPageUsuarios(p => p - 1)}>Anterior</button><span className={styles.pageInfo}>Página {pageUsuarios} de {totalPagesUsuarios}</span><button className={styles.pageBtn} disabled={pageUsuarios === totalPagesUsuarios} onClick={() => setPageUsuarios(p => p + 1)}>Siguiente</button></div>}
            </div>
          )
        )}

        {seccion === 'productos' && (
          loadingProductos ? <div className={styles.loading}>Cargando...</div> : (
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead><tr><th>ID</th><th>Nombre</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Estado</th><th>Acciones</th></tr></thead>
                <tbody>
                  {productosPaginados.map(p => (
                    <tr key={p.id}>
                      <td className={styles.id}>#{p.id}</td><td className={styles.nombre}>{p.nombre}</td><td>{p.categoria || '—'}</td><td>${p.precio.toLocaleString('es-CL')}</td>
                      <td><span className={`${styles.badge} ${p.stock === 0 ? styles.badgeInactive : p.stock <= 3 ? styles.badgeWarn : styles.badgeActive}`}>{p.stock} uds</span></td>
                      <td><span className={`${styles.badge} ${p.activo ? styles.badgeActive : styles.badgeInactive}`}>{p.activo ? 'Activo' : 'Inactivo'}</span></td>
                      <td><div className={styles.actions}><button className={styles.editBtn} onClick={() => handleEditProducto(p)}>Editar</button><button className={`${styles.toggleBtn} ${p.activo ? styles.deactivate : styles.activate}`} onClick={() => handleToggleProducto(p.id)}>{p.activo ? 'Desactivar' : 'Activar'}</button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {productos.length > ITEMS_POR_PAGINA && <div className={styles.pagination}><button className={styles.pageBtn} disabled={pageProductos === 1} onClick={() => setPageProductos(p => p - 1)}>Anterior</button><span className={styles.pageInfo}>Página {pageProductos} de {totalPagesProductos}</span><button className={styles.pageBtn} disabled={pageProductos === totalPagesProductos} onClick={() => setPageProductos(p => p + 1)}>Siguiente</button></div>}
            </div>
          )
        )}

        {seccion === 'pedidos' && (
          loadingPedidos ? <div className={styles.loading}>Cargando...</div> : (
            <div className={styles.pedidosContainer}>
              <div className={styles.pedidosList}>
                {pedidosPaginados.length === 0 ? <div className={styles.loading}>No hay pedidos aún</div> : pedidosPaginados.map(pedido => (
                  <div key={pedido.id} className={styles.pedidoCard}>
                    <div className={styles.pedidoCardHeader} onClick={() => setPedidoExpandido(pedidoExpandido === pedido.id ? null : pedido.id)}>
                      <div className={styles.pedidoCardLeft}><span className={styles.pedidoCardId}>Pedido #{pedido.id}</span><span className={styles.pedidoCardUsuario}>{pedido.usuarioNombre} · {pedido.usuarioEmail}</span><span className={styles.pedidoCardFecha}>{new Date(pedido.fechaPedido).toLocaleDateString('es-CL', { year: 'numeric', month: 'long', day: 'numeric' })}</span></div>
                      <div className={styles.pedidoCardRight}><span className={`${styles.badge} ${estadoColor[pedido.estado] || styles.badgeUser}`}>{estadoLabel[pedido.estado] || pedido.estado}</span><span className={styles.pedidoCardTotal}>${pedido.total.toLocaleString('es-CL')}</span><span className={styles.chevron}>{pedidoExpandido === pedido.id ? '▲' : '▼'}</span></div>
                    </div>
                    {pedidoExpandido === pedido.id && (
                      <div className={styles.pedidoCardBody}>
                        <div className={styles.pedidoItems}>{pedido.items.map(item => <div key={item.productoId} className={styles.pedidoItem}><span className={styles.itemNombre}>{item.productoNombre}</span><span className={styles.itemCant}>x{item.cantidad}</span><span className={styles.itemPrecio}>${item.precioUnitario.toLocaleString('es-CL')} c/u</span><span className={styles.itemSubtotal}>${item.subtotal.toLocaleString('es-CL')}</span></div>)}</div>
                        <div className={styles.estadoSelector}><span className={styles.estadoLabel}>Cambiar estado:</span><div className={styles.estadoBtns}>{ESTADOS.map(est => <button key={est} className={`${styles.estadoBtn} ${pedido.estado === est ? styles.estadoBtnActive : ''}`} onClick={() => handleEstadoPedido(pedido.id, est)} disabled={pedido.estado === est}>{estadoLabel[est]}</button>)}</div></div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {pedidos.length > ITEMS_POR_PAGINA && <div className={styles.paginationPedidos}><button className={styles.pageBtn} disabled={pagePedidos === 1} onClick={() => setPagePedidos(p => p - 1)}>Anterior</button><span className={styles.pageInfo}>Página {pagePedidos} de {totalPagesPedidos}</span><button className={styles.pageBtn} disabled={pagePedidos === totalPagesPedidos} onClick={() => setPagePedidos(p => p + 1)}>Siguiente</button></div>}
            </div>
          )
        )}
      </main>

      {editando && (
        <div className={styles.modalOverlay} onClick={() => setEditando(null)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <h2 className={styles.modalTitle}>Editar usuario</h2>
            <div className={styles.modalField}><label>Nombre</label><input value={editForm.nombre} onChange={e => setEditForm({ ...editForm, nombre: e.target.value })} className={styles.modalInput} /></div>
            <div className={styles.modalField}><label>Teléfono</label><input value={editForm.telefono} onChange={e => setEditForm({ ...editForm, telefono: e.target.value })} className={styles.modalInput} /></div>
            <div className={styles.modalActions}><button className={styles.cancelBtn} onClick={() => setEditando(null)}>Cancelar</button><button className={styles.saveBtn} onClick={handleEditSave}>Guardar</button></div>
          </div>
        </div>
      )}

      {modalProducto && (
        <div className={styles.modalOverlay} onClick={() => setModalProducto(null)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <h2 className={styles.modalTitle}>{modalProducto === 'nuevo' ? 'Nuevo producto' : 'Editar producto'}</h2>
            <div className={styles.modalGrid}>
              <div className={styles.modalField}><label>Nombre *</label><input value={productoForm.nombre} onChange={e => setProductoForm({ ...productoForm, nombre: e.target.value })} className={styles.modalInput} /></div>
              
              {/* ─── SELECT DE CATEGORÍAS (Para evitar errores) ─── */}
              <div className={styles.modalField}>
                <label>Categoría *</label>
                <select 
                  value={productoForm.categoria} 
                  onChange={e => setProductoForm({ ...productoForm, categoria: e.target.value })} 
                  className={styles.modalInput}
                  required
                >
                  <option value="" disabled>Selecciona una categoría</option>
                  {CATEGORIAS_TIENDA.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className={styles.modalField}><label>Precio (CLP) *</label><input type="number" value={productoForm.precio} onChange={e => setProductoForm({ ...productoForm, precio: Number(e.target.value) })} className={styles.modalInput} /></div>
              <div className={styles.modalField}><label>Stock *</label><input type="number" value={productoForm.stock} onChange={e => setProductoForm({ ...productoForm, stock: Number(e.target.value) })} className={styles.modalInput} /></div>
            </div>
            <div className={styles.modalField}><label>Descripción</label><textarea value={productoForm.descripcion} onChange={e => setProductoForm({ ...productoForm, descripcion: e.target.value })} className={styles.modalTextarea} rows={3} /></div>
            <div className={styles.modalField}><label>Imagen del producto</label><div className={styles.imageUploader} onClick={() => fileInputRef.current?.click()}>{previewImg ? <img src={previewImg} alt="Preview" className={styles.imagePreview} /> : <div className={styles.imagePlaceholder}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg><span>{uploadingImg ? 'Subiendo...' : 'Clic para subir imagen'}</span><span className={styles.imageHint}>JPG, PNG o WebP · Máx 5MB</span></div>}</div>{previewImg && <button className={styles.removeImgBtn} onClick={() => { setPreviewImg(null); setProductoForm(prev => ({ ...prev, imagen: null })) }}>Quitar imagen</button>}<input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} /></div>
            <div className={styles.modalActions}><button className={styles.cancelBtn} onClick={() => setModalProducto(null)}>Cancelar</button><button className={styles.saveBtn} onClick={handleProductoSave}>{modalProducto === 'nuevo' ? 'Crear producto' : 'Guardar cambios'}</button></div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard