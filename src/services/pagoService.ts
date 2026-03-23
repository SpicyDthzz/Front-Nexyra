const API_URL = 'http://localhost:8080/api/pagos'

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

export async function procesarPago(
  token: string,
  data: PagoRequest
): Promise<PagoResponse> {
  const res = await fetch(`${API_URL}/procesar`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(err || 'Error al procesar el pago')
  }
  return res.json()
}
