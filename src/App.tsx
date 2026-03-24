import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './lib/authStore'
import ProtectedRoute from './components/ProtectedRoute'
import PageLoader from './components/PageLoader'

import Topbar from './components/Topbar'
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

import Nosotros from './pages/Nosotros'
import Blog from './pages/Blog'
import CentroAyuda from './pages/CentroAyuda'
import EstadoEnvio from './pages/EstadoEnvio'
import Garantias from './pages/Garantias'
import PrivacidadTerminos from './pages/PrivacidadTerminos'

import Privacidad from './pages/Privacidad'
import Terminos from './pages/Terminos'

function LandingPage() {
  return (
    <>
      <Topbar />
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

        //Terminos legales
        <Route path="/privacidad" element={<Privacidad />} />
        <Route path="/terminos" element={<Terminos />} />
        
        {/* Rutas de Empresa */}
        <Route path="/nosotros" element={<Nosotros />} />
        <Route path="/blog" element={<Blog />} />

        {/* Rutas de Soporte */}
        <Route path="/centro-ayuda" element={<CentroAyuda />} />
        <Route path="/estado-envio" element={<EstadoEnvio />} />
        <Route path="/garantias" element={<Garantias />} />
        
        {/* Rutas Legales */}
        <Route path="/legal" element={<PrivacidadTerminos />} />

        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/" replace /> : <Login />}
        />
        <Route
          path="/register"
          element={isAuthenticated ? <Navigate to="/" replace /> : <Register />}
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
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App