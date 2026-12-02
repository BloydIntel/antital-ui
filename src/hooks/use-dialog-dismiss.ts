import { useEffect, type MouseEventHandler } from "react"

interface UseDialogDismissOptions {
  open: boolean
  onDismiss: () => void
  canDismiss?: boolean
}

interface UseDialogDismissResult {
  handleBackdropClick: MouseEventHandler<HTMLDivElement>
}

/**
 * Adds the standard Escape and backdrop-click dismissal behavior to a
 * hand-rolled dialog overlay.
 */
export function useDialogDismiss({ open, onDismiss, canDismiss = true }: UseDialogDismissOptions): UseDialogDismissResult {
  useEffect(() => {
    if (!open || !canDismiss) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return

      event.preventDefault()
      onDismiss()
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [canDismiss, onDismiss, open])

  const handleBackdropClick: MouseEventHandler<HTMLDivElement> = (event) => {
    if (event.target !== event.currentTarget || !canDismiss) return

    onDismiss()
  }

  return { handleBackdropClick }
}
