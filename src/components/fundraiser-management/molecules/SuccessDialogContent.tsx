import { CheckCircle2, X } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"

interface SuccessDialogContentProps {
  title: string
  titleId?: string
  description: ReactNode
  closeLabel: string
  actionLabel: string
  onClose: () => void
}

export function SuccessDialogContent({ title, titleId, description, closeLabel, actionLabel, onClose }: SuccessDialogContentProps) {
  return (
    <div className="relative flex flex-col items-center px-6 py-12 text-center sm:px-12">
      <button
        type="button"
        aria-label={closeLabel}
        onClick={onClose}
        className="absolute right-5 top-5 rounded-full p-1 text-[#859493] hover:bg-[#F4F5F5]"
      >
        <X className="h-5 w-5" />
      </button>
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#E9F9E5] text-[#45B536]">
        <CheckCircle2 className="h-9 w-9" />
      </div>
      <h2 id={titleId} className="text-xl font-semibold text-[#11110F]">{title}</h2>
      <p className="mt-2 max-w-md text-sm text-[#858585]">{description}</p>
      <Button type="button" className="mt-8 w-full max-w-[360px] bg-[#064338] hover:bg-[#05352D]" onClick={onClose}>
        {actionLabel}
      </Button>
    </div>
  )
}
