"use client"

import { useEffect, useState } from "react"
import { ChevronDown, X } from "lucide-react"

import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton"
import { Textarea } from "@/components/ui/textarea"
import { useDialogDismiss } from "@/hooks/use-dialog-dismiss"

interface ChangeReviewerDialogProps {
  open: boolean
  stageName: string
  companyName: string
  currentReviewer: string
  reviewers: string[]
  onClose: () => void
  onConfirm: (reviewer: string, reason: string) => void
}

export function ChangeReviewerDialog({ open, stageName, companyName, currentReviewer, reviewers, onClose, onConfirm }: ChangeReviewerDialogProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [selectedReviewer, setSelectedReviewer] = useState(currentReviewer)
  const [reason, setReason] = useState("")
  const { handleBackdropClick } = useDialogDismiss({ open, onDismiss: onClose })

  useEffect(() => {
    if (!open) return
    setStep(1)
    setSelectedReviewer(currentReviewer)
    setReason("")
  }, [open, currentReviewer])

  if (!open) return null

  const canContinue = step === 1 ? Boolean(selectedReviewer) : Boolean(reason.trim())

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 p-4" role="dialog" aria-modal="true" aria-labelledby="change-reviewer-title" onClick={handleBackdropClick}>
      <div className="flex max-h-[calc(100vh-2rem)] w-full max-w-[720px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-[#ECECEC] px-6 py-5">
          <h2 id="change-reviewer-title" className="text-lg font-semibold">Change Reviewer</h2>
          <button type="button" aria-label="Close Change Reviewer" onClick={onClose} className="rounded-full p-1 text-[#81918E] hover:bg-[#F4F5F5]"><X className="h-5 w-5" /></button>
        </div>

        <div className="min-h-0 overflow-y-auto px-6 py-6">
          <div className="mb-8 grid grid-cols-3">
            {["Change Reviewer", "Add Reason", "Confirm"].map((label, index) => {
              const itemStep = (index + 1) as 1 | 2 | 3
              const active = itemStep <= step
              return <div key={label} className="relative text-center after:absolute after:left-1/2 after:top-4 after:h-px after:w-full after:bg-[#DDE4E2] last:after:hidden"><span className={`relative z-10 mx-auto flex h-8 w-8 items-center justify-center rounded-full border text-xs ${active ? "border-[#35645C] bg-[#35645C] text-white" : "border-[#DDE4E2] bg-white text-[#858585]"}`}>{itemStep}</span><span className={`relative z-10 mt-2 block text-xs ${active ? "text-[#35645C]" : "text-[#858585]"}`}>{label}</span></div>
            })}
          </div>

          {step === 1 && <div className="space-y-6">
            <div>
              <h3 className="text-base font-medium">Are you sure you want to Change the Reviewer?</h3>
              <p className="mt-2 text-sm leading-6 text-[#858585]">You&apos;re about to Change the reviewer for {stageName} for {companyName}.</p>
            </div>
            <label htmlFor="change-reviewer-select" className="block text-sm font-medium">Change Reviewer <span className="text-[#D11313]">*</span>
              <span className="relative mt-2 block"><select id="change-reviewer-select" aria-label="Change Reviewer" value={selectedReviewer} onChange={(event) => setSelectedReviewer(event.target.value)} className="h-12 w-full appearance-none rounded border border-[#E7E7E7] bg-white px-4 pr-10 text-sm text-[#4E4E4E] outline-none focus:border-[#35645C] focus:ring-1 focus:ring-[#35645C]">{reviewers.map((reviewer) => <option key={reviewer}>{reviewer}</option>)}</select><ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4E4E4E]" /></span>
            </label>
          </div>}

          {step === 2 && <div>
            <label htmlFor="change-reviewer-reason" className="text-sm font-medium">Why are you changing?<span className="text-[#D11313]">*</span></label>
            <Textarea id="change-reviewer-reason" aria-label="Why are you changing?" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Add reason" className="mt-3 min-h-[128px] resize-none bg-[#FBFBFB]" />
            <div className="mt-2 flex gap-5 text-xs text-[#858585]"><span>@ Mention someone</span><span>+ Add a subtask</span></div>
          </div>}

          {step === 3 && <div className="space-y-5">
            <label htmlFor="confirmed-reviewer" className="block text-sm font-medium">Change Reviewer <span className="text-[#D11313]">*</span>
              <span className="relative mt-2 block"><select id="confirmed-reviewer" aria-label="Confirmed reviewer" value={selectedReviewer} onChange={(event) => setSelectedReviewer(event.target.value)} className="h-12 w-full appearance-none rounded border border-[#E7E7E7] bg-white px-4 pr-10 text-sm text-[#4E4E4E]"><option value={selectedReviewer}>{selectedReviewer}</option>{reviewers.filter((reviewer) => reviewer !== selectedReviewer).map((reviewer) => <option key={reviewer}>{reviewer}</option>)}</select><ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4E4E4E]" /></span>
            </label>
            <div><div className="flex items-center justify-between"><p className="text-sm font-medium">Why are you changing?</p><button type="button" onClick={() => setStep(2)} className="text-sm text-[#8DA91B]">Edit</button></div><p className="mt-2 rounded-xl border border-[#E7E7E7] bg-[#FCFCFC] p-4 text-sm leading-6 text-[#5D5D5D]">{reason}</p><div className="mt-3 flex items-center gap-2 text-xs text-[#858585]"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E7E7E7] font-medium text-[#5D5D5D]">TA</span><span>Added by Temi Adisa <span aria-hidden="true">•</span> Just Now</span></div></div>
          </div>}
        </div>

        <div className="flex shrink-0 items-center justify-between border-t border-[#ECECEC] px-6 py-5">
          <OnboardingButton variant="plain" label={step === 1 ? "Cancel" : "Previous"} onClick={() => step === 1 ? onClose() : setStep((value) => (value - 1) as 1 | 2 | 3)} className="my-0 !h-10 !w-fit !px-4 !py-2 !text-sm !font-normal" />
          {step < 3 ? <OnboardingButton label="Continue" disabled={!canContinue} onClick={() => setStep((value) => (value + 1) as 1 | 2 | 3)} className="my-0 !h-10 !w-fit !px-10 !py-2 !text-sm !font-normal" /> : <OnboardingButton label="Confirm" onClick={() => onConfirm(selectedReviewer, reason.trim())} className="my-0 !h-10 !w-fit !px-10 !py-2 !text-sm !font-normal" />}
        </div>
      </div>
    </div>
  )
}
