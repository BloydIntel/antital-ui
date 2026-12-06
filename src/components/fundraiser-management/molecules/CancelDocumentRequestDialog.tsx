"use client"

import { useEffect, useState } from "react"
import { FileText, X } from "lucide-react"

import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton"
import { SuccessDialogContent } from "@/components/fundraiser-management/molecules/SuccessDialogContent"
import { Textarea } from "@/components/ui/textarea"

export interface CancelDocumentRequest {
  id: string
  document: string
  status: string
  reviewer: string
}

interface CancelDocumentRequestDialogProps {
  open: boolean
  request: CancelDocumentRequest | null
  onClose: () => void
  onSubmit: (request: CancelDocumentRequest, reason: string) => void
}

const steps = ["Confirm Request", "Add Reason", "Confirm"]

export function CancelDocumentRequestDialog({ open, request, onClose, onSubmit }: CancelDocumentRequestDialogProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [reason, setReason] = useState("")
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (!open) return
    setStep(1)
    setReason("")
    setSuccess(false)
  }, [open, request])

  if (!open || !request) return null

  if (success) {
    return <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 p-4" role="dialog" aria-modal="true"><div className="w-full max-w-[610px] overflow-hidden rounded-2xl bg-white shadow-2xl"><SuccessDialogContent title="Request Canceled successfully" description={<>You&apos;ve successfully canceled your request for “{request.document}” document</>} titleId="cancel-request-success-title" closeLabel="Close cancellation confirmation" actionLabel="Back to Applicant page" onClose={onClose} /></div></div>
  }

  const continueStep = () => {
    if (step === 1) setStep(2)
    else if (step === 2 && reason.trim()) setStep(3)
  }

  const submit = () => {
    if (!reason.trim()) return
    onSubmit(request, reason.trim())
    setSuccess(true)
  }

  return <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 p-4" role="dialog" aria-modal="true" aria-labelledby="cancel-request-dialog-title">
    <div className="flex max-h-[calc(100vh-2rem)] w-full max-w-[730px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
      <div className="flex shrink-0 items-center justify-between border-b border-[#ECECEC] px-6 py-5"><h2 id="cancel-request-dialog-title" className="text-lg font-semibold">Cancel Request</h2><button type="button" aria-label="Close cancel request" onClick={onClose} className="rounded-full p-1 text-[#81918E] hover:bg-[#F4F5F5]"><X className="h-5 w-5" /></button></div>
      <div className="min-h-0 overflow-y-auto px-6 py-6">
        <div className="mb-8 grid grid-cols-3"><div className="relative col-span-3 grid grid-cols-3 before:absolute before:left-[16.66%] before:right-[16.66%] before:top-4 before:h-px before:bg-[#DDE6E4]">{steps.map((label, index) => { const number = index + 1; return <div key={label} className="relative z-10 flex flex-col items-center gap-3"><span className={`flex h-8 w-8 items-center justify-center rounded-full border text-sm ${number <= step ? "border-[#35645C] bg-[#35645C] text-white" : "border-[#DDE6E4] bg-white text-[#858585]"}`}>{number}</span><span className={`text-xs ${number <= step ? "text-[#35645C]" : "text-[#858585]"}`}>{label}</span></div> })}</div></div>
        {step === 1 && <div className="space-y-5"><p className="text-base font-medium">Are you sure you want to cancel this request?</p><div className="flex items-center justify-between rounded-xl border border-[#E7E7E7] px-4 py-4"><div className="flex min-w-0 items-center gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E7E7E7] text-[#858585]"><FileText className="h-5 w-5" /></span><span className="truncate text-sm font-medium text-[#252525]">{request.document}</span></div><span className="shrink-0 rounded border border-[#E7E7E7] px-2 py-1 text-xs text-[#A2A2A2]">{request.status}</span></div></div>}
        {step === 2 && <div><label htmlFor="cancel-request-reason" className="text-sm font-medium">Why are you canceling this request? <span className="text-[#D11313]">*</span></label><Textarea id="cancel-request-reason" aria-label="Why are you canceling this request?" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Add Reason" className="mt-2 min-h-[140px] resize-none bg-[#FBFBFB]" /></div>}
        {step === 3 && <div><div className="flex items-center justify-between"><p className="text-sm font-medium">Reason</p><button type="button" onClick={() => setStep(2)} className="text-sm text-[#A7B832] hover:underline">Edit</button></div><p className="mt-3 rounded-xl border border-[#E7E7E7] bg-[#FCFCFC] p-4 text-sm leading-6 text-[#5D5D5D]">{reason}</p><p className="mt-4 text-xs text-[#858585]">Added by Temi Adisa <span aria-hidden="true">•</span> Just Now</p></div>}
      </div>
      <div className="flex shrink-0 items-center justify-between border-t border-[#ECECEC] px-6 py-5"><OnboardingButton variant="plain" label={step === 1 ? "Cancel" : "Previous"} onClick={() => step === 1 ? onClose() : setStep((value) => (value - 1) as 1 | 2)} className="my-0 !h-10 !w-fit !px-4 !py-2 !text-sm !font-normal" /><OnboardingButton label={step === 1 ? "Yes, I’m sure" : step === 2 ? "Continue" : "Confirm"} disabled={step === 2 && !reason.trim()} onClick={step === 3 ? submit : continueStep} className="my-0 !w-[222px]" /></div>
    </div>
  </div>
}
