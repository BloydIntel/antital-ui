"use client"

import { useEffect, useRef, useState } from "react"
import { CheckCircle2, ChevronDown, FileText, RotateCcw, X } from "lucide-react"

import type { FundraiserDocument } from "@/components/fundraiser-management/types"
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton"
import { Textarea } from "@/components/ui/textarea"
import { SuccessDialogContent } from "@/components/fundraiser-management/molecules/SuccessDialogContent"
import { useDialogDismiss } from "@/hooks/use-dialog-dismiss"

export type DecisionType = "reject" | "information" | "replacement" | "preapprove" | "reassess"

export interface DecisionConfirmPayload {
  note: string
  applicantMessage?: string
}

interface DecisionDialogProps {
  type: DecisionType | null
  companyName: string
  registrationNumber: string
  documents?: FundraiserDocument[]
  successActionLabel?: string
  onClose: () => void
  onConfirm: (payload: DecisionConfirmPayload | string) => void | Promise<void>
}

const copy: Record<DecisionType, { title: string; heading: string; description: string; action: string; placeholder: string }> = {
  reject: { title: "Reject Company", heading: "Reject Company?", description: "The applicant will receive the applicant-facing reason. Internal notes are kept separately and never shared.", action: "Confirm Rejection", placeholder: "Visible only to authorized administrators and reviewers" },
  information: { title: "Request Additional Information", heading: "Request Additional Information", description: "The applicant will be notified to provide the information required to continue screening.", action: "Send Request", placeholder: "Describe the information or documents required..." },
  replacement: { title: "Request Changes", heading: "", description: "", action: "Send Request", placeholder: "Visible only to authorized administrators and reviewers" },
  preapprove: { title: "Pre-approve Company?", heading: "Pre-Approve Company?", description: "Are you sure you want to pre-approve this company? This will allow the company to proceed with creating a fundraising application.", action: "Confirm Pre-Approval", placeholder: "Visible only to authorized administrators and reviewers" },
  reassess: { title: "Reassess Screening", heading: "Reassess Screening?", description: "Re-open this application for screening. Provide a clear reason for reassessing the decision.", action: "Confirm Reassessment", placeholder: "Explain why this application requires reassessment..." },
}

export function DecisionDialog({ type, companyName, registrationNumber, documents = [], successActionLabel, onClose, onConfirm }: DecisionDialogProps) {
  const [note, setNote] = useState("")
  const [applicantMessage, setApplicantMessage] = useState("")
  const [requestedDocumentId, setRequestedDocumentId] = useState("")
  const [correction, setCorrection] = useState("")
  const [reason, setReason] = useState("")
  const [instruction, setInstruction] = useState("")
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submittedDocumentName, setSubmittedDocumentName] = useState("")
  const isInformation = type === "information"
  const isReplacement = type === "replacement"
  const isReject = type === "reject"
  const isReassess = type === "reassess"
  const isRequestForm = isInformation || isReplacement
  const selectedDocument = documents.find((document) => document.id === requestedDocumentId) ?? documents[0]
  const previousType = useRef<DecisionType | null>(null)

  useEffect(() => {
    if (previousType.current === type) return
    previousType.current = type
    setNote("")
    setApplicantMessage("")
    setCorrection("")
    setReason("")
    setInstruction("")
    setRequestedDocumentId(documents[0]?.id ?? "")
    setSuccess(false)
    setError(null)
    setSubmittedDocumentName("")
  }, [documents, type])

  const hasUnsavedChanges = !success && Boolean(note.trim() || applicantMessage.trim() || correction.trim() || reason.trim() || instruction.trim())
  const dismiss = () => {
    if (hasUnsavedChanges && !window.confirm("Discard your unsaved request?")) return
    onClose()
  }
  const { handleBackdropClick } = useDialogDismiss({ open: Boolean(type), onDismiss: dismiss })

  if (!type) return null

  const content = copy[type]
  const replacementDocumentName = selectedDocument?.name === "Memorandum Articles"
    ? "Memorandum and Articles of Association"
    : selectedDocument?.name ?? ""
  const canSubmit = isRequestForm
    ? Boolean((!isReplacement || correction.trim()) && reason.trim() && instruction.trim() && note.trim())
    : isReject
      ? Boolean(applicantMessage.trim() && note.trim())
      : Boolean(note.trim())

 const handleConfirm = async () => {
    if (!canSubmit) return
    setError(null)

    try {
      if (isRequestForm) {
        if (!selectedDocument) return
        const documentName = isReplacement && selectedDocument.name === "Memorandum Articles"
          ? "Memorandum and Articles of Association"
          : selectedDocument.name
        await onConfirm([
          `Document: ${documentName}`,
          ...(isReplacement ? [`What needs to be corrected: ${correction.trim()}`, `Reason: ${reason.trim()}`] : []),
          ...(!isReplacement ? [`Reason: ${reason.trim()}`] : []),
          `Instruction: ${instruction.trim()}`,
          `Internal notes: ${note.trim()}`,
        ].join("\n"))
        setSubmittedDocumentName(documentName)
      } else if (isReject) {
        await onConfirm({
          note: note.trim(),
          applicantMessage: applicantMessage.trim(),
        })
      } else {
        await onConfirm({
          note: note.trim(),
        })
      }
      setSuccess(true)
    } catch {
      setError("We couldn't submit this action. Please review the application state and try again.")
    }
  }

