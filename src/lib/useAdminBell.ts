import { useEffect, useRef, useState } from 'react'
import { getAdminResumen } from '../services/adminService'
import { useAuthStore } from '@/shared/store/authStore'

export function useAdminBell() {
  const { isAdmin, isAuthenticated } = useAuthStore()
  const [pendientes, setPendientes] = useState(0)
  const prevRef = useRef(0)

  useEffect(() => {
    if (!isAdmin || !isAuthenticated) return

    const fetch = async () => {
      try {
        const resumen = await getAdminResumen()
        const count = resumen.pedidosPendientes ?? 0
        if (count > prevRef.current) {
          // sonido nativo del navegador no disponible, pero la visual badge ya indica
        }
        prevRef.current = count
        setPendientes(count)
      } catch {
        // silencioso
      }
    }

    fetch()
    const interval = setInterval(fetch, 30_000)
    return () => clearInterval(interval)
  }, [isAdmin, isAuthenticated])

  return pendientes
}
