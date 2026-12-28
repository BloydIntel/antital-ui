import { X } from "lucide-react"
import { useEffect, useRef, type ReactNode } from "react"

type CampaignDialogProps = {
    open: boolean
    onClose: () => void
    ariaLabelledby: string
    closeLabel: string
    header?: ReactNode
    children: ReactNode
    footer?: ReactNode
}

export function CampaignDialog({ open, onClose, ariaLabelledby, closeLabel, header, children, footer }: CampaignDialogProps) {
    const dialogRef = useRef<HTMLDivElement>(null)
    const closeButtonRef = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        if (!open) return

        const previouslyFocused = document.activeElement as HTMLElement | null
        const focusableSelector = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        const focusDialog = () => closeButtonRef.current?.focus()
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                event.preventDefault()
                onClose()
                return
            }

            if (event.key !== "Tab" || !dialogRef.current) return
            const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(focusableSelector))
            if (focusable.length === 0) return
            const first = focusable[0]
            const last = focusable[focusable.length - 1]
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault()
                last.focus()
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault()
                first.focus()
            }
        }

        focusDialog()
        document.addEventListener("keydown", handleKeyDown)
        return () => {
            document.removeEventListener("keydown", handleKeyDown)
            previouslyFocused?.focus()
        }
    }, [onClose, open])

    if (!open) return null

    return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
        <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={ariaLabelledby} className="w-full max-w-[520px] overflow-hidden rounded-2xl bg-white shadow-[0_10px_25px_rgba(0,0,0,0.15)]">
            <div className="flex min-h-[56px] items-center justify-between border-b border-black/[0.08] px-5">
                {header ?? <span aria-hidden="true" />}
                <button ref={closeButtonRef} type="button" aria-label={closeLabel} onClick={onClose} className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#7E8F95] transition-colors hover:bg-[#F5F7F7]"><X className="h-5 w-5" /></button>
            </div>
            <div className="px-5 py-5">{children}</div>
            {footer && <div className="border-t border-black/[0.08] px-5 py-4">{footer}</div>}
        </div>
    </div>
}
