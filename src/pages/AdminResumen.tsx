import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts'
import { type PedidoAdmin } from '../services/adminService'
import styles from '../styles/AdminDashboard.module.css'

interface AdminResumenProps {
  pedidos: PedidoAdmin[]
  usuarios: number
  productos: number
}

// Colores modernos que hacen match con tu marca (Morado, Azul, Verde, Naranja, Rojo)
const COLORS = ['#a855f7', '#3b82f6', '#10b981', '#f59e0b', '#ef4444']

export default function AdminResumen({ pedidos }: AdminResumenProps) {
  // Datos para gráfico de línea (ventas por día)
  const ventasPorDia = pedidos.reduce((acc, p) => {
    // Si tienes pedidos cancelados, quizás quieras excluirlos sumando solo los completados
    if (p.estado === 'CANCELADO') return acc;

    const fecha = new Date(p.fechaPedido).toLocaleDateString('es-CL')
    const existing = acc.find(v => v.fecha === fecha)
    if (existing) {
      existing.total += p.total
      existing.cantidad += 1
    } else {
      acc.push({ fecha, total: p.total, cantidad: 1 })
    }
    return acc
  }, [] as Array<{ fecha: string; total: number; cantidad: number }>)

  // Calcular estadísticas para el gráfico de pastel
  const pedidosPorEstado = pedidos.reduce((acc, p) => {
    const estado = p.estado
    const existing = acc.find(e => e.name === estado)
    if (existing) {
      existing.value += 1
    } else {
      acc.push({ name: estado, value: 1 })
    }
    return acc
  }, [] as Array<{ name: string; value: number }>)

  // Estilos personalizados para los tooltips en modo oscuro
  const tooltipStyle = {
    backgroundColor: '#27272a',
    borderColor: '#3f3f46',
    color: '#fff',
    borderRadius: '8px',
    fontSize: '0.85rem'
  }

  return (
    <div className={styles.chartsGrid}>
      
      {/* ─── Gráfico Principal: Ventas por Día (Ancho Completo) ─── */}
      <div className={styles.chartCardFull}>
        <h3 className={styles.chartTitle}>Ventas por Día</h3>
        <div className={styles.chartContainerFull}>
          {ventasPorDia.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ventasPorDia} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" vertical={false} />
                <XAxis dataKey="fecha" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis
                  stroke="#a1a1aa"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  width={80}
                  tickFormatter={(val: number) =>
                    val >= 1_000_000 ? `$${(val / 1_000_000).toFixed(1)}M`
                    : val >= 1_000 ? `$${(val / 1_000).toFixed(0)}k`
                    : `$${val}`
                  }
                />
                <Tooltip contentStyle={tooltipStyle} itemStyle={{ color: '#a855f7' }} formatter={(value: any) => [`$${Number(value).toLocaleString('es-CL')}`, 'Ingresos']} />
                <Area type="monotone" dataKey="total" name="Ingresos" stroke="#a855f7" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className={styles.emptyChart}>No hay datos de ventas registradas aún.</div>
          )}
        </div>
      </div>

      {/* ─── Gráfico Secundario: Cantidad de Pedidos (Mitad de ancho) ─── */}
      <div className={styles.chartCardHalf}>
        <h3 className={styles.chartTitle}>Volumen de Pedidos</h3>
        <div className={styles.chartContainerHalf}>
          {ventasPorDia.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ventasPorDia} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" vertical={false} />
                <XAxis dataKey="fecha" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(255,255,255,0.05)' }} itemStyle={{ color: '#3b82f6' }} />
                <Bar dataKey="cantidad" name="Pedidos" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className={styles.emptyChart}>No hay pedidos registrados aún.</div>
          )}
        </div>
      </div>

      {/* ─── Gráfico Terciario: Estado de los Pedidos (Mitad de ancho) ─── */}
      <div className={styles.chartCardHalf}>
        <h3 className={styles.chartTitle}>Distribución de Estados</h3>
        <div className={styles.chartContainerHalf}>
          {pedidosPorEstado.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pedidosPorEstado}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pedidosPorEstado.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className={styles.emptyChart}>No hay pedidos registrados aún.</div>
          )}
        </div>
      </div>

    </div>
  )
}