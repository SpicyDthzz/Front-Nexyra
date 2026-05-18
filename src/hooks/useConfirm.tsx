import { useState, useCallback } from 'react'

interface ConfirmState {
  message: string
  title?: string
  danger?: boolean
  resolve: (v: boolean) => void
}

export function useConfirm() {
  const [state, setState] = useState<ConfirmState | null>(null)

  const confirm = useCallback((message: string, options?: { title?: string; danger?: boolean }): Promise<boolean> => {
    return new Promise(resolve => {
      setState({ message, title: options?.title, danger: options?.danger ?? true, resolve })
    })
  }, [])

  const handleConfirm = () => { state?.resolve(true);  setState(null) }
  const handleCancel  = () => { state?.resolve(false); setState(null) }

  const ConfirmModal = state ? (
    <div
      onClick={handleCancel}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.7)',
        backdropFilter: 'blur(4px)',
        zIndex: 999,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'var(--dark2, #18181b)',
          border: '1px solid var(--border, #27272a)',
          borderRadius: '12px',
          padding: '2rem',
          width: '100%',
          maxWidth: '400px',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}
      >
        {state.title && (
          <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: state.danger ? '#f87171' : 'var(--white, #f8fafc)' }}>
            {state.title}
          </h3>
        )}
        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--gray, #a1a1aa)', lineHeight: 1.6 }}>
          {state.message}
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
          <button
            onClick={handleCancel}
            style={{
              padding: '0.6rem 1.25rem',
              borderRadius: '8px',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid var(--border, #27272a)',
              color: 'var(--gray, #a1a1aa)',
              fontSize: '0.875rem',
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            style={{
              padding: '0.6rem 1.25rem',
              borderRadius: '8px',
              background: state.danger ? 'rgba(248,113,113,0.15)' : 'var(--purple, #8b5cf6)',
              border: state.danger ? '1px solid rgba(248,113,113,0.3)' : 'none',
              color: state.danger ? '#f87171' : '#fff',
              fontSize: '0.875rem',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: 'inherit',
            }}
          >
            Confirmar
          </button>
        </div>
      </div>
    </div>
  ) : null

  return { confirm, ConfirmModal }
}
