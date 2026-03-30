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
            <p>En SpicyTechzz, recopilamos datos personales como nombre, correo electrónico y dirección de domicilio únicamente con el fin de prestar nuestros servicios técnicos y gestionar la entrega de productos adquiridos a través de nuestra tienda.</p>
          </section>
          <section style={{ marginBottom: '2rem' }}>
            <h3 style={{ color: 'var(--white)', marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>2. Uso de los Datos</h3>
            <p>La información proporcionada será utilizada exclusivamente para:
              <ul style={{ paddingLeft: '20px', marginTop: '0.5rem' }}>
                <li>Coordinar servicios y visitas técnicas dentro de Santiago.</li>
                <li>Informar sobre el estado de servicios o pedidos.</li>
                <li>Brindar soporte postventa y atención al cliente.</li>
              </ul>
            </p>
          </section>
          <section>
            <h3 style={{ color: 'var(--white)', marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>3. Seguridad</h3>
            <p>Adoptamos medidas de seguridad técnicas y organizativas para proteger los datos personales, evitando su acceso, uso o divulgación no autorizada por parte de terceros.</p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}

export default Privacidad