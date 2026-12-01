"use client"

import { useEffect, useState } from "react"
import { CheckCircle2, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

export type DecisionType = "reject" | "information" | "preapprove"

interface DecisionDialogProps {
  type: DecisionType | null
  companyName: string
  registrationNumber: string
  onClose: () => void
  onConfirm: (note: string) => void
}

const copy: Record<DecisionType, { title: string; heading: string; description: string; action: string; placeholder: string }> = {
  reject: { title: "Reject Application", heading: "Reject Application?", description: "This application will be marked as rejected and the applicant will be notified.", action: "Confirm Rejection", placeholder: "Explain the reason for rejection..." },
  information: { title: "Request Additional Information", heading: "Request Additional Information", description: "The applicant will be notified to provide the information required to continue screening.", action: "Send Request", placeholder: "Describe the information or documents required..." },
  preapprove: { title: "Pre-approve Company?", heading: "Pre-Approve Company?", description: "Are you sure you want to pre-approve this company? This will allow the company to proceed with creating a fundraising application.", action: "Confirm Pre-Approval", placeholder: "Visible only to authorized administrators and reviewers" },
}

export function DecisionDialog({ type, companyName, registrationNumber, onClose, onConfirm }: DecisionDialogProps) {
  const [note, setNote] = useState("")
  useEffect(() => setNote(""), [type])
  if (!type) return null
  const content = copy[type]
  return <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4" role="dialog" aria-modal="true" aria-labelledby="decision-dialog-title"><div className="w-full max-w-[610px] overflow-hidden rounded-2xl bg-white shadow-2xl"><div className="flex items-center justify-between border-b border-[#ECECEC] px-6 py-5"><div className="flex items-center gap-3"><span className={`flex h-9 w-9 items-center justify-center rounded-full ${type === "preapprove" ? "bg-[#E6F7E3] text-[#48AF3A]" : "bg-[#FFF2F2] text-[#D11313]"}`}>{type === "preapprove" ? <CheckCircle2 className="h-5 w-5" /> : <span className="text-xl">!</span>}</span><h2 id="decision-dialog-title" className="text-lg font-semibold">{content.title}</h2></div><button type="button" aria-label={`Close ${content.title}`} onClick={onClose} className="rounded-full p-1 text-[#81918E] hover:bg-[#F4F5F5]"><X className="h-5 w-5" /></button></div><div className="space-y-5 px-6 py-6"><div><h3 className="text-base font-medium">{content.heading}</h3><p className="mt-2 text-sm leading-6 text-[#5F5F5F]">{content.description}</p></div><div className="rounded-xl border border-[#E7E7E7] p-4 text-sm"><div className="flex justify-between gap-4 border-b border-[#EEEEEE] pb-3"><span className="text-[#5F5F5F]">Company Name</span><span className="font-medium">{companyName}</span></div><div className="flex justify-between gap-4 pt-3"><span className="text-[#5F5F5F]">Registration Number</span><span className="font-medium">{registrationNumber}</span></div></div><div><label htmlFor="decision-note" className="text-sm font-medium">Internal Notes (Visible to reviewers only)<span className="text-[#D11313]">*</span></label><Textarea id="decision-note" value={note} onChange={(event) => setNote(event.target.value)} placeholder={content.placeholder} className="mt-2 min-h-[105px] resize-none bg-[#FBFBFB]" /></div></div><div className="flex flex-col-reverse gap-3 border-t border-[#ECECEC] px-6 py-5 sm:flex-row sm:justify-end"><Button type="button" variant="outline" onClick={onClose} className="border-[#BDBDBD]">Cancel</Button><Button type="button" disabled={!note.trim()} onClick={() => onConfirm(note.trim())} className={type === "reject" ? "bg-[#D11313] hover:bg-[#B30D0D]" : "bg-[#064338] hover:bg-[#05352D]"}>{content.action}</Button></div></div></div>
}
