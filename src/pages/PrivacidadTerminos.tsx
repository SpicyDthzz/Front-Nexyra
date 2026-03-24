import Topbar from '../components/Topbar'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const PrivacidadTerminos = () => {
  return (
    <>
      <Topbar />
      <Navbar />
      <main style={{ padding: '120px 20px', maxWidth: '800px', margin: '0 auto', minHeight: '80vh', color: 'var(--gray)' }}>
        <section style={{ marginBottom: '4rem' }}>
          <h2 className="section-title" style={{ color: 'var(--white)' }}>Política de Privacidad</h2>
          <p style={{ marginTop: '1.5rem' }}>
            Tus datos de contacto (nombre, email y ubicación) solo se utilizan para coordinar servicios a domicilio en Santiago y procesar tus pedidos. Valoramos tu seguridad y nunca compartimos información con terceros.
          </p>
        </section>
        <hr style={{ borderColor: 'var(--border)', marginBottom: '4rem' }} />
        <section>
          <h2 className="section-title" style={{ color: 'var(--white)' }}>Términos y Condiciones</h2>
          <ul style={{ marginTop: '1.5rem', display: 'grid', gap: '1rem', paddingLeft: '20px' }}>
            <li>Los precios referenciales están expresados en CLP.</li>
            <li>El diagnóstico previo es siempre sin costo para asegurar transparencia total.</li>
            <li>El soporte post-entrega de 7 días está incluido en el Plan Premium de armado.</li>
          </ul>
        </section>
      </main>
      <Footer />
    </>
  )
}

export default PrivacidadTerminos