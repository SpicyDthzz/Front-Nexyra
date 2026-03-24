import React, { useState } from 'react'
import Topbar from '../components/Topbar'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const EstadoEnvio = () => {
  const [orderId, setOrderId] = useState('')

  return (
    <>
      <Topbar />
      <Navbar />
      <main style={{ padding: '120px 20px', maxWidth: '800px', margin: '0 auto', minHeight: '80vh', textAlign: 'center' }}>
        <p className="section-tag">Seguimiento</p>
        <h1 className="section-title">Estado de tu Envío</h1>
        <p className="section-sub" style={{ marginBottom: '3rem' }}>
          Ingrese el número de seguimiento que enviamos a tu correo para conocer la ubicación de tu equipo o producto.
        </p>

        <div style={{ 
          background: 'var(--dark2)', 
          padding: '3rem 2rem', 
          borderRadius: 'var(--radius-xl)', 
          border: '1px solid var(--purple-border)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.5rem'
        }}>
          <input 
            type="text" 
            placeholder="Ej: ST-123456"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            style={{
              width: '100%',
              maxWidth: '400px',
              padding: '1rem 1.5rem',
              background: 'var(--dark3)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--white)',
              fontSize: '1rem',
              outline: 'none',
              textAlign: 'center'
            }}
          />
          <button style={{
            background: 'var(--purple)',
            color: 'var(--white)',
            padding: '1rem 2.5rem',
            borderRadius: 'var(--radius-md)',
            border: 'none',
            fontWeight: '600',
            fontSize: '1rem',
            transition: '0.3s'
          }}>
            Rastrear Pedido
          </button>
          
          {orderId && (
            <p style={{ color: 'var(--purple-light)', fontSize: '0.85rem', marginTop: '1rem' }}>
              Buscando información para el pedido {orderId}...
            </p>
          )}
        </div>

        <div style={{ marginTop: '4rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem' }}>
          <div>
            <h4 style={{ color: 'var(--white)', fontFamily: 'var(--font-display)' }}>Paso 1</h4>
            <p style={{ color: 'var(--gray)', fontSize: '0.8rem' }}>Procesando en taller</p>
          </div>
          <div>
            <h4 style={{ color: 'var(--white)', fontFamily: 'var(--font-display)' }}>Paso 2</h4>
            <p style={{ color: 'var(--gray)', fontSize: '0.8rem' }}>En ruta de entrega</p>
          </div>
          <div>
            <h4 style={{ color: 'var(--white)', fontFamily: 'var(--font-display)' }}>Paso 3</h4>
            <p style={{ color: 'var(--gray)', fontSize: '0.8rem' }}>Entregado con éxito</p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

export default EstadoEnvio