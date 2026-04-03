import api from './api';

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

export const getResenasPorProducto = async (productoId: number): Promise<ResenaResponse[]> => {
  const res = await api.get(`/resenas/producto/${productoId}`);
  return res.data;
};

export const crearResena = async (data: ResenaRequest): Promise<ResenaResponse> => {
  try {
    const res = await api.post('/resenas', data);
    return res.data;
  } catch (error: any) {
    // Mantenemos tu mensaje de error personalizado
    throw new Error(error.message || 'Error al crear la reseña. ¿Ya comentaste este producto?');
  }
};