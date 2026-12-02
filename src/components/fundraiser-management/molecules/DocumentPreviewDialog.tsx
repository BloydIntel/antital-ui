"use client"

import { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { FileText, LockKeyhole, Play, X } from "lucide-react"
import Image from "next/image"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { SuccessDialogContent } from "@/components/fundraiser-management/molecules/SuccessDialogContent"
import type { FundraiserDocument } from "@/components/fundraiser-management/types"
import { useDialogDismiss } from "@/hooks/use-dialog-dismiss"

const PdfReader = dynamic(() => import("./PdfReader").then((module) => module.PdfReader), { ssr: false })

interface DocumentPreviewDialogProps {
  document: FundraiserDocument | null
  mode: "preview" | "review"
  onClose: () => void
  onReviewed: (document: FundraiserDocument, note: string, replacementRequested?: boolean) => void
}
function VideoCanvas({ fileName }: { fileName: string }) {
  const [playing, setPlaying] = useState(false)

  return <div className="relative flex min-h-[260px] items-center justify-center overflow-hidden rounded-xl bg-[#202020] text-white"><p className="absolute left-4 top-4 text-xs text-white/80">{fileName}</p><button type="button" aria-label={playing ? "Pause product demo" : "Play product demo"} onClick={() => setPlaying((value) => !value)} className="flex h-20 w-20 items-center justify-center rounded-full bg-white/70 text-[#35645C] transition hover:bg-white">{playing ? <span className="text-sm font-semibold">Pause</span> : <Play className="ml-1 h-8 w-8 fill-current" />}</button><div className="absolute bottom-5 left-5 right-5 h-2 rounded-full bg-[#8DA91B]"><span className={`block h-full rounded-full bg-[#D6E55A] transition-all ${playing ? "w-2/3" : "w-1/3"}`} /></div></div>
}

function DocumentCanvas({ document }: { document: FundraiserDocument }) {
  if (document.kind === "identity") {
    return <div className="flex min-h-[355px] w-full items-center justify-center rounded-xl border border-[#E8E8E8] bg-white p-5"><Image src="/admin-investor-profile/identityCardMockup.png" alt="Identification document" width={708} height={404} className="h-auto w-full max-w-[506px] rounded-lg object-contain" /></div>
  }
  if (document.kind === "video") return <VideoCanvas fileName={document.fileName} />
  if (document.kind === "pdf" && document.previewUrl) return <PdfReader documentName={document.name} source={document.previewUrl} />
  return <div className="flex min-h-[300px] items-center justify-center overflow-hidden rounded-xl border border-[#E8E8E8] bg-[#FAFAFA] p-6"><div className="relative aspect-[3/4] w-full max-w-[245px] overflow-hidden rounded-md border border-[#D5E2DA] bg-white p-5 shadow-sm"><div className="absolute inset-x-0 top-0 h-3 bg-[#86D5A1]" /><div className="mx-auto mt-2 flex h-10 w-10 items-center justify-center rounded-full bg-[#76C99A] text-[10px] font-semibold text-white">CAC</div><p className="mt-4 text-center text-[9px] font-semibold uppercase text-[#3F4E48]">Federal Republic of Nigeria</p><p className="mt-5 text-center text-[10px] font-bold uppercase text-[#2D3C36]">Certificate of Incorporation</p><div className="mt-6 space-y-2 text-[8px] text-[#68756F]"><div className="h-2 rounded bg-[#EFF4F0]" /><div className="h-2 w-4/5 rounded bg-[#EFF4F0]" /><div className="h-2 rounded bg-[#EFF4F0]" /><div className="mt-8 h-12 rounded border border-dashed border-[#B3D8C1]" /></div><div className="absolute inset-x-0 bottom-0 h-3 bg-[#86D5A1]" /></div></div>
}


function Stepper({ step, documentName }: { step: number; documentName: string }) {
  const steps = [documentName, "Comments", "Confirm"]
  return <div className="mb-7 grid grid-cols-3 gap-2" aria-label="Review progress">{steps.map((label, index) => { const number = index + 1; const active = number <= step; return <div key={label} className="relative text-center">{index < steps.length - 1 && <span className={`absolute left-1/2 top-4 h-px w-full ${number < step ? "bg-[#35645C]" : "bg-[#E7E7E7]"}`} />}<span className={`relative z-10 mx-auto flex h-8 w-8 items-center justify-center rounded-full text-xs ${active ? "bg-[#35645C] text-white" : "border border-[#E2E2E2] bg-white text-[#858585]"}`}>{number}</span><span className={`mt-2 block text-[11px] ${active ? "text-[#35645C]" : "text-[#858585]"}`}>{label}</span></div> })}</div>
}

export function DocumentPreviewDialog({ document, mode, onClose, onReviewed }: DocumentPreviewDialogProps) {
  const [step, setStep] = useState(1)
  const [note, setNote] = useState("")
  const [replacementRequested, setReplacementRequested] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => { if (document) { setStep(1); setNote(""); setReplacementRequested(false); setSuccess(false) } }, [document])
  const hasUnsavedReviewNote = !success && mode === "review" && step > 1 && note.trim().length > 0
  const dismiss = () => {
    if (hasUnsavedReviewNote && !window.confirm("Discard your unsaved review note?")) return

    onClose()
  }
  const { handleBackdropClick } = useDialogDismiss({ open: Boolean(document), onDismiss: dismiss })
  if (!document) return null

  const isReview = mode === "review"
  const isIdentityPreview = !isReview && document.kind === "identity"
  const title = replacementRequested ? "Request Replacement" : document.name
  const metadata = isIdentityPreview
    ? "Funke Adeyemi · restricted KYC document · access logged"
    : `Techhub Solutions · RC-37638 · ${document.fileType} · ${document.size} · Uploaded ${document.uploadedAt}`
  const completeReview = () => { if (!note.trim()) return; onReviewed(document, note.trim(), replacementRequested); setSuccess(true) }
  const closeOrGoPrevious = () => { if (step === 1) dismiss(); else setStep((currentStep) => currentStep - 1) }
  const dialogWidth = success ? "max-w-[480px]" : isIdentityPreview ? "max-w-[640px]" : "max-w-[720px]"
  const successTitle = replacementRequested ? "Replacement Requested successfully" : "Document Marked as Reviewed successfully"
  const successDescription = replacementRequested
    ? <>A replacement has been requested for “{document.name}” document</>
    : <>You&apos;ve successfully Reviewed “{document.name}” document</>

  return <div className={`fixed inset-0 z-[80] flex items-center justify-center p-4 ${isIdentityPreview ? "bg-black/40" : "bg-black/55"}`} role="dialog" aria-modal="true" aria-labelledby={success ? "document-success-title" : "document-dialog-title"} onClick={handleBackdropClick}><div className={`flex max-h-[92vh] w-full ${dialogWidth} flex-col overflow-hidden rounded-2xl bg-white shadow-2xl`}>{success ? <SuccessDialogContent title={successTitle} titleId="document-success-title" description={successDescription} closeLabel="Close document dialog" actionLabel="Back to Techhub Solutions" onClose={dismiss} /> : <><div className="flex items-start justify-between border-b border-[#ECECEC] px-6 py-5"><div className="flex gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E6E6E6] text-[#8B8B8B]"><FileText className="h-5 w-5" /></span><div><div className="flex flex-wrap items-center gap-2"><h2 id="document-dialog-title" className="text-lg font-semibold text-[#171717]">{title}</h2>{isReview && !replacementRequested && <span className="rounded border border-[#F0B53B] px-2 py-1 text-[10px] text-[#EAA72C]">Pending Review</span>}</div><p className="mt-1 text-xs text-[#8A8A8A]">{metadata}</p></div></div><button type="button" aria-label="Close document dialog" onClick={dismiss} className="rounded-full p-1 text-[#859493] hover:bg-[#F4F5F5]"><X className="h-5 w-5" /></button></div><div className="overflow-y-auto px-6 py-6">{isIdentityPreview && <div className="mb-5 flex items-start gap-2 rounded-lg border border-[#F4D69B] bg-[#FFF7E5] p-3 text-xs text-[#8A651C]"><LockKeyhole className="mt-0.5 h-4 w-4 shrink-0" />Sensitive KYC document. This view is recorded in the audit trail and never appears on investor pages.</div>}{isReview && <Stepper step={step} documentName={replacementRequested ? "Request Replacement" : document.name} />}{!isReview || step === 1 ? <>{isReview && <p className="mb-3 text-sm font-medium text-[#171717]">{document.kind === "video" ? "Demo_MP4 Preview" : "PDF Preview"}</p>}<DocumentCanvas document={document} />{!isReview && document.kind !== "identity" && <p className="mt-3 text-xs text-[#858585]">Mock preview · {document.fileName}</p>}</> : step === 2 ? <div><label htmlFor="review-notes" className="text-sm font-medium text-[#171717]">Internal Notes (Visible to reviewers only)<span className="text-[#D11313]">*</span></label><Textarea id="review-notes" value={note} onChange={(event) => setNote(event.target.value)} placeholder={replacementRequested ? "Explain what needs to be replaced..." : "Add Internal Notes"} className="mt-3 min-h-[150px] resize-none bg-[#FBFBFB]" />{!note.trim() && <p className="mt-2 text-xs text-[#A36F14]">Add a short note before continuing.</p>}</div> : <div><p className="text-sm text-[#858585]">Check the summary below before finalizing your decision.</p><div className="mt-5 flex items-center justify-between rounded-xl border border-[#E7E7E7] p-4"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E7E7E7]"><FileText className="h-4 w-4 text-[#858585]" /></span><div><p className="text-sm font-medium">{document.name}</p><p className="text-xs text-[#8A8A8A]">Techhub Solutions · RC-37638 · Reviewed just now</p></div></div><button type="button" onClick={() => setStep(1)} className="text-sm font-medium text-[#4282D5]">View {document.kind === "video" ? "Video" : "Document"}</button></div><div className="mt-5"><p className="text-sm font-medium">Internal Notes <button type="button" onClick={() => setStep(2)} className="float-right text-xs text-[#8DA91B]">Edit</button></p><p className="mt-2 rounded-xl border border-[#E7E7E7] bg-[#FCFCFC] p-4 text-sm leading-6 text-[#5D5D5D]">{note}</p><div className="mt-3 flex items-center gap-2 text-xs text-[#858585]"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E7E7E7] text-[10px] font-medium text-[#5F5F5F]">TA</span><span>Added by Temi Adisa <span className="mx-1">•</span> Just Now</span></div></div></div>}</div><div className="flex flex-col-reverse gap-3 border-t border-[#ECECEC] px-6 py-5 sm:flex-row sm:items-center sm:justify-between"><Button type="button" variant="outline" onClick={closeOrGoPrevious} className={isIdentityPreview ? "w-full border-[#E3E3E3]" : "border-[#E3E3E3]"}>{isIdentityPreview ? "Close" : step === 1 ? "Cancel" : "Previous"}</Button>{isReview && step === 1 && <Button type="button" variant="outline" onClick={() => { setReplacementRequested(true); setStep(2) }} className="border-[#9C9C9C] sm:ml-auto">Request Replacement</Button>}{isReview && step === 1 && <Button type="button" onClick={() => setStep(2)} className="bg-[#35645C] hover:bg-[#2B514A]">Mark as Reviewed</Button>}{isReview && step === 2 && <Button type="button" disabled={!note.trim()} onClick={() => setStep(3)} className="bg-[#35645C] hover:bg-[#2B514A]">Next</Button>}{isReview && step === 3 && <Button type="button" onClick={completeReview} className="bg-[#35645C] hover:bg-[#2B514A]">{replacementRequested ? "Confirm Replacement Request" : "Confirm Review"}</Button>}</div></>}</div></div>
}
