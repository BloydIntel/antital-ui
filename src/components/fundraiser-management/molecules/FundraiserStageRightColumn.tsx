import type { ReactNode } from "react"
import { MessageSquareText } from "lucide-react"

import { FundraiserDetailCard, FundraiserStatusBadge } from "@/components/fundraiser-management/molecules/FundraiserDetailPrimitives"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

export function FundraiserStageInvestmentMemo({ title, status, reviewer, actionLabel, onAction }: { title: string; status: string; reviewer?: string; actionLabel: string; onAction: () => void }) {
  return <FundraiserDetailCard title="Investment Memo" action={<span className="rounded border border-[#D9C9F8] px-2 py-1 text-xs text-[#8A5CD1]">Internal</span>}>
    <div className="grid grid-cols-[minmax(0,1fr)_110px_100px_100px] items-center gap-3 text-xs text-[#252525]"><span>Document</span><span>Status</span><span>Reviewer</span><span>Action</span></div>
    <div className="mt-3 grid grid-cols-[minmax(0,1fr)_110px_100px_100px] items-center gap-3 border-t border-[#EEEEEE] pt-4"><span className="text-sm">{title}</span><FundraiserStatusBadge status={status} variant="stage" /><span className="text-sm text-[#858585]">{reviewer || "—"}</span><Button type="button" onClick={onAction} className={actionLabel === "View" ? "border border-[#A8A8A8] bg-transparent text-[#11110F] shadow-none hover:bg-[#B9C65B] hover:text-[#11110F]" : "bg-[#365F57] text-white"}>{actionLabel}</Button></div>
  </FundraiserDetailCard>
}

export function FundraiserStageReviewNotes({ value, onChange, onSave, disabled = false }: { value: string; onChange: (value: string) => void; onSave: () => void; disabled?: boolean }) {
  return <FundraiserDetailCard title="Review Notes"><Textarea aria-label="Add notes for this screening" value={value} onChange={(event) => onChange(event.target.value)} placeholder="Add notes for this screening..." className="min-h-[105px] resize-none bg-[#FBFBFB]" /><div className="mt-3 flex justify-end"><Button type="button" variant="outline" disabled={disabled} onClick={onSave}><MessageSquareText className="h-4 w-4" />Save Note</Button></div></FundraiserDetailCard>
}

export interface FundraiserStageAuditEvent { id: string | number; title: string; actor: string; timestamp: string; detail?: ReactNode }

export function FundraiserStageAuditTrail({ events, maxHeight = "max-h-[520px]" }: { events: FundraiserStageAuditEvent[]; maxHeight?: string }) {
  return <FundraiserDetailCard title="Audit Trail"><div className={`relative ${maxHeight} space-y-5 overflow-y-auto pl-6 pr-2 before:absolute before:bottom-1 before:left-[5px] before:top-1 before:w-px before:bg-[#E6EEF0]`}>{events.length ? events.map((event) => <div key={event.id} className="relative"><span className="absolute -left-[25px] top-1 h-3 w-3 rounded-full border-2 border-white bg-[#E1E6E6] ring-1 ring-[#E1E6E6]" /><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-sm font-medium">{event.title}</p><p className="mt-1 text-xs text-[#858585]">By {event.actor}</p></div><span className="text-xs text-[#858585]">{event.timestamp}</span></div>{event.detail && <p className="mt-2 rounded-lg border border-[#E7E7E7] bg-[#FBFBFB] p-3 text-xs text-[#858585]">{event.detail}</p>}</div>) : <p className="text-sm text-[#858585]">No audit activity yet.</p>}</div></FundraiserDetailCard>
}
