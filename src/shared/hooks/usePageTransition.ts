import { create } from 'zustand'

interface TransitionState {
  loading: boolean
  setLoading: (v: boolean) => void
}

export const useTransitionStore = create<TransitionState>((set) => ({
  loading: false,
  setLoading: (v) => set({ loading: v }),
}))

export function usePageTransition() {
  const navigateWithTransition = (callback: () => void) => {
    callback()
  }

  return { navigateWithTransition }
}
