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
            En <strong>SpicyTechzz</strong>, la confianza de nuestros clientes es fundamental. Por ello, cada servicio se realiza con altos estándares de calidad y total transparencia, sin cargos adicionales posteriores.
          </p>
          <ul style={{ display: 'grid', gap: '1.5rem', listStyle: 'none' }}>
            <li style={{ padding: '1.5rem', background: 'var(--dark2)', borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--purple)' }}>
              <h4 style={{ color: 'var(--white)', marginBottom: '0.5rem' }}>Servicios Técnicos</h4>
              <p>Los servicios de formateo e instalación cuentan con una garantía de 30 días sobre el trabajo realizado, mientras que las intervenciones físicas menores disponen de una garantía de 90 días. Estas garantías se otorgan sin perjuicio de los derechos del consumidor establecidos en la Ley N° 19.496 sobre Protección de los Derechos de los Consumidores. Modificar luego</p>
            </li>
            <li style={{ padding: '1.5rem', background: 'var(--dark2)', borderRadius: 'var(--radius-md)', borderLeft: '4px solid var(--purple)' }}>
              <h4 style={{ color: 'var(--white)', marginBottom: '0.5rem' }}>Hardware Ensamblado</h4>
              <p>Los equipos ensamblados cuentan con una garantía de 1 año sobre el servicio de armado, además de la garantía legal de 6 meses para productos, conforme a la Ley N° 19.496 sobre Protección de los Derechos de los Consumidores, junto con la garantía del fabricante correspondiente a cada componente. Modificar luego</p>
            </li>
          </ul>
        </div>
      </main>
      <Footer />
    </>
  )
}

export default Garantias