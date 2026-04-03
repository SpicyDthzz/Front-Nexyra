import api from './api';

export interface PerfilUsuario {
  id: number
  nombre: string
  email: string
  telefono: string | null
  direccion: string | null
  activo: boolean
  fechaRegistro: string
  roles: string[]
}

export async function getPerfil(): Promise<PerfilUsuario> {
  const res = await api.get('/perfil');
  return res.data;
}

export async function updatePerfil(data: { nombre: string; telefono: string; direccion: string }): Promise<PerfilUsuario> {
  const res = await api.put('/perfil', data);
  return res.data;
}

export async function cambiarPassword(data: { passwordActual: string; passwordNueva: string }): Promise<void> {
  await api.patch('/perfil/password', data);
}

export async function eliminarCuenta(): Promise<void> {
  await api.delete('/perfil');
}