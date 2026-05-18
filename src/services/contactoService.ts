import api from './api';

export type TipoServicio    = 'MANTENCION' | 'CAMBIO_PIEZA' | 'FORMATEADO' | 'DIAGNOSTICO' | 'OTRO'
export type EstadoContacto  = 'NUEVO' | 'VISTO' | 'RESPONDIDO'

export interface ContactoMensaje {
  id: number
  numeroTicket: string
  nombre: string
  email: string
  telefono?: string
  tipoServicio: TipoServicio
  marcaModelo?: string
  descripcion: string
  estado: EstadoContacto
  respuesta?: string
  fechaCreacion: string
}

export interface ContactoRequest {
  nombre: string
  email: string
  telefono?: string
  tipoServicio: TipoServicio
  marcaModelo?: string
  descripcion: string
}

export const tipoLabel: Record<TipoServicio, string> = {
  MANTENCION:   'Mantención',
  CAMBIO_PIEZA: 'Cambio de pieza',
  FORMATEADO:   'Formateado',
  DIAGNOSTICO:  'Diagnóstico',
  OTRO:         'Otro',
}

export const estadoLabel: Record<EstadoContacto, string> = {
  NUEVO:       'Nuevo',
  VISTO:       'Visto',
  RESPONDIDO:  'Respondido',
}

export async function enviarMensaje(data: ContactoRequest): Promise<ContactoMensaje> {
  const res = await api.post('/contacto', data);
  return res.data.data;
}

export async function getMensajes(): Promise<ContactoMensaje[]> {
  const res = await api.get('/contacto/admin');
  return res.data.data;
}

export async function getNuevos(): Promise<number> {
  const res = await api.get('/contacto/admin/nuevos');
  return res.data.data;
}

export async function marcarVisto(id: number): Promise<ContactoMensaje> {
  const res = await api.patch(`/contacto/admin/${id}/visto`);
  return res.data.data;
}

export async function responderMensaje(id: number, respuesta: string): Promise<ContactoMensaje> {
  const res = await api.post(`/contacto/admin/${id}/responder`, { respuesta });
  return res.data.data;
}

export async function eliminarMensaje(id: number): Promise<void> {
  await api.delete(`/contacto/admin/${id}`);
}

export interface SeguimientoContacto {
  numeroTicket: string
  nombre: string
  tipoServicio: TipoServicio
  estado: EstadoContacto
  respuesta?: string
  fechaCreacion: string
}

export async function getSeguimiento(ticket: string, email: string): Promise<SeguimientoContacto> {
  const res = await api.get('/contacto/seguimiento', { params: { ticket, email } });
  return res.data.data;
}
