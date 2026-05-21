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
  estado?: string;
  historial?: Intervencion[];
}

// Cliente: Ver sus propios equipos (usa JWT del usuario autenticado)
export const getMisEquiposPropio = async () => {
  const res = await api.get('/equipos/mis-equipos');
  return (res.data?.data ?? res.data) as Equipo[];
};

// Admin: Ver equipos de un usuario específico por ID
export const getMisEquipos = async (usuarioId: number) => {
  const res = await api.get(`/equipos/usuario/${usuarioId}`);
  return (res.data?.data ?? res.data) as Equipo[];
};

// Admin: Ver intervenciones de un equipo
export const getDetallesEquipo = async (equipoId: number) => {
  const res = await api.get(`/equipos/${equipoId}/intervenciones`);
  return (res.data?.data ?? res.data) as Intervencion[];
};

// Admin: Registrar equipo para un usuario registrado
export const registrarEquipoAdmin = async (equipo: Partial<Equipo>, usuarioId: number) => {
  const res = await api.post('/equipos', { ...equipo, usuarioId });
  return (res.data?.data ?? res.data) as Equipo;
};

// Admin: Agregar intervención a un equipo
export const agregarIntervencionAdmin = async (equipoId: number, intervencion: Partial<Intervencion>) => {
  const res = await api.post(`/equipos/${equipoId}/intervenciones`, intervencion);
  return (res.data?.data ?? res.data) as Intervencion;
};

// Admin: Editar una intervención existente
export const actualizarIntervencion = async (intervencionId: number, intervencion: Partial<Intervencion>) => {
  const res = await api.put(`/equipos/intervenciones/${intervencionId}`, intervencion);
  return (res.data?.data ?? res.data) as Intervencion;
};

// Admin: Cambiar estado del equipo en taller
export const actualizarEstadoEquipo = async (equipoId: number, estado: string) => {
  const res = await api.patch(`/equipos/${equipoId}/estado`, { estado });
  return (res.data?.data ?? res.data) as Equipo;
};

export interface EquipoExternoRequest {
  clienteNombreManual: string
  clienteEmailManual?: string
  clienteTelefonoManual?: string
  tipo?: string
  marca: string
  modelo: string
  serie?: string
  especificaciones?: string
  observaciones?: string
}

// Registrar equipo de cliente NO registrado en la plataforma
export const registrarEquipoExterno = async (data: EquipoExternoRequest) => {
  const res = await api.post('/equipos', data);
  return res.data?.data ?? res.data;
};
