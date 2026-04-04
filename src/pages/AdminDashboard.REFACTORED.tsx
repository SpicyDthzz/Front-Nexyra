import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../lib/authStore'
import {
  getUsuarios, getProductosAdmin, getTodosPedidos,
  type UsuarioAdmin, type ProductoAdmin, type PedidoAdmin,
} from '../services/adminService'

import AdminResumen from './AdminResumen'
import AdminUsuarios from './AdminUsuarios'
import AdminProductos from './AdminProductos'
import AdminPedidosPanel from './AdminPedidosPanel'
import AdminTaller from './AdminTaller'

import styles from '../styles/AdminDashboard.module.css'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { token, usuario, logout } = useAuthStore()
  const [seccion, setSeccion] = useState<'resumen' | 'usuarios' | 'productos' | 'pedidos' | 'taller'>('resumen')

  // Estados
  const [usuarios, setUsuarios] = useState<UsuarioAdmin[]>([])
  const [loadingUsuarios, setLoadingUsuarios] = useState(true)

  const [productos, setProductos] = useState<ProductoAdmin[]>([])
  const [loadingProductos, setLoadingProductos] = useState(true)

  const [pedidos, setPedidos] = useState<PedidoAdmin[]>([])
  const [loadingPedidos, setLoadingPedidos] = useState(true)

  // Cargar datos al montar
  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const [usuariosData, productosData, pedidosData] = await Promise.all([
          getUsuarios(),
          getProductosAdmin(),
          getTodosPedidos()
        ])
        setUsuarios(usuariosData)
        setProductos(productosData)
        setPedidos(pedidosData)
      } catch (error) {
        console.error('Error cargando datos del dashboard:', error)
      } finally {
        setLoadingUsuarios(false)
        setLoadingProductos(false)
        setLoadingPedidos(false)
      }
    }

    cargarDatos()
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className={styles.adminContainer}>
      {/* Header */}
      <header className={styles.adminHeader}>
        <div className={styles.headerLeft}>
          <h1>🛠️ Panel de Administración</h1>
          <p className={styles.subtitulo}>SpicyTechzz - Gestión General</p>
        </div>
        <div className={styles.headerRight}>
          <span className={styles.usuarioInfo}>👤 {usuario?.nombre || 'Admin'}</span>
          <button className={styles.btnLogout} onClick={handleLogout}>Salir</button>
        </div>
      </header>

      {/* Navegación */}
      <nav className={styles.adminNav}>
        <button
          className={`${styles.navBtn} ${seccion === 'resumen' ? styles.active : ''}`}
          onClick={() => setSeccion('resumen')}
        >
          📊 Resumen
        </button>
        <button
          className={`${styles.navBtn} ${seccion === 'usuarios' ? styles.active : ''}`}
          onClick={() => setSeccion('usuarios')}
        >
          👥 Usuarios
        </button>
        <button
          className={`${styles.navBtn} ${seccion === 'productos' ? styles.active : ''}`}
          onClick={() => setSeccion('productos')}
        >
          📦 Productos
        </button>
        <button
          className={`${styles.navBtn} ${seccion === 'pedidos' ? styles.active : ''}`}
          onClick={() => setSeccion('pedidos')}
        >
          📋 Pedidos
        </button>
        <button
          className={`${styles.navBtn} ${seccion === 'taller' ? styles.active : ''}`}
          onClick={() => setSeccion('taller')}
        >
          🔧 Taller
        </button>
      </nav>

      {/* Contenido */}
      <main className={styles.adminContent}>
        {seccion === 'resumen' && (
          <AdminResumen pedidos={pedidos} usuarios={usuarios.length} productos={productos.length} />
        )}
        {seccion === 'usuarios' && (
          <AdminUsuarios usuarios={usuarios} setUsuarios={setUsuarios} loading={loadingUsuarios} />
        )}
        {seccion === 'productos' && (
          <AdminProductos productos={productos} setProductos={setProductos} loading={loadingProductos} />
        )}
        {seccion === 'pedidos' && (
          <AdminPedidosPanel pedidos={pedidos} setPedidos={setPedidos} loading={loadingPedidos} />
        )}
        {seccion === 'taller' && (
          <AdminTaller usuarios={usuarios} />
        )}
      </main>

      {/* Footer */}
      <footer className={styles.adminFooter}>
        <p>© 2025 SpicyTechzz. Todos los derechos reservados.</p>
      </footer>
    </div>
  )
}
