"use client"

import { useEffect, useState } from "react"
import { FileText, Info, Upload, X } from "lucide-react"

import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton"
import { Textarea } from "@/components/ui/textarea"
import { useDialogDismiss } from "@/hooks/use-dialog-dismiss"

interface InvestmentMemoDialogProps {
  open: boolean
  defaultTitle: string
  reviewers: string[]
  onClose: () => void
  onSaveDraft: () => void
  onSubmit: (reviewer: string) => void
}

export function InvestmentMemoDialog({ open, defaultTitle, reviewers, onClose, onSaveDraft, onSubmit }: InvestmentMemoDialogProps) {
  const [title, setTitle] = useState(defaultTitle)
  const [memoType, setMemoType] = useState("Upload Document")
  const [fileName, setFileName] = useState("")
  const [reviewer, setReviewer] = useState("")
  const [rationale, setRationale] = useState("")
  const [reviewSummary, setReviewSummary] = useState("")
  const [keyFindings, setKeyFindings] = useState("")
  const [identifiedRisks, setIdentifiedRisks] = useState("")
  const [supportingEvidence, setSupportingEvidence] = useState("")
  const { handleBackdropClick } = useDialogDismiss({ open, onDismiss: onClose })

  useEffect(() => {
    if (!open) return
    setTitle(defaultTitle)
    setMemoType("Upload Document")
    setFileName("")
    setReviewer("")
    setRationale("")
    setReviewSummary("")
    setKeyFindings("")
    setIdentifiedRisks("")
    setSupportingEvidence("")
  }, [defaultTitle, open])

  if (!open) return null

  const canSubmit = Boolean(title.trim() && reviewer && rationale.trim() && (memoType === "Upload Document" ? fileName : reviewSummary.trim() && keyFindings.trim() && identifiedRisks.trim() && supportingEvidence.trim()))

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 p-4" role="dialog" aria-modal="true" aria-labelledby="investment-memo-title" onClick={handleBackdropClick}>
      <div className="flex max-h-[calc(100vh-2rem)] w-full max-w-[800px] flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-[#ECECEC] px-6 py-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E7E7E7] text-[#858585]"><FileText className="h-5 w-5" /></span>
            <h2 id="investment-memo-title" className="text-lg font-medium">Investment Memo</h2>
          </div>
          <button type="button" aria-label="Close Investment Memo" onClick={onClose} className="rounded-full p-1 text-[#81918E] hover:bg-[#F4F5F5]"><X className="h-5 w-5" /></button>
        </div>

        <div className="min-h-0 overflow-y-auto px-6 py-6">
          <div className="space-y-5">
            <label className="block text-sm font-medium" htmlFor="memo-title">Memo Title <span className="text-[#D11313]">*</span>
              <input id="memo-title" value={title} onChange={(event) => setTitle(event.target.value)} className="mt-2 h-12 w-full rounded border border-[#E7E7E7] px-4 text-sm outline-none focus:border-[#35645C] focus:ring-1 focus:ring-[#35645C]" />
            </label>

            <label className="block text-sm font-medium" htmlFor="memo-type">Memo type <span className="text-[#D11313]">*</span>
              <select id="memo-type" value={memoType} onChange={(event) => setMemoType(event.target.value)} className="mt-2 h-12 w-full rounded border border-[#E7E7E7] bg-white px-4 text-sm outline-none focus:border-[#35645C] focus:ring-1 focus:ring-[#35645C]"><option>Upload Document</option><option>Template</option></select>
            </label>

            {memoType === "Upload Document" && <div>
              <label className="block text-sm font-medium" htmlFor="memo-file">Add file <span className="text-[#D11313]">*</span></label>
              <label htmlFor="memo-file" className="mt-2 flex min-h-[178px] cursor-pointer flex-col items-center justify-center rounded border border-dashed border-[#A8A8A8] px-5 text-center text-sm text-[#5D5D5D] hover:bg-[#FBFCF9]">
                <input id="memo-file" type="file" accept=".pdf,.ppt,.pptx,application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation" className="sr-only" onChange={(event) => setFileName(event.target.files?.[0]?.name ?? "")} />
                {fileName ? <><FileText className="h-6 w-6 text-[#35645C]" /><span className="mt-2 font-medium">{fileName}</span><span className="mt-1 text-xs text-[#858585]">Click to replace file</span></> : <><Upload className="h-5 w-5 text-[#858585]" /><span className="mt-3">Click here to upload, or drag and drop files (PDF and PowerPoint (PPT, PPTX) up to 25MB are supported)</span></>}
              </label>
              <p className="mt-2 flex items-center gap-2 rounded border border-[#BBD5F6] bg-[#EFF6FF] px-3 py-2 text-xs text-[#3476C5]"><Info className="h-4 w-4" />Mandatory. PDF or PowerPoint, maximum 25 MB.</p>
            </div>}

            {memoType === "Template" && <div className="space-y-5">
              <label className="block text-sm font-medium" htmlFor="memo-review-summary">Review Summary <span className="text-[#D11313]">*</span>
                <Textarea id="memo-review-summary" value={reviewSummary} onChange={(event) => setReviewSummary(event.target.value)} placeholder="Add review summary" className="mt-2 min-h-[112px] resize-none" />
              </label>
              <label className="block text-sm font-medium" htmlFor="memo-key-findings">Key Finding <span className="text-[#D11313]">*</span>
                <Textarea id="memo-key-findings" value={keyFindings} onChange={(event) => setKeyFindings(event.target.value)} placeholder="Add key findings" className="mt-2 min-h-[112px] resize-none" />
              </label>
              <label className="block text-sm font-medium" htmlFor="memo-identified-risks">Identified Risks <span className="text-[#D11313]">*</span>
                <Textarea id="memo-identified-risks" value={identifiedRisks} onChange={(event) => setIdentifiedRisks(event.target.value)} placeholder="Add identified risks" className="mt-2 min-h-[112px] resize-none" />
              </label>
              <label className="block text-sm font-medium" htmlFor="memo-supporting-evidence">Supporting Evidence <span className="text-[#D11313]">*</span>
                <Textarea id="memo-supporting-evidence" value={supportingEvidence} onChange={(event) => setSupportingEvidence(event.target.value)} placeholder="Add supportive findings" className="mt-2 min-h-[112px] resize-none" />
              </label>
            </div>}

            <div className="border-t border-[#EEEEEE] pt-5">
              <label className="block text-sm font-medium" htmlFor="memo-reviewer">Reviewer Recommendation <span className="text-[#D11313]">*</span>
                <select id="memo-reviewer" value={reviewer} onChange={(event) => setReviewer(event.target.value)} className="mt-2 h-12 w-full rounded border border-[#E7E7E7] bg-white px-4 text-sm outline-none focus:border-[#35645C] focus:ring-1 focus:ring-[#35645C]"><option value="">Select reviewer recommendation</option>{reviewers.map((item) => <option key={item}>{item}</option>)}</select>
              </label>
              <label className="mt-5 block text-sm font-medium" htmlFor="memo-rationale">Decision Rationale <span className="text-[#D11313]">*</span>
                <Textarea id="memo-rationale" value={rationale} onChange={(event) => setRationale(event.target.value)} placeholder="Add decision rationale" className="mt-2 min-h-[126px] resize-none" />
              </label>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-[#ECECEC] px-6 py-5">
          <OnboardingButton variant="plain" label="Cancel" onClick={onClose} className="my-0 !h-12 !min-w-[120px] !flex-1 !px-4 !py-2 !text-sm !font-normal" />
          <OnboardingButton variant="plain" label="Save Draft" onClick={onSaveDraft} className="my-0 !h-12 !min-w-[180px] !flex-1 !px-4 !py-2 !text-sm !font-normal" />
          <OnboardingButton label="Submit Memo" disabled={!canSubmit} onClick={() => onSubmit(reviewer)} className="my-0 !h-12 !min-w-[180px] !flex-1 !px-4 !py-2 !text-sm !font-normal" />
        </div>
      </div>
    </div>
  )
}