const headerIcon = isRequestForm
    ? <FileText className="h-5 w-5" />
    : type === "preapprove"
      ? <CheckCircle2 className="h-5 w-5" />
      : isReassess
        ? <RotateCcw className="h-5 w-5" />
        : <X className="h-5 w-5" />
  const headerIconClass = isRequestForm
    ? "border border-[#E6E6E6] bg-white text-[#8B8B8B]"
    : type === "preapprove"
      ? "bg-[#E6F7E3] text-[#48AF3A]"
      : isReassess
        ? "bg-[#F3F4F6] text-[#35645C]"
        : "bg-[#FFD2D3] text-[#D4001A]"

  if (success && isRequestForm) {
    return (
      <div
        className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="request-success-title"
        onClick={handleBackdropClick}
      >
        <div className="w-full max-w-[480px] overflow-hidden rounded-2xl bg-white shadow-2xl">
          <SuccessDialogContent
            title={isReplacement ? "Changes Requested Successfully" : "Sent to Fundraiser"}
            titleId="request-success-title"
            description={isReplacement ? <>You&apos;ve successfully requested changes for “{submittedDocumentName}” document</> : <>A request has been submitted for the creation of a new “{submittedDocumentName}” document.</>}
            closeLabel="Close request confirmation"
            actionLabel={successActionLabel ?? `Back to ${companyName}`}
            onClose={onClose}
          />
        </div>
      </div>
    )
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="decision-dialog-title"
      onClick={handleBackdropClick}
    >
      <div className={`flex w-full max-w-[610px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ${isRequestForm ? "max-h-[calc(100vh-2rem)]" : ""}`}>
        <div className="flex shrink-0 items-center justify-between border-b border-[#ECECEC] px-6 py-5">
          <div className="flex items-center gap-3">
            <span className={`flex h-9 w-9 items-center justify-center rounded-full ${headerIconClass}`}>
              {headerIcon}
            </span>
            <h2 id="decision-dialog-title" className="text-lg font-semibold">
              {content.title}
            </h2>
          </div>
          <button
            type="button"
            aria-label={`Close ${content.title}`}
            onClick={dismiss}
            className="rounded-full p-1 text-[#81918E] hover:bg-[#F4F5F5] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isRequestForm ? (
          <div className="min-h-0 space-y-5 overflow-y-auto px-6 py-6">
            {isReplacement && <p className="text-base leading-6 text-[#858585]">
              Ask the fundraiser for a new version of <span className="font-medium text-[#252525]">{replacementDocumentName}</span>. The current version is kept in the document history.
            </p>}

            {isInformation && <div>
              <div className="mb-5 flex items-center gap-3 rounded-lg border border-[#E7E7E7] p-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F0F1F1] text-sm font-medium text-[#5D5D5D]">{companyName.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#252525]">{companyName}</p>
                  <p className="mt-1 text-xs text-[#858585]">{registrationNumber} <span aria-hidden="true">•</span> {selectedDocument?.fileType?.toUpperCase() || "PDF"} <span aria-hidden="true">•</span> {selectedDocument?.size || "4.2 MB"} <span aria-hidden="true">•</span> Uploaded {selectedDocument?.uploadedAt || "Nov 01, 2026"}</p>
                </div>
              </div>
              <label htmlFor="requested-document" className="text-sm font-medium">
                Requested Information / Document<span className="text-[#D11313]">*</span>
              </label>
              <div className="relative mt-2">
                <select
                  id="requested-document"
                  value={requestedDocumentId}
                  onChange={(event) => setRequestedDocumentId(event.target.value)}
                  className="h-12 w-full appearance-none rounded border border-[#E7E7E7] bg-white px-4 pr-10 text-sm text-[#4E4E4E] outline-none focus:border-[#35645C] focus:ring-1 focus:ring-[#35645C]"
                >
                  {documents.length > 0 ? documents.map((document) => (
                    <option key={document.id} value={document.id}>
                      {document.name}
                    </option>
                  )) : <option value="">No submitted documents available</option>}
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4E4E4E]" />
              </div>
            </div>}

            {isReplacement && <div>
              <label htmlFor="request-correction" className="text-sm font-medium">
                What needs to be corrected?<span className="text-[#D11313]">*</span>
              </label>
              <Textarea
                id="request-correction"
                value={correction}
                onChange={(event) => setCorrection(event.target.value)}
                placeholder="eg. missing page"
                className="mt-2 min-h-[126px] resize-none bg-[#FBFBFB]"
              />
            </div>}

            <div>
              <label htmlFor="request-reason" className="text-sm font-medium">
                {isReplacement ? "Reason" : "Reason for Request"}<span className="text-[#D11313]">*</span>
              </label>
              <Textarea
                id="request-reason"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder={isReplacement ? "Why the current version can’t be accepted" : "Why this is needed"}
                className="mt-2 min-h-[126px] resize-none bg-[#FBFBFB]"
              />
            </div>

            <div>
              <label htmlFor="request-instruction" className="text-sm font-medium">
                Instruction to Applicant<span className="text-[#D11313]">*</span>
              </label>
              <Textarea
                id="request-instruction"
                value={instruction}
                onChange={(event) => setInstruction(event.target.value)}
                placeholder="what the applicant should do"
                className="mt-2 min-h-[126px] resize-none bg-[#FBFBFB]"
              />
            </div>

            <div>
              <label htmlFor="decision-note" className="text-sm font-medium">
                Internal Notes (Visible to reviewers only)<span className="text-[#D11313]">*</span>
              </label>
              <Textarea
                id="decision-note"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Visible only to authorized administrators and reviewers"
                className="mt-2 min-h-[84px] resize-none bg-[#FBFBFB]"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-5 px-6 py-6">
            <div>
              <h3 className="text-base font-medium">{content.heading}</h3>
              <p className="mt-2 text-sm leading-6 text-[#5F5F5F]">{content.description}</p>
            </div>
            <div className="rounded-xl border border-[#E7E7E7] p-4 text-sm">
              <div className="flex justify-between gap-4 border-b border-[#EEEEEE] pb-3">
                <span className="text-[#5F5F5F]">Company Name</span>
                <span className="font-medium">{companyName}</span>
              </div>
              <div className="flex justify-between gap-4 pt-3">
                <span className="text-[#5F5F5F]">Registration Number</span>
                <span className="font-medium">{registrationNumber}</span>
              </div>
            </div>

            {isReject && (
              <div>
                <label htmlFor="applicant-rejection-reason" className="text-sm font-medium">
                  Rejection Reason (Applicant-facing)<span className="text-[#D11313]">*</span>
                </label>
                <Textarea
                  id="applicant-rejection-reason"
                  value={applicantMessage}
                  onChange={(event) => setApplicantMessage(event.target.value)}
                  placeholder="Explain the decision to the applicant"
                  className="mt-2 min-h-[100px] resize-none bg-[#FBFBFB]"
                />
              </div>
            )}

            <div>
              <label htmlFor="decision-note" className="text-sm font-medium">
                {isReassess ? "Reassessment Reason" : "Internal Notes (Visible to reviewers only)"}<span className="text-[#D11313]">*</span>
              </label>
              <Textarea
                id="decision-note"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder={content.placeholder}
                className="mt-2 min-h-[105px] resize-none bg-[#FBFBFB]"
              />
            </div>
          </div>
        )}

        <div
          className={`flex shrink-0 border-t border-[#ECECEC] px-6 py-5 ${
            type === "reject"
              ? "flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              : "flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end"
          }`}
        >
          {error && (
            <p role="alert" className="text-xs text-[#D11313] sm:mr-auto">
              {error}
            </p>
          )}

          {type === "reject" ? (
            <div
              className={`flex flex-col-reverse gap-3 sm:flex-row sm:items-center ${
                error ? "sm:w-auto sm:shrink-0" : "w-full"
              }`}
            >
              <OnboardingButton
                variant="plain"
                label="Cancel"
                onClick={dismiss}
                className="my-0 !h-10 !w-full !px-4 !py-2 !text-sm !font-normal sm:!w-auto sm:flex-1"
              />
              <OnboardingButton
                variant="plain"
                label={content.action}
                disabled={!canSubmit}
                onClick={handleConfirm}
                className="my-0 !h-10 !w-full !border-[#D11313] !bg-[#D11313] !px-4 !py-2 !text-sm !font-normal !text-white hover:!bg-[#B30D0D] sm:!w-auto sm:flex-1"
              />
            </div>
          ) : (
            <>
              <OnboardingButton
                variant="plain"
                label="Cancel"
                onClick={dismiss}
                className="my-0 !h-10 sm:w-fit !px-4 !py-2 !text-sm !font-normal"
              />
              <OnboardingButton
                variant="solid"
                label={content.action}
                disabled={!canSubmit}
                onClick={handleConfirm}
                className="my-0 !h-10 sm:w-fit !px-4 !py-2 !text-sm !font-normal"
              />
            </>
          )}
        </div>
      </div>
    </div>
  )
}