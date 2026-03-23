import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../lib/authStore'
import { getCarrito } from '../services/carritoService'
import { procesarPago, type PagoResponse } from '../services/pagoService'
import styles from '../styles/Pago.module.css'

function formatCardNumber(value: string) {
  return value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()
}

function formatExpiry(value: string) {
  const clean = value.replace(/\D/g, '').slice(0, 4)
  if (clean.length >= 3) return clean.slice(0, 2) + '/' + clean.slice(2)
  return clean
}

function Pago() {
  const navigate = useNavigate()
  const { token, isAuthenticated } = useAuthStore()

  const [total, setTotal] = useState<number>(0)
  const [totalItems, setTotalItems] = useState<number>(0)
  const [loading, setLoading] = useState(true)
  const [procesando, setProcesando] = useState(false)
  const [resultado, setResultado] = useState<PagoResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [form, setForm] = useState({
    numeroTarjeta: '',
    fechaVencimiento: '',
    cvv: '',
    titular: '',
  })

  useEffect(() => {
    if (!isAuthenticated) { navigate('/login'); return }
    if (!token) return
    getCarrito(token)
      .then(data => {
        if (data.items.length === 0) {
          navigate('/carrito')
          return
        }
        setTotal(data.total)
        setTotalItems(data.totalItems)
      })
      .finally(() => setLoading(false))
  }, [token])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    if (name === 'numeroTarjeta') {
      setForm(prev => ({ ...prev, numeroTarjeta: formatCardNumber(value) }))
    } else if (name === 'fechaVencimiento') {
      setForm(prev => ({ ...prev, fechaVencimiento: formatExpiry(value) }))
    } else if (name === 'cvv') {
      setForm(prev => ({ ...prev, cvv: value.replace(/\D/g, '').slice(0, 4) }))
    } else {
      setForm(prev => ({ ...prev, [name]: value }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) return
    setProcesando(true)
    setError(null)

    try {
      const res = await procesarPago(token, {
        numeroTarjeta: form.numeroTarjeta.replace(/\s/g, ''),
        fechaVencimiento: form.fechaVencimiento,
        cvv: form.cvv,
        titular: form.titular,
      })
      setResultado(res)
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message)
    } finally {
      setProcesando(false)
    }
  }

  const formatPrecio = (p: number) => `$${p.toLocaleString('es-CL')}`

  if (loading) return <div className={styles.loading}>Cargando...</div>

  return (
    <div className={styles.page}>
      {/* ─── Header ─── */}
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>
          Spicy<span className={styles.accent}>Techzz</span>
        </Link>
        <div className={styles.steps}>
          <span className={styles.stepDone}>1. Carrito</span>
          <span className={styles.stepSep}>→</span>
          <span className={styles.stepActive}>2. Pago</span>
          <span className={styles.stepSep}>→</span>
          <span className={styles.stepPending}>3. Confirmación</span>
        </div>
      </header>

      <div className={styles.container}>
        {/* ─── Resultado ─── */}
        {resultado ? (
          <div className={styles.resultCard}>
            {resultado.estado === 'APROBADO' ? (
              <>
                <div className={styles.resultIcon + ' ' + styles.iconSuccess}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                </div>
                <h2 className={styles.resultTitle}>¡Pago aprobado!</h2>
                <p className={styles.resultMsg}>{resultado.mensaje}</p>
                <div className={styles.resultDetails}>
                  <div className={styles.detailRow}>
                    <span>Pedido</span>
                    <span>#{resultado.pedidoId}</span>
                  </div>
                  <div className={styles.detailRow}>
                    <span>Monto</span>
                    <span>{formatPrecio(resultado.monto)}</span>
                  </div>
                  <div className={styles.detailRow}>
                    <span>Tarjeta</span>
                    <span>**** **** **** {resultado.ultimosDigitos}</span>
                  </div>
                  <div className={styles.detailRow}>
                    <span>Código autorización</span>
                    <span className={styles.authCode}>{resultado.codigoAutorizacion}</span>
                  </div>
                </div>
                <div className={styles.resultActions}>
                  <button className={styles.btnPrimary} onClick={() => navigate('/mis-pedidos')}>
                    Ver mis pedidos
                  </button>
                  <button className={styles.btnGhost} onClick={() => navigate('/tienda')}>
                    Seguir comprando
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className={styles.resultIcon + ' ' + styles.iconError}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </div>
                <h2 className={styles.resultTitle}>Pago rechazado</h2>
                <p className={styles.resultMsg}>{resultado.mensaje}</p>
                <div className={styles.resultActions}>
                  <button className={styles.btnPrimary} onClick={() => { setResultado(null); setForm({ numeroTarjeta: '', fechaVencimiento: '', cvv: '', titular: '' }) }}>
                    Intentar nuevamente
                  </button>
                  <button className={styles.btnGhost} onClick={() => navigate('/carrito')}>
                    Volver al carrito
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <>
            {/* ─── Formulario ─── */}
            <div className={styles.formCard}>
              <h2 className={styles.formTitle}>Datos de pago</h2>
              <p className={styles.formDesc}>Ingresa los datos de tu tarjeta de crédito o débito</p>

              {/* Tarjetas de prueba */}
              <div className={styles.testCards}>
                <span className={styles.testLabel}>Tarjetas de prueba:</span>
                <code onClick={() => setForm(f => ({ ...f, numeroTarjeta: '4111 1111 1111 1111' }))} className={styles.testCard + ' ' + styles.testApproved}>
                  4111 1111 1111 1111 ✓ Aprobada
                </code>
                <code onClick={() => setForm(f => ({ ...f, numeroTarjeta: '4000 0000 0000 0002' }))} className={styles.testCard + ' ' + styles.testRejected}>
                  4000 0000 0000 0002 ✗ Rechazada
                </code>
              </div>

              {error && <p className={styles.error}>{error}</p>}

              <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.field}>
                  <label>Número de tarjeta</label>
                  <input
                    name="numeroTarjeta"
                    value={form.numeroTarjeta}
                    onChange={handleChange}
                    placeholder="1234 5678 9012 3456"
                    className={styles.input}
                    required
                  />
                </div>

                <div className={styles.field}>
                  <label>Nombre del titular</label>
                  <input
                    name="titular"
                    value={form.titular}
                    onChange={handleChange}
                    placeholder="Como aparece en la tarjeta"
                    className={styles.input}
                    required
                  />
                </div>

                <div className={styles.row}>
                  <div className={styles.field}>
                    <label>Fecha de vencimiento</label>
                    <input
                      name="fechaVencimiento"
                      value={form.fechaVencimiento}
                      onChange={handleChange}
                      placeholder="MM/AA"
                      className={styles.input}
                      required
                    />
                  </div>
                  <div className={styles.field}>
                    <label>CVV</label>
                    <input
                      name="cvv"
                      value={form.cvv}
                      onChange={handleChange}
                      placeholder="123"
                      className={styles.input}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className={styles.btnPagar}
                  disabled={procesando}
                >
                  {procesando ? (
                    <span className={styles.procesandoText}>Procesando pago...</span>
                  ) : (
                    <>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
                        <line x1="1" y1="10" x2="23" y2="10"/>
                      </svg>
                      Pagar {formatPrecio(total)}
                    </>
                  )}
                </button>
              </form>

              <p className={styles.seguro}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                </svg>
                Pago seguro simulado · Entorno de pruebas
              </p>
            </div>

            {/* ─── Resumen ─── */}
            <div className={styles.resumen}>
              <h3 className={styles.resumenTitle}>Resumen del pedido</h3>
              <div className={styles.resumenRow}>
                <span>{totalItems} producto{totalItems !== 1 ? 's' : ''}</span>
                <span>{formatPrecio(total)}</span>
              </div>
              <div className={styles.resumenRow}>
                <span>Envío</span>
                <span className={styles.gratis}>Gratis</span>
              </div>
              <div className={styles.resumenDivider} />
              <div className={styles.resumenTotal}>
                <span>Total a pagar</span>
                <span>{formatPrecio(total)}</span>
              </div>
              <Link to="/carrito" className={styles.backLink}>← Volver al carrito</Link>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default Pago
