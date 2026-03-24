import Topbar from '../components/Topbar'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const Blog = () => {
  return (
    <>
      <Topbar />
      <Navbar />
      <main style={{ padding: '120px 20px', maxWidth: '1000px', margin: '0 auto', minHeight: '80vh' }}>
        <p className="section-tag">Blog</p>
        <h1 className="section-title">Últimas Noticias Tech</h1>
        <p className="section-sub" style={{ margin: '2rem 0', maxWidth: 'none' }}>
          Próximamente compartiremos guías de hardware, reviews de componentes y tips de optimización para Windows 10 y 11.
        </p>
        <div style={{ opacity: 0.6, marginTop: '4rem', textAlign: 'center' }}>
          <p>Estamos redactando el mejor contenido para tu equipo...</p>
        </div>
      </main>
      <Footer />
    </>
  )
}

export default Blog