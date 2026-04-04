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

const COLORS = ['#fbbf24', '#60a5fa', '#a78bfa', '#4ade80', '#f87171']

export default function AdminResumen({ pedidos, usuarios, productos }: AdminResumenProps) {
  // Datos para gráfico de línea (ventas por día)
  const ventasPorDia = pedidos.reduce((acc, p) => {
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

  // Calcular estadísticas
  const totalVentas = pedidos.reduce((sum, p) => sum + p.total, 0)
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

  return (
    <div className={styles.section}>
      <h2>📊 Resumen General</h2>

      {/* KPIs */}
      <div className={styles.kpiContainer}>
        <div className={styles.kpi}>
          <h3>Usuarios</h3>
          <p className={styles.numero}>{usuarios}</p>
        </div>
        <div className={styles.kpi}>
          <h3>Productos</h3>
          <p className={styles.numero}>{productos}</p>
        </div>
        <div className={styles.kpi}>
          <h3>Pedidos Totales</h3>
          <p className={styles.numero}>{pedidos.length}</p>
        </div>
        <div className={styles.kpi}>
          <h3>Ventas Totales</h3>
          <p className={styles.numero}>${totalVentas.toLocaleString('es-CL')}</p>
        </div>
      </div>

      {/* Gráficos */}
      <div className={styles.chartsContainer}>
        {/* Gráfico de línea */}
        <div className={styles.chart}>
          <h3>Ventas por Día</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={ventasPorDia}>
              <defs>
                <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="fecha" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="total" stroke="#3b82f6" fillOpacity={1} fill="url(#colorTotal)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Gráfico de barras */}
        <div className={styles.chart}>
          <h3>Cantidad de Pedidos por Día</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={ventasPorDia}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="fecha" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="cantidad" fill="#ec4899" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Gráfico de pastel */}
        <div className={styles.chart}>
          <h3>Estado de Pedidos</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pedidosPorEstado}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pedidosPorEstado.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
