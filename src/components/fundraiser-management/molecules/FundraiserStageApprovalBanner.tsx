import { CheckCircle2, X } from "lucide-react"

export function FundraiserStageApprovalBanner({
  stageName,
  nextStageLabel,
  onDismiss,
  className = "",
}: {
  stageName: string
  nextStageLabel: string
  onDismiss: () => void
  className?: string
}) {
  return <div role="status" className={`flex items-center gap-4 rounded-lg border border-[#5DBA4D] bg-white px-4 py-4 text-sm text-[#23851A] ${className}`}>
    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#C8F2BA] text-[#36A72E]"><CheckCircle2 className="h-6 w-6" /></span>
    <div className="min-w-0 flex-1"><p className="font-medium">{stageName} approved.</p><p className="mt-1 text-xs text-[#858585]">{nextStageLabel} is now available.</p></div>
    <button type="button" aria-label="Dismiss approval message" onClick={onDismiss} className="text-[#252525]"><X className="h-5 w-5" /></button>
  </div>
}
