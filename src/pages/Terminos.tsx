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
            <p>El diagnóstico inicial es gratuito. Una vez aceptado el presupuesto, el cliente se compromete al pago total del servicio al momento de la entrega del equipo.</p>
          </section>
          <section style={{ marginBottom: '2rem' }}>
            <h3 style={{ color: 'var(--white)', marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>2. Garantía de Software</h3>
            <p>La garantía en instalaciones de sistema operativo y software es de 30 días, siempre y cuando no haya manipulación indebida del registro o infecciones por malware posteriores al servicio.</p>
          </section>
          <section>
            <h3 style={{ color: 'var(--white)', marginBottom: '1rem', fontFamily: 'var(--font-display)' }}>3. Envíos y Retiros</h3>
            <p>Los tiempos de envío indicados en el portal son estimativos. SpicyTechzz no se hace responsable por retrasos derivados de información de domicilio incorrecta proporcionada por el usuario.</p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}

export default Terminos