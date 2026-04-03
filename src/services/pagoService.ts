import api from './api';

export interface PagoRequest {
  numeroTarjeta: string
  fechaVencimiento: string
  cvv: string
  titular: string
}

export interface PagoResponse {
  id: number
  pedidoId: number
  monto: number
  estado: string
  ultimosDigitos: string
  codigoAutorizacion: string | null
  metodoPago: string
  fechaPago: string
  mensaje: string
}

export async function procesarPago(data: PagoRequest): Promise<PagoResponse> {
  const res = await api.post('/pagos/procesar', data);
  return res.data;
}