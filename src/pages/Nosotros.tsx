import Topbar from '../components/Topbar'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const Nosotros = () => {
  return (
    <>
      <Topbar />
      <Navbar />
      <main style={{ padding: '120px 20px', maxWidth: '1000px', margin: '0 auto', minHeight: '80vh' }}>
        <p className="section-tag">Empresa</p>
        <h1 className="section-title">Sobre SpicyTechzz</h1>
        <div style={{ marginTop: '2.5rem', display: 'grid', gap: '2rem', color: 'var(--gray)' }}>
          <p>
            Fundado por <strong>SpicyDthzz</strong>, proximamente se completara este apartado.<strong> </strong> <strong></strong>
          </p>
          <div style={{ background: 'var(--dark2)', padding: '2.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
            <h3 style={{ color: 'var(--white)', marginBottom: '1.2rem', fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>Misión y Visión</h3>
            <p style={{ marginBottom: '1rem' }}>
              <strong>Misión:</strong> Proximamente.
            </p>
            <p>
              <strong>Visión:</strong> Proximamente.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

export default Nosotros