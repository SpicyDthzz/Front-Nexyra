import api from '@/shared/services/api'
import type { PagoRequest, PagoResponse } from '@/types/common.types'

export async function procesarPago(data: PagoRequest): Promise<PagoResponse> {
  const res = await api.post('/pagos/procesar', data)
  return res.data
}
