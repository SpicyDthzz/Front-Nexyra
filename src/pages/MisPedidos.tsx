import { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/shared/store/authStore'
import { getMisPedidos, type Pedido } from '../services/carritoService'
import { solicitarDevolucion, getMisDevoluciones, type Devolucion } from '../services/adminService'
import axios from 'axios'
import Navbar from '../components/Navbar'
import styles from '../styles/MisPedidos.module.css'

const estadoLabel: Record<string, { label: string; color: string }> = {
  PENDIENTE:   { label: 'Pendiente',   color: 'yellow'  },
  CONFIRMADO:  { label: 'Confirmado',  color: 'blue'    },
  EN_PROCESO:  { label: 'En proceso',  color: 'purple'  },
  ENVIADO:     { label: 'Enviado',     color: 'blue'    },
  ENTREGADO:   { label: 'Entregado',   color: 'green'   },
  CANCELADO:   { label: 'Cancelado',   color: 'red'     },
}

const ESTADOS_ORDEN = ['PENDIENTE', 'CONFIRMADO', 'EN_PROCESO', 'ENVIADO', 'ENTREGADO']
const estadoTimelineLabel: Record<string, string> = {
  PENDIENTE: 'Pendiente', CONFIRMADO: 'Confirmado', EN_PROCESO: 'En proceso',
  ENVIADO: 'Enviado', ENTREGADO: 'Entregado'
}

const fontRajdhani = "'Rajdhani', sans-serif";

function MisPedidos() {
  const { isAuthenticated } = useAuthStore()

  // --- SE QUITÓ LA REDIRECCIÓN FORZADA PARA PERMITIR INVITADOS ---

  // Estados para Usuarios Registrados (Tu código original)
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [loading, setLoading] = useState(true)
  const [expandido, setExpandido] = useState<number | null>(null)
  const [devoluciones, setDevoluciones] = useState<Devolucion[]>([])
  const [motivoDevolucion, setMotivoDevolucion] = useState('')
  const [pedidoDevolucion, setPedidoDevolucion] = useState<number | null>(null)
  const [enviandoDevolucion, setEnviandoDevolucion] = useState(false)
  const [devolucionMsg, setDevolucionMsg] = useState<{ id: number; ok: boolean; texto: string } | null>(null)

  // Estados para Invitados (Buscador)
  const [pedidoId, setPedidoId] = useState('')
  const [pedidoInvitado, setPedidoInvitado] = useState<any>(null)
  const [loadingBusqueda, setLoadingBusqueda] = useState(false)
  const [errorBusqueda, setErrorBusqueda] = useState('')

  useEffect(() => {
    // Solo cargamos la lista automática si el usuario está logueado
    if (isAuthenticated) {
      Promise.all([getMisPedidos(), getMisDevoluciones()])
        .then(([p, d]) => { setPedidos(p); setDevoluciones(d) })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [isAuthenticated])

  const handleSolicitarDevolucion = async (pedidoId: number) => {
    if (!motivoDevolucion.trim()) return
    setEnviandoDevolucion(true)
    try {
      const dev = await solicitarDevolucion(pedidoId, motivoDevolucion)
      setDevoluciones(prev => [...prev, dev])
      setPedidoDevolucion(null)
      setMotivoDevolucion('')
      setDevolucionMsg({ id: pedidoId, ok: true, texto: 'Solicitud enviada. Te contactaremos pronto.' })
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Error al enviar la solicitud'
      setDevolucionMsg({ id: pedidoId, ok: false, texto: msg })
    } finally {
      setEnviandoDevolucion(false)
    }
  }

  const formatPrecio = (precio: number) =>
    `$${precio.toLocaleString('es-CL')}`

  const formatFecha = (fecha: string) =>
    new Date(fecha).toLocaleDateString('es-CL', {
      year: 'numeric', month: 'long', day: 'numeric',
    })

  // Función para rastrear el pedido del invitado
  const buscarPedido = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pedidoId.trim()) return;
    setLoadingBusqueda(true);
    setErrorBusqueda('');
    setPedidoInvitado(null);

    try {
      // IMPORTANTE: Llamamos al nuevo endpoint público del backend
      const res = await axios.get(`http://localhost:8080/api/pedidos/publico/${pedidoId}`);
      setPedidoInvitado(res.data);
    } catch (err) {
      setErrorBusqueda('No encontramos ningún pedido con ese número. Revisa tu comprobante.');
    } finally {
      setLoadingBusqueda(false);
    }
  };

  if (loading) return <div className={styles.loading}>Cargando...</div>

  // ─── VISTA 1: INVITADO (BUSCADOR DE SEGUIMIENTO) ───
  // Si no hay sesión, mostramos el buscador oscuro adaptado a SpicyTechzz
  if (!isAuthenticated) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#09090b', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '120px', color: '#f8fafc', paddingInline: '1rem' }}>
        <span style={{ color: '#8b5cf6', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.8rem', fontWeight: 700, marginBottom: '1rem', fontFamily: fontRajdhani }}>Seguimiento</span>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', fontFamily: fontRajdhani }}>Estado de tu Pedido</h1>
        <p style={{ color: '#a1a1aa', marginBottom: '3rem', textAlign: 'center', maxWidth: '500px' }}>
          Ingresa el número de tu pedido para ver su estado actual en tiempo real.
        </p>

        <div style={{ width: '100%', maxWidth: '500px', backgroundColor: '#18181b', padding: '2.5rem', borderRadius: '16px', border: '1px solid #27272a', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' }}>
          
          <form onSubmit={buscarPedido} style={{ marginBottom: pedidoInvitado ? '2rem' : '0' }}>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: '#a1a1aa', fontSize: '0.9rem', fontFamily: fontRajdhani }}>Número de Pedido</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input 
                  type="text" 
                  placeholder="Ej: 15"
                  value={pedidoId}
                  onChange={(e) => setPedidoId(e.target.value)}
                  style={{ flex: 1, padding: '0.8rem 1rem', backgroundColor: '#09090b', border: '1px solid #27272a', color: 'white', borderRadius: '8px', outline: 'none', fontSize: '1.1rem', fontFamily: fontRajdhani }}
                  required
                />
                <button 
                  type="submit" 
                  disabled={loadingBusqueda}
                  style={{ padding: '0 1.5rem', backgroundColor: '#8b5cf6', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontFamily: fontRajdhani }}
                >
                  {loadingBusqueda ? 'Buscando...' : 'Buscar'}
                </button>
              </div>
            </div>
          </form>

          {errorBusqueda && (
            <div style={{ padding: '1rem', backgroundColor: 'rgba(244, 63, 94, 0.1)', color: '#f43f5e', borderRadius: '8px', border: '1px solid rgba(244, 63, 94, 0.2)', fontSize: '0.9rem', textAlign: 'center', fontFamily: fontRajdhani }}>
              {errorBusqueda}
            </div>
          )}

          {pedidoInvitado && (
            <div style={{ borderTop: '1px solid #27272a', paddingTop: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <span style={{ fontSize: '1.2rem', fontWeight: 600, fontFamily: fontRajdhani }}>Pedido #{pedidoInvitado.id}</span>
                <span style={{ padding: '0.4rem 1rem', backgroundColor: 'rgba(139, 92, 246, 0.2)', color: '#a78bfa', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 700, textTransform: 'uppercase' }}>
                  {pedidoInvitado.estado}
                </span>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#a1a1aa', fontSize: '0.95rem' }}>
                  <span>Cliente:</span>
                  <span style={{ color: 'white' }}>{pedidoInvitado.clienteNombre}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#a1a1aa', fontSize: '0.95rem' }}>
                  <span>Fecha:</span>
                  <span style={{ color: 'white' }}>{formatFecha(pedidoInvitado.fechaPedido)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#a1a1aa', fontSize: '1.1rem', fontWeight: 700, marginTop: '0.5rem', borderTop: '1px dashed #27272a', paddingTop: '1rem' }}>
                  <span style={{ fontFamily: fontRajdhani }}>Total:</span>
                  <span style={{ color: '#8b5cf6' }}>{formatPrecio(pedidoInvitado.total)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <p style={{ marginTop: '2rem', fontSize: '0.9rem', color: '#71717a' }}>
          ¿Tienes una cuenta? <Link to="/login" style={{ color: '#8b5cf6', textDecoration: 'none' }}>Inicia sesión</Link> para ver tu historial completo.
        </p>
        
        <Link to="/" style={{ marginTop: '2rem', color: '#a1a1aa', textDecoration: 'none', fontSize: '0.9rem' }}>← Volver al inicio</Link>
      </div>
    )
  }

  // ─── VISTA 2: USUARIO REGISTRADO (Tu diseño original con CSS Modules) ───
  return (
    <>
      <Helmet>
        <title>Mis Pedidos | Nexyra</title>
      </Helmet>
      <Navbar />
      <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Mis pedidos</h1>
        <Link to="/" className={styles.backBtn}>← Volver al inicio</Link>
      </div>

      {pedidos.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
            </svg>
          </div>
          <h2>Sin pedidos aún</h2>
          <p>Cuando confirmes una compra aparecerá aquí</p>
          <Link to="/" className={styles.shopBtn}>Ir a la tienda</Link>
        </div>
      ) : (
        <div className={styles.pedidos}>
          {pedidos.map((pedido) => {
            const estado = estadoLabel[pedido.estado] ?? { label: pedido.estado, color: 'gray' }
            const abierto = expandido === pedido.id

            return (
              <div key={pedido.id} className={styles.pedido}>
                <div
                  className={styles.pedidoHeader}
                  onClick={() => setExpandido(abierto ? null : pedido.id)}
                >
                  <div className={styles.pedidoInfo}>
                    <span className={styles.pedidoId}>Pedido #{pedido.numeroPedido ?? pedido.id}</span>
                    <span className={styles.pedidoFecha}>{formatFecha(pedido.fechaPedido)}</span>
                  </div>
                  <div className={styles.pedidoMeta}>
                    <span className={`${styles.badge} ${styles[`badge_${estado.color}`]}`}>
                      {estado.label}
                    </span>
                    <span className={styles.pedidoTotal}>
                      {formatPrecio(pedido.total)}
                    </span>
                    <span className={styles.chevron}>{abierto ? '▲' : '▼'}</span>
                  </div>
                </div>

                {abierto && (() => {
                  const idxActual = ESTADOS_ORDEN.indexOf(pedido.estado)
                  return (
                    <>
                      <div className={styles.timeline}>
                        {ESTADOS_ORDEN.map((est, idx) => {
                          const done = idxActual > idx && pedido.estado !== 'CANCELADO'
                          const current = idxActual === idx && pedido.estado !== 'CANCELADO'
                          const stepCls = done ? styles.timelineStepDone : current ? styles.timelineStepCurrent : styles.timelineStepFuture
                          const dotCls = done ? styles.timelineDotDone : current ? styles.timelineDotCurrent : styles.timelineDotFuture
                          const lblCls = done ? styles.timelineLabelDone : current ? styles.timelineLabelCurrent : styles.timelineLabelFuture
                          return (
                            <div key={est} className={`${styles.timelineStep} ${stepCls}`}>
                              <div className={`${styles.timelineDot} ${dotCls}`}>
                                {done ? '✓' : idx + 1}
                              </div>
                              <span className={`${styles.timelineLabel} ${lblCls}`}>
                                {estadoTimelineLabel[est]}
                              </span>
                            </div>
                          )
                        })}
                      </div>
                      {pedido.estado === 'CANCELADO' && (
                        <div className={styles.timelineCancelado}>✕ Pedido cancelado</div>
                      )}
                      <div className={styles.pedidoItems}>
                        {pedido.items.map((item) => (
                          <div key={item.productoId} className={styles.pedidoItem}>
                            <span className={styles.itemNombre}>{item.productoNombre}</span>
                            <span className={styles.itemCantidad}>x{item.cantidad}</span>
                            <span className={styles.itemPrecio}>
                              {formatPrecio(item.precioUnitario)} c/u
                            </span>
                            <span className={styles.itemSubtotal}>
                              {formatPrecio(item.subtotal)}
                            </span>
                          </div>
                        ))}
                        <div className={styles.pedidoFooter}>
                          <span>Total del pedido</span>
                          <span className={styles.totalFinal}>{formatPrecio(pedido.total)}</span>
                        </div>
                      </div>

                      {/* Botón de devolución para pedidos ENTREGADO */}
                      {pedido.estado === 'ENTREGADO' && (() => {
                        const devExistente = devoluciones.find(d => d.pedidoId === pedido.id)
                        const estadoColores: Record<string, string> = { PENDIENTE: '#fbbf24', APROBADA: '#4ade80', RECHAZADA: '#f87171' }
                        const estadoLabels: Record<string, string> = { PENDIENTE: 'Pendiente de revisión', APROBADA: 'Devolución aprobada', RECHAZADA: 'Devolución rechazada' }
                        if (devExistente) return (
                          <div className={styles.devolucionEstado}>
                            <span style={{ color: estadoColores[devExistente.estado] }}>
                              {estadoLabels[devExistente.estado]}
                            </span>
                            {devExistente.adminNota && (
                              <span className={styles.adminNota}>Nota: {devExistente.adminNota}</span>
                            )}
                          </div>
                        )
                        if (devolucionMsg?.id === pedido.id) return (
                          <p className={styles.devolucionMsg} style={{ color: devolucionMsg.ok ? '#4ade80' : '#f87171' }}>
                            {devolucionMsg.texto}
                          </p>
                        )
                        if (pedidoDevolucion === pedido.id) return (
                          <div className={styles.devolucionForm}>
                            <textarea
                              className={styles.devolucionTextarea}
                              placeholder="Describe el motivo de la devolución..."
                              value={motivoDevolucion}
                              onChange={e => setMotivoDevolucion(e.target.value)}
                              rows={3}
                            />
                            <div className={styles.devolucionBtns}>
                              <button
                                className={styles.btnEnviarDevolucion}
                                onClick={() => handleSolicitarDevolucion(pedido.id)}
                                disabled={enviandoDevolucion || !motivoDevolucion.trim()}
                              >
                                {enviandoDevolucion ? 'Enviando...' : 'Enviar solicitud'}
                              </button>
                              <button className={styles.btnCancelarDevolucion} onClick={() => setPedidoDevolucion(null)}>
                                Cancelar
                              </button>
                            </div>
                          </div>
                        )
                        return (
                          <button className={styles.btnDevolucion} onClick={() => setPedidoDevolucion(pedido.id)}>
                            Solicitar devolución
                          </button>
                        )
                      })()}
                    </>
                  )
                })()}
              </div>
            )
          })}
        </div>
      )}
      </div>
    </>
  )
}

export default MisPedidos