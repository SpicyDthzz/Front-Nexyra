import Topbar from '../components/Topbar'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const Terminos = () => {
  return (
    <>
      <Topbar />
      <Navbar />
      <main style={{ padding: '120px 20px', maxWidth: '800px', margin: '0 auto', minHeight: '80vh' }}>
        <p className="section-tag">Legal</p>
        <h1 className="section-title">Términos y Condiciones</h1>
        <div style={{ marginTop: '2.5rem', color: 'var(--gray)', lineHeight: '1.8' }}>
          <section style={{ marginBottom: '2rem' }}>
            <h3 style={{ color: 'var(--white)', marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>1. Servicios y Diagnósticos</h3>
            <p>El diagnóstico inicial es gratuito. Una vez aprobado el presupuesto, el cliente se compromete al pago total del servicio al momento de la entrega del equipo.</p>
          </section>
          <section style={{ marginBottom: '2rem' }}>
            <h3 style={{ color: 'var(--white)', marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>2. Garantía de Software</h3>
            <p>Las instalaciones de sistema operativo y software cuentan con una garantía de 30 días sobre el servicio prestado. En caso de productos o componentes incluidos, estos se rigen por la garantía legal de 6 meses conforme a la normativa vigente en Chile.</p>
          </section>
          <section>
            <h3 style={{ color: 'var(--white)', marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>3. Envíos y Retiros</h3>
            <p>Los plazos de envío indicados son estimativos. SpicyTechzz no se responsabiliza por retrasos derivados de información de domicilio incorrecta o incompleta proporcionada por el cliente.</p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}

export default Terminos