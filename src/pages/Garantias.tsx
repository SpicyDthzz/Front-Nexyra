import Topbar from '../components/Topbar'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const Garantias = () => {
  return (
    <>
      <Topbar />
      <Navbar />
      <main style={{ padding: '120px 20px', maxWidth: '900px', margin: '0 auto', minHeight: '80vh' }}>
        <p className="section-tag">Soporte</p>
        <h1 className="section-title">Garantía Incluida</h1>
        <div style={{ marginTop: '2.5rem', color: 'var(--gray)' }}>
          <p style={{ marginBottom: '2rem' }}>
            En <strong>SpicyTechzz</strong>, la confianza es fundamental. Por eso, cada trabajo realizado se hace con cuidado y sin cobros adicionales posteriores.
          </p>
          <ul style={{ display: 'grid', gap: '1.5rem', listStyle: 'none' }}>
            <li style={{ padding: '1.5rem', background: 'var(--dark2)', borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--purple)' }}>
              <h4 style={{ color: 'var(--white)', marginBottom: '0.5rem' }}>Servicios Técnicos</h4>
              <p>Garantía de 30 días en software (formateo e instalaciones) y 90 días en intervenciones físicas menores.</p>
            </li>
            <li style={{ padding: '1.5rem', background: 'var(--dark2)', borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--purple)' }}>
              <h4 style={{ color: 'var(--white)', marginBottom: '0.5rem' }}>Hardware Ensamblado</h4>
              <p>Garantía de 1 año directo con nosotros por cualquier defecto de ensamble, más la garantía oficial de cada marca.</p>
            </li>
          </ul>
        </div>
      </main>
      <Footer />
    </>
  )
}

export default Garantias