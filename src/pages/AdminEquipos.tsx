import AdminProductos from './AdminProductos' 
import type { ProductoAdmin } from '../services/adminService'

// Eliminamos useState y CATEGORIAS_EQUIPOS que no se usaban aquí
interface AdminEquiposProps {
  productos: ProductoAdmin[]
  setProductos: (productos: ProductoAdmin[]) => void
  loading: boolean
}

export default function AdminEquipos({ productos, setProductos, loading }: AdminEquiposProps) {
  // FILTRO: Solo mostramos lo que es un equipo montado
  const equiposSolo = productos.filter((p: ProductoAdmin) =>
    p.categoria?.startsWith('EQUIPO_')
  )

  return (
    <AdminProductos
      productos={equiposSolo}
      setProductos={setProductos}
      loading={loading}
      esVistaEquipos={true} // Ahora TypeScript no dará error
    />
  )
}