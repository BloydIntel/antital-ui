"use client"

import { useEffect, useState } from "react"
import { FileText, X } from "lucide-react"

import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton"
import { SuccessDialogContent } from "@/components/fundraiser-management/molecules/SuccessDialogContent"
import { Textarea } from "@/components/ui/textarea"

export interface ChangeRequestDialogRequest {
  id: string
  type: string
  date: string
  time: string
  status: "Open" | "Closed"
  requestedBy: string
  stage: string
  details: string
  response?: string
  responseBy?: string
  responseDate?: string
  detailStatus?: "Pending" | "Closed"
}

interface ChangeRequestDialogProps {
  open: boolean
  request: ChangeRequestDialogRequest | null
  companyName: string
  readOnly?: boolean
  onClose: () => void
  onSubmit: (request: ChangeRequestDialogRequest, response: string) => void
}

const steps = ["Request Details", "Response", "Confirm"]

export function ChangeRequestDialog({ open, request, companyName, readOnly = false, onClose, onSubmit }: ChangeRequestDialogProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [response, setResponse] = useState("")
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (!open) return
    setStep(1)
    setResponse("")
    setSuccess(false)
  }, [open, request])

  if (!open || !request) return null

  if (success) {
    return <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 p-4" role="dialog" aria-modal="true"><div className="w-full max-w-[610px] overflow-hidden rounded-2xl bg-white shadow-2xl"><SuccessDialogContent title="Response submitted successfully" description={<>You&apos;ve successfully submitted your response for “{request.id}”</>} titleId="change-request-success-title" closeLabel="Close response confirmation" actionLabel="Back to Applicant page" onClose={onClose} /></div></div>
  }

  if (readOnly) {
    return <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 p-4" role="dialog" aria-modal="true" aria-labelledby="change-request-details-title">
      <div className="flex max-h-[calc(100vh-2rem)] w-full max-w-[730px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-[#ECECEC] px-6 py-5">
          <div className="flex items-center gap-3"><div><div className="flex items-center gap-2"><h2 id="change-request-details-title" className="text-lg font-semibold">{request.id}</h2><span className="rounded border border-[#E7E7E7] px-2 py-1 text-xs text-[#A2A2A2]">{request.detailStatus ?? "Pending"}</span></div><p className="mt-1 text-xs text-[#858585]">{request.stage} <span aria-hidden="true">•</span> {request.date}{request.time ? `, ${request.time}` : ""} <span aria-hidden="true">•</span> {request.requestedBy}</p></div></div>
          <button type="button" aria-label="Close change request details" onClick={onClose} className="rounded-full p-1 text-[#81918E] hover:bg-[#F4F5F5]"><X className="h-5 w-5" /></button>
        </div>
        <div className="min-h-0 overflow-y-auto px-6 py-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2"><div><p className="text-sm text-[#858585]">Change Request Type</p><p className="mt-2 text-sm text-[#252525]">{request.type}</p></div><div><p className="text-sm text-[#858585]">Review Stage</p><p className="mt-2 text-sm text-[#252525]">{request.stage}</p></div><div><p className="text-sm text-[#858585]">Request By</p><p className="mt-2 text-sm text-[#252525]">{request.requestedBy}</p></div><div><p className="text-sm text-[#858585]">Request Date</p><p className="mt-2 text-sm text-[#252525]">{request.date}</p></div></div>
          <div className="mt-6 border-b border-[#ECECEC] pb-6"><p className="text-sm text-[#858585]">Request Detail</p><p className="mt-2 text-sm leading-6 text-[#252525]">{request.details}</p></div>
          <div className="pt-6"><p className="text-sm font-medium text-[#252525]">Response</p><p className="mt-3 rounded-xl border border-[#E7E7E7] bg-[#FCFCFC] p-4 text-sm leading-6 text-[#5D5D5D]">{request.response ?? "No response has been submitted."}</p><p className="mt-4 text-xs text-[#858585]">Added by {request.responseBy ?? companyName} <span aria-hidden="true">•</span> {request.responseDate ?? "Just Now"}</p></div>
        </div>
        <div className="shrink-0 border-t border-[#ECECEC] px-6 py-5"><OnboardingButton variant="plain" label="Close" onClick={onClose} className="my-0 !h-10 !w-full !px-4 !py-2 !text-sm !font-normal !text-[#35645C]" /></div>
      </div>
    </div>
  }

  const continueStep = () => {
    if (step === 1) setStep(2)
    else if (step === 2 && response.trim()) setStep(3)
  }

  const submit = () => {
    if (!response.trim()) return
    onSubmit(request, response.trim())
    setSuccess(true)
  }

  return <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 p-4" role="dialog" aria-modal="true" aria-labelledby="change-request-dialog-title">
    <div className="flex max-h-[calc(100vh-2rem)] w-full max-w-[730px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
      <div className="flex shrink-0 items-center justify-between border-b border-[#ECECEC] px-6 py-5">
        <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E7E7E7] text-[#858585]"><FileText className="h-5 w-5" /></span><div><div className="flex items-center gap-2"><h2 id="change-request-dialog-title" className="text-lg font-semibold">{request.id}</h2><span className="rounded border border-[#E7E7E7] px-2 py-1 text-xs text-[#A2A2A2]">{request.status === "Open" ? "Pending" : "Closed"}</span></div><p className="mt-1 text-xs text-[#858585]">{request.stage} <span aria-hidden="true">•</span> {request.date} {request.time} <span aria-hidden="true">•</span> {request.requestedBy}</p></div></div>
        <button type="button" aria-label="Close change request" onClick={onClose} className="rounded-full p-1 text-[#81918E] hover:bg-[#F4F5F5]"><X className="h-5 w-5" /></button>
      </div>
      <div className="min-h-0 overflow-y-auto px-6 py-6">
        <div className="mb-8 grid grid-cols-3"><div className="relative col-span-3 grid grid-cols-3 before:absolute before:left-[16.66%] before:right-[16.66%] before:top-4 before:h-px before:bg-[#DDE6E4]">{steps.map((label, index) => { const number = index + 1; return <div key={label} className="relative z-10 flex flex-col items-center gap-3"><span className={`flex h-8 w-8 items-center justify-center rounded-full border text-sm ${number <= step ? "border-[#35645C] bg-[#35645C] text-white" : "border-[#DDE6E4] bg-white text-[#858585]"}`}>{number}</span><span className={`text-xs ${number <= step ? "text-[#35645C]" : "text-[#858585]"}`}>{label}</span></div> })}</div></div>
        {step === 1 && <div className="space-y-5"><div><label className="text-sm font-medium">Change Request Type<span className="text-[#D11313]"> *</span></label><div className="mt-2 flex h-12 items-center rounded border border-[#E7E7E7] px-4 text-sm text-[#4E4E4E]">{request.type}</div></div><div><label className="text-sm font-medium">Review Stage<span className="text-[#D11313]"> *</span></label><div className="mt-2 flex h-12 items-center rounded border border-[#E7E7E7] px-4 text-sm text-[#4E4E4E]">{request.stage}</div></div><div><p className="text-sm font-medium">Request Details</p><p className="mt-2 rounded-xl border border-[#E7E7E7] bg-[#FCFCFC] p-4 text-sm leading-6 text-[#5D5D5D]">{request.details}</p><p className="mt-3 text-xs text-[#858585]">Requested by {request.requestedBy} <span aria-hidden="true">•</span> {request.date} {request.time}</p></div></div>}
        {step === 2 && <div><label htmlFor="change-request-response" className="text-sm font-medium">Response<span className="text-[#D11313]"> *</span></label><Textarea id="change-request-response" value={response} onChange={(event) => setResponse(event.target.value)} placeholder="Add a response" className="mt-2 min-h-[140px] resize-none bg-[#FBFBFB]" /></div>}
        {step === 3 && <div><p className="text-sm font-medium">Response</p><p className="mt-2 rounded-xl border border-[#E7E7E7] bg-[#FCFCFC] p-4 text-sm leading-6 text-[#5D5D5D]">{response}</p><p className="mt-4 text-xs text-[#858585]">Added by {companyName} reviewer <span aria-hidden="true">•</span> Just Now</p></div>}
      </div>
      <div className="flex shrink-0 items-center justify-between border-t border-[#ECECEC] px-6 py-5"><OnboardingButton variant="plain" label={step === 1 ? "Cancel" : "Previous"} onClick={() => step === 1 ? onClose() : setStep((value) => (value - 1) as 1 | 2)} className="my-0 !h-10 !w-fit !px-4 !py-2 !text-sm !font-normal" /><OnboardingButton label={step === 3 ? "Submit" : "Continue"} disabled={step === 2 && !response.trim()} onClick={step === 3 ? submit : continueStep} className="my-0 !w-[222px]" /></div>
    </div>
  </div>
}
