import { differenceInCalendarDays, isWeekend, addDays } from 'date-fns'

export function calcularDiasHabiles(desde: Date, hasta: Date): number {
  const dias = differenceInCalendarDays(hasta, desde)
  let habiles = 0
  for (let i = 0; i <= dias; i++) {
    const dia = addDays(desde, i)
    if (!isWeekend(dia)) habiles++
  }
  return habiles
}

export function esDentroDe10DiasHabiles(fechaPedido: Date): boolean {
  return calcularDiasHabiles(fechaPedido, new Date()) <= 10
}
