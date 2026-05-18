import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/shared/store/authStore'

function CheckoutAuth() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()

  if (isAuthenticated) {
    navigate('/pago', { replace: true })
    return null
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0a', padding: '2rem' }}>
      <div style={{ background: '#111', border: '1px solid #222', borderRadius: '1rem', padding: '2.5rem', maxWidth: '500px', width: '100%', textAlign: 'center' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#fff', marginBottom: '0.5rem' }}>¿Cómo quieres continuar?</h1>
        <p style={{ color: '#888', marginBottom: '2rem' }}>Elige una opción para finalizar tu compra</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <button
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.25rem', padding: '1.25rem 1.5rem', background: '#0a0a0a', border: '1px solid #333', borderRadius: '0.75rem', cursor: 'pointer', textAlign: 'left', color: '#fff' }}
            onClick={() => navigate('/login?redirect=/pago')}
          >
            <strong>🔐 Iniciar Sesión</strong>
            <span style={{ fontSize: '0.85rem', color: '#888' }}>Accede a tu cuenta y disfruta de beneficios exclusivos</span>
          </button>

          <button
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.25rem', padding: '1.25rem 1.5rem', background: '#0a0a0a', border: '1px solid #333', borderRadius: '0.75rem', cursor: 'pointer', textAlign: 'left', color: '#fff' }}
            onClick={() => navigate('/register?redirect=/pago')}
          >
            <strong>✨ Crear Cuenta</strong>
            <span style={{ fontSize: '0.85rem', color: '#888' }}>Regístrate rápido y sigue tu pedido fácilmente</span>
          </button>

          <button
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.25rem', padding: '1.25rem 1.5rem', background: '#0a0a0a', border: '1px dashed #444', borderRadius: '0.75rem', cursor: 'pointer', textAlign: 'left', color: '#fff' }}
            onClick={() => navigate('/checkout-invitado')}
          >
            <strong>👤 Continuar como Invitado</strong>
            <span style={{ fontSize: '0.85rem', color: '#888' }}>Compra sin registrarte. Guarda tu número de pedido para hacer seguimiento.</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default CheckoutAuth
