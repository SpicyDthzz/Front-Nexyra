export type EstadoEquipo = 'RECIBIDO' | 'EN_DIAGNOSTICO' | 'EN_REPARACION' | 'LISTO' | 'ENTREGADO'

export interface Intervencion {
  id: number
  fecha: string
  problemaReportado: string
  diagnostico: string
  solucionAplicada: string
  precio: number
  garantiaHasta: string
  tecnicoResponsable: string
}

export interface Equipo {
  id: number
  codigoUnico: string
  nombreEquipo: string
  descripcionServicio: string
  precioFinal: number
  estado: EstadoEquipo
  marca: string
  modelo: string
  serie: string
  especificaciones: string
  observaciones?: string
  clienteNombre?: string
  clienteEmail?: string
  clienteTelefono?: string
  fechaRegistro: string
  historial?: Intervencion[]
}

export interface PcCustomSolicitud {
  id: number
  ram?: string
  gpu?: string
  placaMadre?: string
  procesador?: string
  almacenamiento?: string
  gabinete?: string
  fuentePoder?: string
  nombre: string
  email: string
  telefono: string
  notasAdicionales?: string
  gestionada: boolean
  fechaSolicitud: string
}

export interface PcCustomRequest {
  ram?: string
  gpu?: string
  placaMadre?: string
  procesador?: string
  almacenamiento?: string
  gabinete?: string
  fuentePoder?: string
  nombre: string
  email: string
  telefono: string
  notasAdicionales?: string
}
