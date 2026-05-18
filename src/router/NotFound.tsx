import { useNavigate } from 'react-router-dom'

function NotFound() {
  const navigate = useNavigate()
  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '1rem', color: '#fff', textAlign: 'center', padding: '2rem' }}>
      <h1 style={{ fontSize: '6rem', fontWeight: 900, color: '#e63946', lineHeight: 1 }}>404</h1>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Página no encontrada</h2>
      <p style={{ color: '#888', maxWidth: '400px' }}>La página que buscas no existe o fue movida.</p>
      <button
        onClick={() => navigate('/')}
        style={{ padding: '0.75rem 1.5rem', background: '#e63946', color: '#fff', border: 'none', borderRadius: '0.5rem', fontWeight: 600, cursor: 'pointer', marginTop: '0.5rem' }}
      >
        Volver al Inicio
      </button>
    </div>
  )
}

export default NotFound
