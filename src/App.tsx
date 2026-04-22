import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './lib/authStore'
import ProtectedRoute from './components/ProtectedRoute'
import PageLoader from './components/PageLoader'

import Navbar from './components/Navbar'
import Footer from './components/Footer'

import Hero from './pages/Hero'
import WhyUs from './pages/WhyUs'
import Services from './pages/Services'
import Pricing from './pages/Pricing'
import Contact from './components/Contact'

import Login from './pages/Login'
import Register from './pages/Register'
import AdminDashboard from './pages/AdminDashboard'
import Carrito from './pages/Carrito'
import MisPedidos from './pages/MisPedidos'
import Tienda from './pages/Tienda'
import Perfil from './pages/Perfil'
import Pago from './pages/Pago'
import RecuperarPassword from './pages/RecuperarPassword'

import Nosotros from './pages/Nosotros'
import CentroAyuda from './pages/CentroAyuda'
import EstadoEnvio from './pages/EstadoEnvio'
import Garantias from './pages/Garantias'
import PrivacidadTerminos from './pages/PrivacidadTerminos'
import AdminPedidos from './pages/AdminPedidos'

import Privacidad from './pages/Privacidad'
import Terminos from './pages/Terminos'
import MisEquipos from './pages/MisEquipos';
import EquiposMontados from './pages/EquiposMontados';

// --- Vista de la página de inicio ---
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

function App() {
  const { isAuthenticated } = useAuthStore()

  return (
    <BrowserRouter>
      <PageLoader />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/tienda" element={<Tienda />} />

        {/* Términos legales */}
        <Route path="/privacidad" element={<Privacidad />} />
        <Route path="/terminos" element={<Terminos />} />
        
        {/* Rutas de Empresa */}
        <Route path="/nosotros" element={<Nosotros />} />
        {/* Blog eliminado de las rutas */}

        <Route path="/mis-equipos" element={<MisEquipos />} />

        {/* Rutas de Soporte */}
        <Route path="/centro-ayuda" element={<CentroAyuda />} />
        <Route path="/estado-envio" element={<EstadoEnvio />} />
        <Route path="/garantias" element={<Garantias />} />

        <Route path="/equipos" element={<EquiposMontados />} />
        
        {/* Rutas Legales */}
        <Route path="/legal" element={<PrivacidadTerminos />} />

        <Route path="/admin/pedidos" element={<AdminPedidos />} />

        {/* Recuperar contraseña */}
        <Route path="/recuperar-password" element={<RecuperarPassword />} />

        {/* Rutas de Autenticación */}
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/" replace /> : <Login />}
        />
        <Route
          path="/register"
          element={isAuthenticated ? <Navigate to="/" replace /> : <Register />}
        />

        {/* Rutas Protegidas */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/carrito"
          element={
            <ProtectedRoute>
              <Carrito />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mis-pedidos"
          element={
            <ProtectedRoute>
              <MisPedidos />
            </ProtectedRoute>
          }
        />
        <Route
          path="/perfil"
          element={
            <ProtectedRoute>
              <Perfil />
            </ProtectedRoute>
          }
        />
        <Route
          path="/pago"
          element={
            <ProtectedRoute>
              <Pago />
            </ProtectedRoute>
          }
        />

        {/* Redirección por defecto */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App