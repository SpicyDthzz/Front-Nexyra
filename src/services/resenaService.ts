export interface ResenaResponse {
  id: number;
  productoId: number;
  usuarioNombre: string;
  calificacion: number;
  comentario: string;
  fechaCreacion: string;
}

export interface ResenaRequest {
  productoId: number;
  calificacion: number;
  comentario: string;
}

const API_URL = 'http://localhost:8080/api/resenas';

export const getResenasPorProducto = async (productoId: number): Promise<ResenaResponse[]> => {
  const res = await fetch(`${API_URL}/producto/${productoId}`);
  if (!res.ok) throw new Error('Error al obtener las reseñas');
  return res.json();
};

export const crearResena = async (token: string, data: ResenaRequest): Promise<ResenaResponse> => {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => null);
    throw new Error(errorData?.message || 'Error al crear la reseña. ¿Ya comentaste este producto?');
  }
  
  return res.json();
};