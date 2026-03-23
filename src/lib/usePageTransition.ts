import { create } from 'zustand'

interface TransitionState {
  loading: boolean
  setLoading: (v: boolean) => void
}

export const useTransitionStore = create<TransitionState>((set) => ({
  loading: false,
  setLoading: (v) => set({ loading: v }),
}))

// ─── Helper para navegar con transición ───
export function usePageTransition() {
  const setLoading = useTransitionStore((s) => s.setLoading)

  const navigateWithTransition = (callback: () => void) => {
    setLoading(true)
    setTimeout(() => {
      callback()
      setLoading(false)
    }, 600)
  }

  return { navigateWithTransition }
}
