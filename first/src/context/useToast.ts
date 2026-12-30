import { createContext, useContext } from 'react'

export type ToastFn = (message: string, kind?: 'success' | 'error') => void
export const ToastContext = createContext<{ notify: ToastFn }>({ notify: () => {} })
export const useToast = () => useContext(ToastContext)
