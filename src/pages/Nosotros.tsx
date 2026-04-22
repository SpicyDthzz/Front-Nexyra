
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const Nosotros = () => {
  return (
    <>
  
      <Navbar />
      <main style={{ padding: '120px 20px', maxWidth: '1000px', margin: '0 auto', minHeight: '80vh' }}>
        <p className="section-tag">Empresa</p>
        <h1 className="section-title">Sobre SpicyTechzz</h1>
        <div style={{ marginTop: '2.5rem', display: 'grid', gap: '2rem', color: 'var(--gray)' }}>
          <p>
            Fundado por <strong>SpicyDthzz y Orion</strong>, proximamente se completara este apartado.<strong> </strong> <strong></strong>
          </p>
          <div style={{ background: 'var(--dark2)', padding: '2.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
            <h3 style={{ color: 'var(--white)', marginBottom: '1.2rem', fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>Objetivo</h3>
            <p style={{ marginBottom: '1rem' }}>
              Nuestro objetivo es proveer soluciones de hardware en Santiago a través de un servicio técnico. Nos enfocamos en mejorar el rendimiento de cada equipo mediante ensamblados y mantenimientos preventivos, garantizando excelencia técnica y fiabilidad en cada proyecto que gestionamos.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

export default Nosotros