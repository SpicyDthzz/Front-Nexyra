import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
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
  const [comercio] = useState("SpicyTechzz")
  const [loading, setLoading] = useState(true)
  const [simulandoRedireccion, setSimulandoRedireccion] = useState(true) // Estado para la pantalla de "Conectando"
  const [procesando, setProcesando] = useState(false)
  const [resultado, setResultado] = useState<PagoResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [tipoPago, setTipoPago] = useState<'credito' | 'debito'>('credito')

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
        
        // Simulamos la redirección a WebPay por 2.5 segundos
        setTimeout(() => {
          setSimulandoRedireccion(false)
        }, 2500)
      })
      .finally(() => setLoading(false))
  }, [token, isAuthenticated, navigate])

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

  if (loading) return null

  // ─── PANTALLA DE CARGA: SIMULACIÓN DE REDIRECCIÓN ───
  if (simulandoRedireccion) {
    return (
      <div className={styles.redirectScreen}>
        <div className={styles.redirectSpinner}></div>
        <h2 className={styles.redirectTitle}>Conectando con WebPay Plus...</h2>
        <p className={styles.redirectText}>Por favor, no cierres ni actualices esta ventana.</p>
        <div className={styles.redirectLogos}>
          <span>SpicyTechzz</span>
          <span className={styles.redirectArrow}>→</span>
          <span className={styles.tbkLogoText}>WebPay Plus</span>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.webpayPage}>
      {/* ─── HEADER WEBPAY SIMULADO ─── */}
      <header className={styles.webpayHeader}>
        <div className={styles.headerContent}>
          <div className={styles.tbkLogoWrapper}>
             <span className={styles.tbkLogoText}>webpay</span>
             <span className={styles.tbkPlus}>plus</span>
          </div>
          <button className={styles.btnAnular} onClick={() => navigate('/carrito')}>
            Anular compra
          </button>
        </div>
      </header>

      <div className={styles.webpayContainer}>
        
        {/* ─── RESULTADO DEL PAGO (Vuelve al estilo SpicyTechzz) ─── */}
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
            {/* ─── RESUMEN DE COMPRA WEBPAY ─── */}
            <div className={styles.compraInfo}>
              <div className={styles.infoBox}>
                <span className={styles.infoLabel}>Comercio:</span>
                <span className={styles.infoValue}>{comercio}</span>
              </div>
              <div className={styles.infoBox}>
                <span className={styles.infoLabel}>Monto a pagar:</span>
                <span className={styles.infoMonto}>{formatPrecio(total)}</span>
              </div>
            </div>

            {/* ─── FORMULARIO WEBPAY ─── */}
            <div className={styles.tbkFormCard}>
              <h2 className={styles.tbkFormTitle}>Selecciona tu medio de pago</h2>
              
              <div className={styles.medioPagoSelector}>
                <div 
                  className={`${styles.medioOption} ${tipoPago === 'credito' ? styles.medioActive : ''}`}
                  onClick={() => setTipoPago('credito')}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                    <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
                    <line x1="1" y1="10" x2="23" y2="10"/>
                  </svg>
                  Crédito
                </div>
                <div 
                  className={`${styles.medioOption} ${tipoPago === 'debito' ? styles.medioActive : ''}`}
                  onClick={() => setTipoPago('debito')}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="5" width="20" height="14" rx="2"/>
                    <line x1="2" y1="10" x2="22" y2="10"/>
                  </svg>
                  Redcompra / Débito
                </div>
              </div>

              {/* Tarjetas de prueba (Solo visibles para ti como admin/dev) */}
              <div className={styles.testCards}>
                <span className={styles.testLabel}>Entorno de simulación - Tarjetas:</span>
                <code onClick={() => setForm(f => ({ ...f, numeroTarjeta: '4111 1111 1111 1111' }))} className={styles.testCard + ' ' + styles.testApproved}>
                  4111 1111 1111 1111 ✓
                </code>
                <code onClick={() => setForm(f => ({ ...f, numeroTarjeta: '4000 0000 0000 0002' }))} className={styles.testCard + ' ' + styles.testRejected}>
                  4000 0000 0000 0002 ✗
                </code>
              </div>

              {error && <p className={styles.error}>{error}</p>}

              <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.field}>
                  <label>Número de Tarjeta</label>
                  <input
                    name="numeroTarjeta"
                    value={form.numeroTarjeta}
                    onChange={handleChange}
                    placeholder="0000 0000 0000 0000"
                    className={styles.tbkInput}
                    required
                  />
                </div>

                <div className={styles.field}>
                  <label>Nombre del Titular</label>
                  <input
                    name="titular"
                    value={form.titular}
                    onChange={handleChange}
                    placeholder="JUAN PEREZ"
                    className={styles.tbkInput}
                    style={{ textTransform: 'uppercase' }}
                    required
                  />
                </div>

                <div className={styles.row}>
                  <div className={styles.field}>
                    <label>Vencimiento (MM/AA)</label>
                    <input
                      name="fechaVencimiento"
                      value={form.fechaVencimiento}
                      onChange={handleChange}
                      placeholder="MM/AA"
                      className={styles.tbkInput}
                      required
                    />
                  </div>
                  <div className={styles.field}>
                    <label>CVV</label>
                    <input
                      name="cvv"
                      type="password"
                      value={form.cvv}
                      onChange={handleChange}
                      placeholder="123"
                      className={styles.tbkInput}
                      maxLength={4}
                      required
                    />
                  </div>
                </div>

                <button type="submit" className={styles.tbkBtnPagar} disabled={procesando}>
                  {procesando ? (
                    <span className={styles.procesandoText}>
                      <span className={styles.spinnerSmall}></span> Procesando...
                    </span>
                  ) : (
                    `Pagar ${formatPrecio(total)}`
                  )}
                </button>
              </form>
              
              <div className={styles.tbkFooterLogos}>
                <span>Transacción segura de</span>
                <span className={styles.tbkLogoTextSmall}>Transbank</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default Pago