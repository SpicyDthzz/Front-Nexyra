import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '@/shared/store/authStore'
import { getCarrito, confirmarPedido } from '../services/carritoService'
import { procesarPago, type PagoResponse } from '../services/pagoService'
import { getDirecciones, type Direccion } from '../services/direccionService'
import Navbar from '../components/Navbar'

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
  const { isAuthenticated } = useAuthStore()
  
  const [itemsCarrito, setItemsCarrito] = useState<any[]>([])
  const [total, setTotal] = useState<number>(0)
  const [totalOriginal, setTotalOriginal] = useState<number>(0)
  const [cuponAplicado, setCuponAplicado] = useState<{ codigo: string; descuentoPorcentaje: number } | null>(null)
  const [loading, setLoading] = useState(true)
  const [procesando, setProcesando] = useState(false)
  const [resultado, setResultado] = useState<PagoResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [tipoPago, setTipoPago] = useState<'credito' | 'debito'>('credito')
  const [direcciones, setDirecciones] = useState<Direccion[]>([])
  const [direccionSeleccionada, setDireccionSeleccionada] = useState<Direccion | null>(null)
  const [usarDireccionGuardada, setUsarDireccionGuardada] = useState(true)

  // Control de Pasos (0 = elección login/invitado, solo para no autenticados)
  const [paso, setPaso] = useState<0 | 1 | 2>(isAuthenticated ? 1 : 0)
  
  // Estado unificado para los datos del formulario (Sirve para invitados y registrados)
  const [guestData, setGuestData] = useState({
    nombre: '', apellido: '', rut: '', correo: '',
    telefono: '', direccion: '', numeroCalle: '',
    deptoOficina: '', infoAdicional: ''
  })

  const [form, setForm] = useState({
    numeroTarjeta: '',
    fechaVencimiento: '',
    cvv: '',
    titular: '',
  })

  useEffect(() => {
    const raw = sessionStorage.getItem('cupon_aplicado')
    if (raw) {
      try { setCuponAplicado(JSON.parse(raw)) } catch { /* ignore */ }
    }

    getCarrito()
      .then(data => {
        if (data.items.length === 0) {
          navigate('/carrito')
          return
        }
        setTotalOriginal(data.total)
        const cupon = raw ? JSON.parse(raw) : null
        const totalConDesc = cupon
          ? Math.round(data.total * (1 - cupon.descuentoPorcentaje / 100))
          : data.total
        setTotal(totalConDesc)
        setItemsCarrito(data.items)
      })
      .finally(() => setLoading(false))

    if (isAuthenticated) {
      getDirecciones().then(dirs => {
        setDirecciones(dirs)
        const principal = dirs.find(d => d.esPrincipal) ?? dirs[0] ?? null
        if (principal) {
          setDireccionSeleccionada(principal)
          setGuestData(prev => ({ ...prev, direccion: `${principal.calle}, ${principal.ciudad}` }))
        }
      })
    }
  }, [navigate, isAuthenticated])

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

  const handleGuestChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setGuestData({ ...guestData, [e.target.name]: e.target.value })
  }

  const irAPagar = (e: React.FormEvent) => {
    e.preventDefault()
    setPaso(2)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setProcesando(true)
    setError(null)

    try {
      const res = await procesarPago({
        numeroTarjeta: form.numeroTarjeta.replace(/\s/g, ''),
        fechaVencimiento: form.fechaVencimiento,
        cvv: form.cvv,
        titular: form.titular,
      })

      if (res.estado === 'APROBADO') {
        try {
          const codigoCupon = cuponAplicado?.codigo
          const pedidoReal = await confirmarPedido(
            guestData,
            isAuthenticated ? [] : itemsCarrito,
            codigoCupon,
          );
          res.pedidoId = pedidoReal.numeroPedido ?? pedidoReal.id;
          sessionStorage.removeItem('cupon_aplicado')
        } catch (backendError: unknown) {
          throw new Error("Error al registrar pedido en el servidor: " + (backendError as Error).message);
        }
      }

      setResultado(res)
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message)
    } finally {
      setProcesando(false)
    }
  }

  const formatPrecio = (p: number) => `$${p.toLocaleString('es-CL')}`
  const totalItems = itemsCarrito.reduce((acc, item) => acc + item.cantidad, 0)

  if (loading) return null

  // ─── ESTILOS REUTILIZABLES (Ajustados al gris neutro de tu página) ───
  const inputStyle = {
    width: '100%',
    padding: '0.8rem 1rem',
    backgroundColor: '#09090b', // Fondo ultra oscuro
    border: '1px solid #27272a', // Borde gris neutro
    color: '#f8fafc',
    borderRadius: '6px',
    fontSize: '0.95rem',
    marginTop: '0.4rem',
    outline: 'none',
    boxSizing: 'border-box' as const
  };

  const labelStyle = {
    display: 'block',
    fontSize: '0.9rem',
    color: '#a1a1aa', // Texto secundario gris claro
    fontWeight: 500
  };

  // Constante para la nueva fuente
  const fontRajdhani = "'Rajdhani', sans-serif";

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#09090b', color: '#f8fafc', paddingBottom: '4rem', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <Navbar />

      <div style={{ maxWidth: '1100px', margin: '0 auto', paddingTop: '100px', paddingInline: '1.5rem' }}>
        
        {/* ─── TICKET DE RESULTADO (Pantalla de Éxito) ─── */}
        {resultado ? (
          <div style={{ maxWidth: '800px', margin: '0 auto', backgroundColor: '#18181b', padding: '3rem', borderRadius: '12px', border: '1px solid #27272a', textAlign: 'center' }}>
            {resultado.estado === 'APROBADO' ? (
              <>
                <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'rgba(74, 222, 128, 0.15)', color: '#4ade80', marginBottom: '1.5rem' }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" style={{ width: '32px', height: '32px' }}>
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                </div>
                <h2 style={{ fontSize: '2rem', marginBottom: '1rem', color: '#f8fafc' }}>¡Pago aprobado!</h2>
                <p style={{ color: '#a1a1aa', marginBottom: '2rem', fontSize: '1.1rem' }}>Tu orden <strong style={{color: '#fff'}}>#{resultado.pedidoId}</strong> ha sido confirmada y estamos preparándola.</p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                  {isAuthenticated && (
                    <Link to="/mis-pedidos" style={{ padding: '0.8rem 1.5rem', backgroundColor: '#27272a', color: 'white', borderRadius: '8px', textDecoration: 'none', fontWeight: 500 }}>
                      Ver mis pedidos
                    </Link>
                  )}
                  <Link to="/tienda" style={{ padding: '0.8rem 1.5rem', backgroundColor: '#8b5cf6', color: 'white', borderRadius: '8px', textDecoration: 'none', fontWeight: 500 }}>
                    Seguir comprando
                  </Link>
                </div>
              </>
            ) : (
              <>
                <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'rgba(244, 63, 94, 0.15)', color: '#f43f5e', marginBottom: '1.5rem' }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" style={{ width: '32px', height: '32px' }}>
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </div>
                <h2 style={{ fontSize: '2rem', marginBottom: '1rem', color: '#f8fafc' }}>Pago rechazado</h2>
                <p style={{ color: '#a1a1aa', marginBottom: '2rem' }}>{resultado.mensaje}</p>
                <button 
                  onClick={() => { setResultado(null); setPaso(2); }} 
                  style={{ padding: '0.8rem 1.5rem', backgroundColor: '#8b5cf6', color: 'white', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 500 }}
                >
                  Intentar nuevamente
                </button>
              </>
            )}
          </div>
        ) : (
          <>
            {/* ─── PASO 0: ELECCIÓN LOGIN / INVITADO ─── */}
            {paso === 0 && (
              <div style={{ maxWidth: '680px', margin: '0 auto' }}>
                <h1 style={{ fontSize: '2.2rem', marginBottom: '0.5rem', fontWeight: 700, fontFamily: fontRajdhani }}>Finalizar Compra</h1>
                <p style={{ color: '#a1a1aa', marginBottom: '2.5rem', fontSize: '1.05rem' }}>¿Cómo deseas continuar con tu pedido?</p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                  {/* Card: Tengo cuenta */}
                  <div style={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '12px', padding: '2rem', textAlign: 'center' }}>
                    <div style={{ width: '52px', height: '52px', borderRadius: '50%', backgroundColor: 'rgba(139,92,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={{ width: '26px', height: '26px' }}>
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                      </svg>
                    </div>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '0.5rem', color: '#f8fafc' }}>Tengo una cuenta</h3>
                    <p style={{ color: '#71717a', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: 1.5 }}>Accede a tu historial de pedidos y completa más rápido</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <button onClick={() => navigate('/login')} style={{ padding: '0.75rem', backgroundColor: '#8b5cf6', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '0.95rem' }}>
                        Iniciar sesión
                      </button>
                      <button onClick={() => navigate('/register')} style={{ padding: '0.75rem', backgroundColor: 'transparent', color: '#a1a1aa', border: '1px solid #3f3f46', borderRadius: '8px', fontWeight: 500, cursor: 'pointer', fontSize: '0.95rem' }}>
                        Crear cuenta
                      </button>
                    </div>
                  </div>

                  {/* Card: Invitado */}
                  <div style={{ backgroundColor: '#18181b', border: '1px solid #3f3f46', borderRadius: '12px', padding: '2rem', textAlign: 'center' }}>
                    <div style={{ width: '52px', height: '52px', borderRadius: '50%', backgroundColor: 'rgba(59,130,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={{ width: '26px', height: '26px' }}>
                        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/>
                      </svg>
                    </div>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '0.5rem', color: '#f8fafc' }}>Continuar como invitado</h3>
                    <p style={{ color: '#71717a', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: 1.5 }}>Compra sin registrarte. Necesitarás tu correo para rastrear el pedido</p>
                    <button onClick={() => setPaso(1)} style={{ width: '100%', padding: '0.75rem', backgroundColor: '#27272a', color: '#f8fafc', border: '1px solid #3f3f46', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '0.95rem' }}>
                      Continuar sin cuenta →
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* AQUÍ SE AGREGÓ LA FUENTE AL TÍTULO */}
            {paso !== 0 && <h1 style={{ fontSize: '2.2rem', marginBottom: '2rem', fontWeight: 700, fontFamily: fontRajdhani }}>Finalizar Compra</h1>}

            {/* ─── INDICADOR DE PASOS ─── */}
            {paso !== 0 && (
            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', marginBottom: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', opacity: paso === 1 ? 1 : 0.5 }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: paso === 1 ? '#8b5cf6' : '#27272a', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.9rem' }}>1</div>
                  {/* AQUÍ SE AGREGÓ LA FUENTE AL TEXTO DESPACHO */}
                  <span style={{ fontWeight: paso === 1 ? '600' : '400', fontSize: '1rem', fontFamily: fontRajdhani }}>Despacho</span>
              </div>
              <div style={{ height: '2px', width: '30px', backgroundColor: '#27272a' }}></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', opacity: paso === 2 ? 1 : 0.5 }}>
                  {/* AQUÍ SE AGREGÓ LA FUENTE AL NÚMERO 2 */}
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: paso === 2 ? '#8b5cf6' : '#27272a', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.9rem', fontFamily: fontRajdhani }}>2</div>
                  {/* AQUÍ SE AGREGÓ LA FUENTE AL TEXTO PAGO */}
                  <span style={{ fontWeight: paso === 2 ? '600' : '400', fontSize: '1rem', fontFamily: fontRajdhani }}>Pago</span>
              </div>
            </div>
            )}

            {/* ─── CONTENEDOR 2 COLUMNAS ─── */}
            {paso !== 0 && <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
              
              {/* COLUMNA IZQUIERDA: FORMULARIOS (Fondo ajustado a #18181b) */}
              <div style={{ flex: '1 1 600px', backgroundColor: '#18181b', padding: '2.5rem', borderRadius: '12px', border: '1px solid #27272a' }}>
                
                {/* ─── PASO 1: DATOS (Dinámico según sesión) ─── */}
                {paso === 1 && (
                  <form onSubmit={irAPagar}>
                      {/* AQUÍ SE AGREGÓ LA FUENTE AL TÍTULO DEL PASO 1 */}
                      <h2 style={{ marginBottom: '1.5rem', fontSize: '1.4rem', borderBottom: '1px solid #27272a', paddingBottom: '1rem', fontWeight: 600, fontFamily: fontRajdhani }}>
                        {isAuthenticated ? 'Dirección de Despacho' : 'Información Personal y de Despacho'}
                      </h2>
                      
                      {/* Si NO está logueado, pedimos datos personales */}
                      {!isAuthenticated && (
                        <>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                              <div>
                                  <label style={labelStyle}>Nombre</label>
                                  <input type="text" name="nombre" required onChange={handleGuestChange} style={inputStyle} />
                              </div>
                              <div>
                                  <label style={labelStyle}>Apellido</label>
                                  <input type="text" name="apellido" required onChange={handleGuestChange} style={inputStyle} />
                              </div>
                          </div>
                          
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                              <div>
                                  <label style={labelStyle}>RUT (12.345.678-9)</label>
                                  <input type="text" name="rut" required onChange={handleGuestChange} style={inputStyle} />
                              </div>
                              <div>
                                  <label style={labelStyle}>Teléfono</label>
                                  <input type="tel" name="telefono" required onChange={handleGuestChange} style={inputStyle} />
                              </div>
                          </div>

                          <div style={{ marginBottom: '1.5rem' }}>
                              <label style={labelStyle}>Correo Electrónico (Para enviar tu boleta)</label>
                              <input type="email" name="correo" required onChange={handleGuestChange} style={inputStyle} />
                          </div>
                        </>
                      )}

                      {/* Selector de direcciones guardadas (solo autenticados) */}
                      {isAuthenticated && direcciones.length > 0 && (
                        <div style={{ marginBottom: '1.5rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                            <label style={labelStyle}>Dirección de entrega</label>
                            <button
                              type="button"
                              onClick={() => setUsarDireccionGuardada(!usarDireccionGuardada)}
                              style={{ fontSize: '0.78rem', color: '#8b5cf6', background: 'none', border: 'none', cursor: 'pointer' }}
                            >
                              {usarDireccionGuardada ? 'Ingresar otra dirección' : 'Usar dirección guardada'}
                            </button>
                          </div>

                          {usarDireccionGuardada ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                              {direcciones.map(d => (
                                <div
                                  key={d.id}
                                  onClick={() => {
                                    setDireccionSeleccionada(d)
                                    setGuestData(prev => ({ ...prev, direccion: `${d.calle}, ${d.ciudad}` }))
                                  }}
                                  style={{
                                    padding: '0.9rem 1.1rem',
                                    borderRadius: '8px',
                                    border: `1px solid ${direccionSeleccionada?.id === d.id ? '#8b5cf6' : '#27272a'}`,
                                    background: direccionSeleccionada?.id === d.id ? 'rgba(139,92,246,0.08)' : '#0c0c0e',
                                    cursor: 'pointer',
                                    transition: 'border-color 0.2s'
                                  }}
                                >
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{d.alias}</span>
                                    {d.esPrincipal && <span style={{ fontSize: '0.6rem', fontWeight: 700, padding: '0.1rem 0.5rem', borderRadius: '100px', background: 'rgba(139,92,246,0.15)', color: '#a78bfa', border: '1px solid rgba(139,92,246,0.3)' }}>Principal</span>}
                                  </div>
                                  <span style={{ fontSize: '0.83rem', color: '#a1a1aa' }}>{d.calle}, {d.ciudad}{d.region ? `, ${d.region}` : ''}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <input type="text" name="direccion" required onChange={handleGuestChange} style={inputStyle} placeholder="Ej: Av. Providencia 1234, Santiago" />
                          )}
                        </div>
                      )}

                      {/* Sin direcciones guardadas: aviso + campos manuales */}
                      {isAuthenticated && direcciones.length === 0 && (
                        <div style={{ marginBottom: '1rem', padding: '0.85rem 1rem', borderRadius: '8px', background: 'rgba(139,92,246,0.07)', border: '1px solid rgba(139,92,246,0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                          <span style={{ fontSize: '0.88rem', color: '#a1a1aa' }}>No tienes direcciones guardadas.</span>
                          <a href="/perfil" style={{ fontSize: '0.82rem', color: '#a78bfa', textDecoration: 'none', whiteSpace: 'nowrap', fontWeight: 500 }}>+ Agregar en perfil</a>
                        </div>
                      )}

                      {/* Campos de dirección para invitados o cuando no hay guardadas / eligió otra */}
                      {(!isAuthenticated || direcciones.length === 0 || !usarDireccionGuardada) && (
                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem', marginTop: isAuthenticated ? '0' : '1.5rem' }}>
                          <div>
                              <label style={labelStyle}>Dirección (Calle)</label>
                              <input type="text" name="direccion" required onChange={handleGuestChange} style={inputStyle} />
                          </div>
                          <div>
                              <label style={labelStyle}>Número</label>
                              <input type="text" name="numeroCalle" required onChange={handleGuestChange} style={inputStyle} />
                          </div>
                          <div>
                              <label style={labelStyle}>Depto / Casa</label>
                              <input type="text" name="deptoOficina" onChange={handleGuestChange} style={inputStyle} />
                          </div>
                        </div>
                      )}

                      <div style={{ marginBottom: '2.5rem' }}>
                          <label style={labelStyle}>Información adicional para el repartidor (Opcional)</label>
                          <textarea name="infoAdicional" onChange={handleGuestChange} style={{...inputStyle, height: '80px', resize: 'vertical'}}></textarea>
                      </div>

                      <button type="submit" style={{ width: '100%', padding: '1rem', backgroundColor: '#8b5cf6', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1.1rem', fontWeight: 600, cursor: 'pointer' }}>
                        Continuar al pago
                      </button>
                  </form>
                )}

                {/* ─── PASO 2: FORMULARIO DE PAGO ─── */}
                {paso === 2 && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid #27272a', paddingBottom: '1rem' }}>
                      <h2 style={{ fontSize: '1.4rem', margin: 0, fontWeight: 600 }}>Medio de pago</h2>
                      <button type="button" onClick={() => setPaso(1)} style={{ background: 'none', border: 'none', color: '#a1a1aa', cursor: 'pointer', fontSize: '0.95rem', textDecoration: 'underline' }}>
                        Volver a Datos
                      </button>
                    </div>

                    {/* Selector de medio de pago simulado */}
                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                      <div 
                        onClick={() => setTipoPago('credito')}
                        style={{ flex: 1, padding: '1rem', textAlign: 'center', borderRadius: '8px', cursor: 'pointer', border: tipoPago === 'credito' ? '2px solid #8b5cf6' : '1px solid #27272a', backgroundColor: tipoPago === 'credito' ? 'rgba(139, 92, 246, 0.1)' : '#09090b', color: tipoPago === 'credito' ? '#8b5cf6' : '#a1a1aa', fontWeight: 500 }}
                      >
                        Tarjeta de Crédito
                      </div>
                      <div 
                        onClick={() => setTipoPago('debito')}
                        style={{ flex: 1, padding: '1rem', textAlign: 'center', borderRadius: '8px', cursor: 'pointer', border: tipoPago === 'debito' ? '2px solid #8b5cf6' : '1px solid #27272a', backgroundColor: tipoPago === 'debito' ? 'rgba(139, 92, 246, 0.1)' : '#09090b', color: tipoPago === 'debito' ? '#8b5cf6' : '#a1a1aa', fontWeight: 500 }}
                      >
                        Redcompra / Débito
                      </div>
                    </div>

                    {error && <p style={{ color: '#f87171', backgroundColor: 'rgba(248, 113, 113, 0.1)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.95rem' }}>{error}</p>}

                    <form onSubmit={handleSubmit}>
                      <div style={{ marginBottom: '1.5rem' }}>
                        <label style={labelStyle}>Número de Tarjeta</label>
                        <input
                          name="numeroTarjeta"
                          value={form.numeroTarjeta}
                          onChange={handleChange}
                          placeholder="0000 0000 0000 0000"
                          required
                          style={{...inputStyle, letterSpacing: '2px', fontSize: '1.1rem'}}
                        />
                      </div>

                      <div style={{ marginBottom: '1.5rem' }}>
                        <label style={labelStyle}>Nombre del Titular</label>
                        <input
                          name="titular"
                          value={form.titular}
                          onChange={handleChange}
                          placeholder="JUAN PEREZ"
                          style={{...inputStyle, textTransform: 'uppercase'}}
                          required
                        />
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2.5rem' }}>
                        <div>
                          <label style={labelStyle}>Vencimiento (MM/AA)</label>
                          <input
                            name="fechaVencimiento"
                            value={form.fechaVencimiento}
                            onChange={handleChange}
                            placeholder="MM/AA"
                            style={inputStyle}
                            required
                          />
                        </div>
                        <div>
                          <label style={labelStyle}>CVV</label>
                          <input
                            name="cvv"
                            type="password"
                            value={form.cvv}
                            onChange={handleChange}
                            placeholder="123"
                            maxLength={4}
                            style={inputStyle}
                            required
                          />
                        </div>
                      </div>

                      <button type="submit" disabled={procesando} style={{ width: '100%', padding: '1rem', backgroundColor: procesando ? '#3f3f46' : '#8b5cf6', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1.1rem', fontWeight: 600, cursor: procesando ? 'not-allowed' : 'pointer' }}>
                        {procesando ? 'Procesando pago...' : `Pagar ${formatPrecio(total)}`}
                      </button>
                      
                      <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: '#71717a' }}>
                        <p>Simulación segura. Tarjeta de prueba: <code style={{ backgroundColor: '#27272a', padding: '2px 6px', borderRadius: '4px', color: '#e4e4e7' }}>4111 1111 1111 1111</code></p>
                      </div>
                    </form>
                  </div>
                )}
              </div>

              {/* COLUMNA DERECHA: RESUMEN DEL PEDIDO */}
              <div style={{ flex: '1 1 350px', maxWidth: '450px', backgroundColor: '#18181b', padding: '2.5rem', borderRadius: '12px', border: '1px solid #27272a', height: 'fit-content', position: 'sticky', top: '120px' }}>
                {/* AQUÍ SE AGREGÓ LA FUENTE AL TÍTULO DEL RESUMEN */}
                <h2 style={{ fontSize: '1.4rem', marginBottom: '1.5rem', fontWeight: 600, borderBottom: '1px solid #27272a', paddingBottom: '1rem', fontFamily: fontRajdhani }}>
                  Resumen del pedido
                </h2>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem', marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#a1a1aa', fontSize: '1.05rem' }}>
                    <span>Subtotal ({totalItems} items)</span>
                    <span style={{ color: cuponAplicado ? '#a1a1aa' : '#f8fafc', textDecoration: cuponAplicado ? 'line-through' : 'none' }}>
                      {formatPrecio(totalOriginal || total)}
                    </span>
                  </div>

                  {cuponAplicado && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4ade80', fontSize: '1.05rem' }}>
                      <span>Cupón {cuponAplicado.codigo} ({cuponAplicado.descuentoPorcentaje}%)</span>
                      <span>-{formatPrecio(Math.round((totalOriginal || total) * cuponAplicado.descuentoPorcentaje / 100))}</span>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#a1a1aa', fontSize: '1.05rem' }}>
                    <span>Envío</span>
                    <span style={{ color: '#4ade80', fontWeight: 500 }}>Gratis</span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '1.5rem', borderTop: '1px solid #27272a', fontSize: '1.3rem', fontWeight: 700 }}>
                  {/* AQUÍ SE AGREGÓ LA FUENTE A LA PALABRA TOTAL */}
                  <span style={{ fontFamily: fontRajdhani }}>Total</span>
                  <span style={{ color: '#f8fafc' }}>{formatPrecio(total)}</span>
                </div>
              </div>

            </div>}
          </>
        )}
      </div>
    </div>
  )
}

export default Pago