import Topbar from '../components/Topbar'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const Privacidad = () => {
  return (
    <>
      <Topbar />
      <Navbar />
      <main style={{ padding: '120px 20px', maxWidth: '800px', margin: '0 auto', minHeight: '80vh' }}>
        <p className="section-tag">Legal</p>
        <h1 className="section-title">Política de Privacidad</h1>
        <div style={{ marginTop: '2.5rem', color: 'var(--gray)', lineHeight: '1.8' }}>
          <section style={{ marginBottom: '2rem' }}>
            <h3 style={{ color: 'var(--white)', marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>1. Recolección de Información</h3>
            <p>En SpicyTechzz, recolectamos datos personales como nombre, correo electrónico y dirección de domicilio únicamente para la prestación de servicios técnicos y entrega de productos adquiridos por nuestra tienda.</p>
          </section>
          <section style={{ marginBottom: '2rem' }}>
            <h3 style={{ color: 'var(--white)', marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>2. Uso de los Datos</h3>
            <p>Tu información se utiliza exclusivamente para:
              <ul style={{ paddingLeft: '20px', marginTop: '0.5rem' }}>
                <li>Coordinar visitas técnicas en Santiago.</li>
                <li>Enviar actualizaciones sobre el estado de tu pedido.</li>
                <li>Garantizar el soporte post-venta.</li>
              </ul>
            </p>
          </section>
          <section>
            <h3 style={{ color: 'var(--white)', marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>3. Seguridad</h3>
            <p>Implementamos medidas de seguridad digitales para asegurar que tus datos no sean filtrados ni utilizados por terceros sin tu consentimiento expreso.</p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}

export default Privacidad