"use client"

import { FileText, X } from "lucide-react"

import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton"

export interface DocumentRequestViewItem {
  document: string
  reason: string
}

export interface DocumentRequestViewData {
  title: string
  status: string
  companyName: string
  registrationNumber: string
  fileType: string
  size: string
  submittedAt: string
  requestedDocuments: DocumentRequestViewItem[]
  internalNotes: string
  reviewerName: string
  reviewedAt: string
}

interface DocumentRequestViewDialogProps {
  open: boolean
  request: DocumentRequestViewData | null
  onClose: () => void
  onInitiateRequest?: () => void
}

export function DocumentRequestViewDialog({
  open,
  request,
  onClose,
  onInitiateRequest,
}: DocumentRequestViewDialogProps) {
  if (!open || !request) return null

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="document-request-view-title"
    >
      <div className="flex max-h-[calc(100vh-2rem)] w-full max-w-[730px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-[#ECECEC] px-6 py-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E7E7E7] text-[#858585]">
              <FileText className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="document-request-view-title" className="text-lg font-semibold text-[#252525]">
                  {request.title}
                </h2>
                <span className="rounded border border-[#B7E6B5] px-2 py-1 text-xs text-[#2E9B2B]">
                  {request.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#858585]">
                {request.companyName} <span aria-hidden="true">•</span> {request.registrationNumber} <span aria-hidden="true">•</span> {request.fileType} <span aria-hidden="true">•</span> {request.size} <span aria-hidden="true">•</span> Submitted {request.submittedAt}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close document request details"
            onClick={onClose}
            className="shrink-0 rounded-full p-1 text-[#81918E] hover:bg-[#F4F5F5]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 overflow-y-auto px-6 py-6">
          <div className="space-y-6">
            {request.requestedDocuments.map((item, index) => (
              <div key={`${item.document}-${index}`} className="border-b border-[#ECECEC] pb-6 last:border-b-0">
                <div>
                  <p className="text-sm font-medium text-[#252525]">Requested Document {index + 1}</p>
                  <div className="mt-3 rounded-xl border border-[#E7E7E7] bg-[#FCFCFC] px-4 py-3 text-sm text-[#5D5D5D]">
                    {item.document}
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-sm font-medium text-[#252525]">Reason for Request</p>
                  <p className="mt-3 rounded-xl border border-[#E7E7E7] bg-[#FCFCFC] p-4 text-sm leading-6 text-[#5D5D5D]">
                    {item.reason}
                  </p>
                </div>
              </div>
            ))}

            <div>
              <p className="text-sm font-medium text-[#252525]">Internal Notes</p>
              <p className="mt-3 rounded-xl border border-[#E7E7E7] bg-[#FCFCFC] p-4 text-sm leading-6 text-[#5D5D5D]">
                {request.internalNotes}
              </p>
              <p className="mt-4 text-xs text-[#858585]">
                <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#E7E7E7] text-[#5D5D5D]">TA</span>
                Added by {request.reviewerName} <span aria-hidden="true">•</span> {request.reviewedAt}
              </p>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-between border-t border-[#ECECEC] px-6 py-5">
          <OnboardingButton
            variant="plain"
            label="Cancel"
            onClick={onClose}
            className="my-0 !h-10 !w-fit !px-4 !py-2 !text-sm !font-normal !text-[#35645C]"
          />
          <OnboardingButton
            label="Initiate Request"
            onClick={onInitiateRequest ?? onClose}
            className="my-0 !h-10 !w-[222px] !px-4 !py-2 !text-sm !font-normal"
          />
        </div>
      </div>
    </div>
  )
}
