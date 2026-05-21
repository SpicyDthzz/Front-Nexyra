import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/shared/store/authStore'
import ProtectedRoute from './ProtectedRoute'
import NotFound from './NotFound'

// Shared layout
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

// Landing
import Hero from '../pages/Hero'
import WhyUs from '../pages/WhyUs'
import Services from '../pages/Services'
import Pricing from '../pages/Pricing'
import Contact from '../components/Contact'
import Nosotros from '../pages/Nosotros'
import CentroAyuda from '../pages/CentroAyuda'
import Garantias from '../pages/Garantias'
import PrivacidadTerminos from '../pages/PrivacidadTerminos'
import Privacidad from '../pages/Privacidad'
import Terminos from '../pages/Terminos'

// Auth
import Login from '../pages/Login'
import Register from '../pages/Register'
import RecuperarPassword from '../pages/RecuperarPassword'

// Products
import Tienda from '../pages/Tienda'
import EquiposMontados from '../pages/EquiposMontados'
import ProductoDetalle from '../pages/ProductoDetalle'

// Cart & Payment
import Carrito from '../pages/Carrito'
import Pago from '../pages/Pago'

// Orders
import MisPedidos from '../pages/MisPedidos'
import EstadoEnvio from '../pages/EstadoEnvio'
import CheckoutAuth from '@/features/orders/pages/CheckoutAuth'
import GuestCheckout from '@/features/orders/pages/GuestCheckout'
import GuestOrderStatus from '@/features/orders/pages/GuestOrderStatus'

// Profile
import Perfil from '../pages/Perfil'

// Equipment & Taller
import MisEquipos from '../pages/MisEquipos'
import BuscarEquipo from '@/features/equipment/pages/BuscarEquipo'

// PC Custom
import SolicitarPcAMedida from '@/features/pc_custom/pages/SolicitarPcAMedida'

// Contacto
import Contacto from '../pages/Contacto'
import SeguimientoContacto from '../pages/SeguimientoContacto'

// Admin
import AdminDashboard from '../pages/AdminDashboard'
import AdminPedidos from '../pages/AdminPedidos'

function LandingPage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <WhyUs />
        <Services />
        <Pricing />
        <Contact />
      </main>
      <Footer />
    </>
  )
}

const pageFadeStyle = { animation: 'pageFadeIn 0.35s ease' } as const

function AnimatedRoutes() {
  const location = useLocation()
  const { isAuthenticated } = useAuthStore()

  return (
    <div key={location.key} style={pageFadeStyle}>
      <Routes>
        {/* Landing */}
        <Route path="/" element={<LandingPage />} />

        {/* Tienda */}
        <Route path="/tienda" element={<Tienda />} />
        <Route path="/producto/:id" element={<ProductoDetalle />} />
        <Route path="/equipos" element={<EquiposMontados />} />

        {/* Carrito y Checkout */}
        <Route path="/carrito" element={<Carrito />} />
        <Route path="/checkout" element={<CheckoutAuth />} />
        <Route path="/checkout-invitado" element={<GuestCheckout />} />
        <Route path="/pago" element={<Pago />} />

        {/* Pedidos */}
        <Route path="/mis-pedidos" element={<MisPedidos />} />
        <Route path="/estado-envio" element={<EstadoEnvio />} />
        <Route path="/estado-pedido-invitado" element={<GuestOrderStatus />} />

        {/* Taller */}
        <Route path="/buscar-equipo" element={<BuscarEquipo />} />
        <Route path="/solicitar-pc" element={<SolicitarPcAMedida />} />

        {/* Contacto */}
        <Route path="/contacto" element={<Contacto />} />
        <Route path="/seguimiento" element={<SeguimientoContacto />} />

        {/* Empresa / Soporte */}
        <Route path="/nosotros" element={<Nosotros />} />
        <Route path="/centro-ayuda" element={<CentroAyuda />} />
        <Route path="/garantias" element={<Garantias />} />
        <Route path="/legal" element={<PrivacidadTerminos />} />
        <Route path="/privacidad" element={<Privacidad />} />
        <Route path="/terminos" element={<Terminos />} />

        {/* Auth */}
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/" replace /> : <Login />}
        />
        <Route
          path="/register"
          element={isAuthenticated ? <Navigate to="/" replace /> : <Register />}
        />
        <Route path="/recuperar-password" element={<RecuperarPassword />} />

        {/* Rutas protegidas */}
        <Route
          path="/perfil"
          element={
            <ProtectedRoute>
              <Perfil />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mis-equipos"
          element={
            <ProtectedRoute>
              <MisEquipos />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/pedidos"
          element={
            <ProtectedRoute requireAdmin>
              <AdminPedidos />
            </ProtectedRoute>
          }
        />

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  )
}

function AppRouter() {
  return (
    <BrowserRouter>
      <AnimatedRoutes />
    </BrowserRouter>
  )
}

export default AppRouter
