const API_URL = 'http://localhost:8080/api/perfil'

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

function headers(token: string) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }
}

export async function getPerfil(token: string): Promise<PerfilUsuario> {
  const res = await fetch(API_URL, { headers: headers(token) })
  if (!res.ok) throw new Error('Error al obtener el perfil')
  return res.json()
}

export async function updatePerfil(
  token: string,
  data: { nombre: string; telefono: string; direccion: string }
): Promise<PerfilUsuario> {
  const res = await fetch(API_URL, {
    method: 'PUT',
    headers: headers(token),
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Error al actualizar el perfil')
  return res.json()
}

export async function cambiarPassword(
  token: string,
  data: { passwordActual: string; passwordNueva: string }
): Promise<void> {
  const res = await fetch(`${API_URL}/password`, {
    method: 'PATCH',
    headers: headers(token),
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(err || 'Error al cambiar la contraseña')
  }
}

export async function eliminarCuenta(token: string): Promise<void> {
  const res = await fetch(API_URL, {
    method: 'DELETE',
    headers: headers(token),
  })
  if (!res.ok) throw new Error('Error al eliminar la cuenta')
}
