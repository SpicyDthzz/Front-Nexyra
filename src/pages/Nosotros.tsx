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
            Fundado por <strong>Cristóbal Henríquez, unknown</strong>, nuestro proyecto nació con la visión de profesionalizar el soporte técnico de hardware en Chile. Nos especializamos en servicios integrales, desde el <strong>formateo de PC</strong> hasta el <strong>ensamblado de estaciones de trabajo</strong> de alto rendimiento.
          </p>
          <div style={{ background: 'var(--dark2)', padding: '2.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
            <h3 style={{ color: 'var(--white)', marginBottom: '1.2rem', fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>Misión y Visión</h3>
            <p style={{ marginBottom: '1rem' }}>
              <strong>Misión:</strong> Brindar un servicio técnico transparente, rápido y con garantía incluida para que cada usuario pueda disfrutar de su equipo al máximo rendimiento.
            </p>
            <p>
              <strong>Visión:</strong> Ser el soporte técnico líder en Santiago, reconocido por la prolijidad en el trabajo y la honestidad en los diagnósticos gratuitos.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

export default Nosotros