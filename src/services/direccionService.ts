import api from './api';

export interface Direccion {
  id: number
  alias: string
  calle: string
  ciudad: string
  region: string
  codigoPostal: string
  esPrincipal: boolean
}

export interface DireccionRequest {
  alias: string
  calle: string
  ciudad: string
  region: string
  codigoPostal: string
}

export async function getDirecciones(): Promise<Direccion[]> {
  const res = await api.get('/direcciones');
  return res.data;
}

export async function crearDireccion(data: DireccionRequest): Promise<Direccion> {
  const res = await api.post('/direcciones', data);
  return res.data;
}

export async function actualizarDireccion(id: number, data: DireccionRequest): Promise<Direccion> {
  const res = await api.put(`/direcciones/${id}`, data);
  return res.data;
}

export async function eliminarDireccion(id: number): Promise<void> {
  await api.delete(`/direcciones/${id}`);
}

export async function setPrincipal(id: number): Promise<Direccion[]> {
  const res = await api.patch(`/direcciones/${id}/principal`);
  return res.data;
}
