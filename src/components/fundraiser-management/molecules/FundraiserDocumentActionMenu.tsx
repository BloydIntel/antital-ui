import { useLayoutEffect, useRef, useState } from "react"
import { CheckCircle2, Download, Eye, MessageSquareText, Upload, X } from "lucide-react"
import { createPortal } from "react-dom"

export type FundraiserDocumentActionIcon = "preview" | "download" | "approve" | "reject" | "replace" | "note"

export interface FundraiserDocumentAction<TAction extends string = string> {
  action: TAction
  label: string
  icon: FundraiserDocumentActionIcon
}

const icons = { preview: Eye, download: Download, approve: CheckCircle2, reject: X, replace: Upload, note: MessageSquareText }

export function FundraiserDocumentActionMenu<TAction extends string>({
  anchorRef,
  actions,
  onAction,
  onClose,
}: {
  anchorRef: React.RefObject<HTMLButtonElement | null>
  actions: FundraiserDocumentAction<TAction>[]
  onAction: (action: TAction) => void
  onClose?: () => void
}) {
  const menuRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState({ top: 0, left: 0, visible: false })

  useLayoutEffect(() => {
    const updatePosition = () => {
      const anchor = anchorRef.current
      const menu = menuRef.current
      if (!anchor || !menu) return
      const anchorBounds = anchor.getBoundingClientRect()
      const menuBounds = menu.getBoundingClientRect()
      const gap = 8
      const left = Math.min(Math.max(8, anchorBounds.right - menuBounds.width), window.innerWidth - menuBounds.width - 8)
      const opensBelow = anchorBounds.bottom + gap + menuBounds.height <= window.innerHeight - 8
      const top = opensBelow ? anchorBounds.bottom + gap : Math.max(8, anchorBounds.top - menuBounds.height - gap)
      setPosition({ top, left, visible: true })
    }

    updatePosition()
    window.addEventListener("scroll", updatePosition, true)
    window.addEventListener("resize", updatePosition)
    return () => {
      window.removeEventListener("scroll", updatePosition, true)
      window.removeEventListener("resize", updatePosition)
    }
  }, [anchorRef, actions.length])

  useLayoutEffect(() => {
    if (!onClose) return
    const closeOnOutsidePointer = (event: PointerEvent) => {
      const target = event.target
      if (!(target instanceof Node)) return
      if (menuRef.current?.contains(target) || anchorRef.current?.contains(target)) return
      onClose()
    }
    document.addEventListener("pointerdown", closeOnOutsidePointer)
    return () => document.removeEventListener("pointerdown", closeOnOutsidePointer)
  }, [anchorRef, onClose])

  return createPortal(
    <div ref={menuRef} data-document-menu="true" className="fixed z-50 w-56 rounded-2xl border border-[#EEEEEE] bg-white p-2 shadow-xl" style={{ top: position.top, left: position.left, visibility: position.visible ? "visible" : "hidden" }}>
      {actions.map(({ action, label, icon }) => {
        const Icon = icons[icon]
        return <button key={action} type="button" onClick={() => onAction(action)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-[#5D5D5D] hover:bg-[#F5F7F1]"><Icon className="h-4 w-4" />{label}</button>
      })}
    </div>,
    document.body,
  )
}
