import api from './api';

export interface Intervencion {
  id?: number;
  fecha: string;
  problemaReportado: string;
  diagnostico: string;
  solucionAplicada: string;
  precio: number;
  garantiaHasta?: string;
  tecnicoResponsable: string;
}

export interface Equipo {
  id: number;
  tipo: 'NOTEBOOK' | 'DESKTOP' | 'CONSOLA' | 'OTRO';
  marca: string;
  modelo: string;
  serie: string;
  especificaciones: string;
  observaciones?: string;
  estado?: 'ACTIVO' | 'INACTIVO';
  historial?: Intervencion[];
}

// Cliente: Ver sus equipos
export const getMisEquipos = async (usuarioId: number) => {
  const res = await api.get(`/historial/mis-equipos/${usuarioId}`);
  return res.data as Equipo[];
};

// Cliente/Admin: Ver detalles
export const getDetallesEquipo = async (equipoId: number) => {
  const res = await api.get(`/historial/equipo/${equipoId}/detalles`);
  return res.data as Intervencion[];
};

// --- SOLO ADMIN ---

// Registrar equipo nuevo asignado a un email
export const registrarEquipoAdmin = async (equipo: Partial<Equipo>, email: string) => {
  const res = await api.post(`/historial/admin/registrar-equipo?email=${email}`, equipo);
  return res.data as Equipo;
};

// Agregar nueva intervención a un equipo existente
export const agregarIntervencionAdmin = async (equipoId: number, intervencion: Partial<Intervencion>) => {
  const res = await api.post(`/historial/admin/equipo/${equipoId}/intervencion`, intervencion);
  return res.data as Intervencion;
};