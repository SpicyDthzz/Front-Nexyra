import { create } from 'zustand'

interface NotificationState {
  mensaje: string | null
  visible: boolean
  showNotification: (msg: string) => void
}

export const useNotificationStore = create<NotificationState>((set) => ({
  mensaje: null,
  visible: false,
  showNotification: (msg) => {
    set({ mensaje: msg, visible: true });
    setTimeout(() => set({ visible: false }), 2500);
  },
}))