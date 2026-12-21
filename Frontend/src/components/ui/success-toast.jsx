import { useCallback, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Check } from "lucide-react"

const TOAST_VISIBLE_MS = 2800
const TOAST_EXIT_MS = 150

export function useSuccessToast() {
  const [toast, setToast] = useState(null)
  const timersRef = useRef([])
  const nextIdRef = useRef(0)
  const pendingToastRef = useRef(null)

  const showToast = useCallback((message) => {
    timersRef.current.forEach((timer) => clearTimeout(timer))
    pendingToastRef.current = null

    const id = ++nextIdRef.current
    setToast({ id, message, phase: "enter" })
    timersRef.current = [
      setTimeout(() => {
        setToast((current) => current?.id === id ? { ...current, phase: "exit" } : current)
      }, TOAST_VISIBLE_MS),
      setTimeout(() => {
        setToast((current) => current?.id === id ? null : current)
      }, TOAST_VISIBLE_MS + TOAST_EXIT_MS),
    ]
  }, [])
  const queueToast = useCallback((message) => {
    pendingToastRef.current = message
  }, [])
  const flushQueuedToast = useCallback(() => {
    const message = pendingToastRef.current
    if (!message) return
    pendingToastRef.current = null
    showToast(message)
  }, [showToast])

  useEffect(() => () => {
    timersRef.current.forEach((timer) => clearTimeout(timer))
  }, [])

  return { toast, showToast, queueToast, flushQueuedToast }
}

export function SuccessToast({ toast }) {
  if (!toast) return null

  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex justify-center px-4">
      <div
        key={toast.id}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={`flex w-full max-w-sm items-center gap-3 rounded-xl border border-[#30303B] bg-[#22222D] px-4 py-3 text-sm text-[#F3F1F8] shadow-lg ${toast.phase === "exit" ? "finch-toast-exit" : "finch-toast-enter"}`}
      >
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#20372D] text-[#75C99A]">
          <Check className="size-4 finch-success-check" aria-hidden="true" />
        </span>
        <span>{toast.message}</span>
      </div>
    </div>,
    document.body,
  )
}
