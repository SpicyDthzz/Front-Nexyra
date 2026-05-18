import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'

export function formatFecha(isoString: string, pattern = 'dd MMM yyyy'): string {
  return format(parseISO(isoString), pattern, { locale: es })
}

export function formatFechaHora(isoString: string): string {
  return format(parseISO(isoString), "dd MMM yyyy 'a las' HH:mm", { locale: es })
}
