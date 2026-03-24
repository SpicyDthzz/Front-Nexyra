
import Topbar from '../components/Topbar'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const CentroAyuda = () => {
  const faqs = [
    {
      categoria: "Pedidos",
      pregunta: "¿Cómo se realizo una compra?",
      respuesta: "Selecciona tus productos en la Tienda, añádelos al carrito y sigue los pasos de pago. Recibirás un correo de confirmación de SpicyTechzz inmediatamente."
    },
    {
      categoria: "Servicios",
      pregunta: "¿El diagnóstico es realmente gratis?",
      respuesta: "Sí, el diagnóstico inicial para cualquier equipo no tiene costo. Te entregamos el presupuesto y tú decides si procedes con la reparación."
    },
    {
      categoria: "Envíos",
      pregunta: "¿A qué comunas de Santiago llegan?",
      respuesta: "Llegamos a todas las comunas de la Región Metropolitana. Para servicios a domicilio, coordinamos según disponibilidad horaria."
    }
  ]

  return (
    <>
      <Topbar />
      <Navbar />
      <main style={{ padding: '120px 20px', maxWidth: '1000px', margin: '0 auto', minHeight: '80vh' }}>
        <p className="section-tag">Soporte</p>
        <h1 className="section-title">Centro de Ayuda</h1>
        <p className="section-sub" style={{ margin: '1rem 0 3rem 0', maxWidth: '600px', textAlign: 'left' }}>
          Encuentra respuestas rápidas a las dudas más comunes sobre nuestros servicios técnicos y tienda.
        </p>

        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {faqs.map((faq, index) => (
            <div key={index} style={{ 
              background: 'var(--dark2)', 
              padding: '2rem', 
              borderRadius: 'var(--radius-lg)', 
              border: '1px solid var(--border)' 
            }}>
              <span style={{ color: 'var(--purple-light)', fontSize: '0.75rem', fontWeight: 'bold', textTransform: 'uppercase' }}>
                {faq.categoria}
              </span>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', margin: '0.5rem 0', color: 'var(--white)' }}>
                {faq.pregunta}
              </h3>
              <p style={{ color: 'var(--gray)', fontSize: '0.95rem' }}>{faq.respuesta}</p>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </>
  )
}

export default CentroAyuda