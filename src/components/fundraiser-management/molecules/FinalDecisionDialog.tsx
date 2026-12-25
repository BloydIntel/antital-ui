"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FileText, Paperclip } from "lucide-react";

import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import { Textarea } from "@/components/ui/textarea";
import { MultiStepWorkflowDialog } from "@/components/fundraiser-management/molecules/MultiStepWorkflowDialog";
import { type WorkflowStepItem } from "@/components/fundraiser-management/molecules/WorkflowStepper";
import { ReviewerAttribution } from "@/components/fundraiser-management/molecules/ReviewerAttribution";

export type FinalDecisionMode = "approve" | "reject";

export interface FinalDecisionAttachedReport {
  name: string;
  sizeLabel: string;
  onView?: () => void;
}

export interface FinalDecisionPayload {
  outcome: FinalDecisionMode;
  reviewNote: string;
  applicantReason?: string;
  attachment?: File | null;
  attachmentName?: string;
  attachmentSizeLabel?: string;
  reviewerName: string;
  recordedAtLabel: string;
}

interface FinalDecisionDialogProps {
  open: boolean;
  mode: FinalDecisionMode;
  companyName: string;
  reviewerName: string;
  attachedReport?: FinalDecisionAttachedReport;
  successActionLabel?: string;
  onClose: () => void;
  onConfirm: (payload: FinalDecisionPayload) => void | Promise<void>;
}

const DEFAULT_REPORT: FinalDecisionAttachedReport = {
  name: "Internal Report",
  sizeLabel: "17.2 MB",
};

export function FinalDecisionDialog({
  open,
  mode,
  companyName,
  reviewerName,
  attachedReport = DEFAULT_REPORT,
  successActionLabel,
  onClose,
  onConfirm,
}: FinalDecisionDialogProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [applicantReason, setApplicantReason] = useState("");
  const [reviewNote, setReviewNote] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previousSessionKey = useRef<string | null>(null);

  useEffect(() => {
    const sessionKey = open ? `${mode}:${companyName}` : null;
    if (!open) {
      previousSessionKey.current = null;
      return;
    }
    if (previousSessionKey.current === sessionKey) return;
    previousSessionKey.current = sessionKey;
    setStep(1);
    setApplicantReason("");
    setReviewNote("");
    setAttachment(null);
    setSuccess(false);
    setError(null);
  }, [open, mode, companyName]);

  const hasUnsavedChanges =
    !success &&
    Boolean(applicantReason.trim() || reviewNote.trim() || Boolean(attachment));

  const handleRequestCancel = useCallback(() => {
    if (
      hasUnsavedChanges &&
      !window.confirm("Discard your unsaved final decision details?")
    ) {
      return;
    }
    onClose();
  }, [hasUnsavedChanges, onClose]);

  if (!open) return null;

  const isReject = mode === "reject";
  const steps: WorkflowStepItem[] = [
    { step: 1, label: isReject ? "Confirm Rejection" : "Confirm Approval" },
    { step: 2, label: "Review Note" },
    { step: 3, label: "Confirm" },
  ];

  const modalTitle = isReject ? "Reject Fundraiser" : "Approve Fundraiser";

  const step1Heading = isReject
    ? "Are you sure you want to Reject this Fundraiser?"
    : "Are you sure you want to Approve this Fundraiser?";

  const canConfirmFinal =
    Boolean(reviewNote.trim()) &&
    (!isReject || Boolean(applicantReason.trim()));

  const handleStep2Continue = () => {
    if (isReject && !applicantReason.trim()) {
      setError("Please provide a reason for rejection before continuing.");
      return;
    }
    if (!reviewNote.trim()) {
      setError("Review note is required before continuing.");
      return;
    }
    setError(null);
    setStep(3);
  };

  const handleFinalConfirm = async () => {
    if (!canConfirmFinal) return;
    setError(null);

    const recordedAtLabel = "Just Now";
    const attachmentSizeLabel = attachment
      ? `${(attachment.size / (1024 * 1024)).toFixed(1)} MB`
      : undefined;

    try {
      await onConfirm({
        outcome: mode,
        note: reviewNote.trim(),
        reviewNote: reviewNote.trim(),
        applicantReason: isReject ? applicantReason.trim() : undefined,
        attachment,
        attachmentName: attachment?.name,
        attachmentSizeLabel,
        reviewerName,
        recordedAtLabel,
      } as FinalDecisionPayload & { note: string });
      setSuccess(true);
    } catch {
      setError(
        `We couldn't record the fundraiser ${isReject ? "rejection" : "approval"}. Please try again.`,
      );
    }
  };

  const footer =
    step === 1 ? (
      <>
        <OnboardingButton
          variant="plain"
          label="Cancel"
          onClick={handleRequestCancel}
          className="my-0 !h-10 w-fit !px-4 !py-2 !text-sm !font-normal"
        />
        <OnboardingButton
          variant="solid"
          label="Yes, I'm sure"
          onClick={() => {
            setError(null);
            setStep(2);
          }}
          className="my-0 !h-10 w-fit !px-6 !py-2 !text-sm !font-normal"
        />
      </>
    ) : step === 2 ? (
      <>
        <OnboardingButton
          variant="plain"
          label="Cancel"
          onClick={handleRequestCancel}
          className="my-0 !h-10 w-fit !px-4 !py-2 !text-sm !font-normal"
        />
        <OnboardingButton
          variant="solid"
          label="Continue"
          onClick={handleStep2Continue}
          className="my-0 !h-10 w-fit !px-6 !py-2 !text-sm !font-normal"
        />
      </>
    ) : (
      <>
        <OnboardingButton
          variant="plain"
          label="Previous"
          onClick={() => {
            setError(null);
            setStep(2);
          }}
          className="my-0 !h-10 w-fit !px-4 !py-2 !text-sm !font-normal"
        />
        <OnboardingButton
          variant="solid"
          label="Confirm"
          disabled={!canConfirmFinal}
          onClick={handleFinalConfirm}
          className="my-0 !h-10 w-fit !px-8 !py-2 !text-sm !font-normal"
        />
      </>
    );

  return (
    <MultiStepWorkflowDialog
      open={open}
      title={modalTitle}
      closeLabel={`Close ${modalTitle}`}
      maxWidthClassName="max-w-[724px]"
      steps={steps}
      currentStep={step}
      showStepper
      hasUnsavedChanges={hasUnsavedChanges}
      confirmDiscardMessage="Discard your unsaved final decision details?"
      error={error}
      success={success}
      successConfig={{
        title: isReject
          ? "Fundraiser Rejected successfully"
          : "Fundraiser Approved successfully",
        titleId: "final-decision-success-title",
        description: isReject ? (
          <>
            You&apos;ve successfully Rejected &ldquo;{companyName}&rdquo; as a
            fundraiser.
          </>
        ) : (
          <>
            You&apos;ve successfully Approved &ldquo;{companyName}&rdquo; as a
            fundraiser.
          </>
        ),
        closeLabel: "Close final decision confirmation",
        actionLabel: successActionLabel ?? "Back to Applicant page",
      }}
      onClose={onClose}
      footer={footer}
    >
      <div className="pt-12">
        {step === 1 && (
          <div>
            <h3 className="text-[18px] font-medium text-[#252525]">
              {step1Heading}
            </h3>
            <p className="mt-2 text-[16px] leading-6 text-[#505050]">
              {isReject ? (
                <>
                  You&apos;re about to Reject{" "}
                  <strong>&ldquo;{companyName}&rdquo;</strong> as a Fundraiser.
                  Once you reject, the fundraiser receives the applicant-facing
                  reason only. {companyName} pre-approval stays unchanged.
                </>
              ) : (
                <>
                  You&apos;re about to Approve{" "}
                  <strong>&ldquo;{companyName}&rdquo;</strong> as a Fundraiser.
                  Once you approve, the campaign will move to Campaign
                  Management &rarr; Campaign Setup. It will not be published.
                </>
              )}
            </p>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            {isReject && (
              <div>
                <label
                  htmlFor="final-decision-rejection-reason"
                  className="text-[16px] font-medium text-[#252525]"
                >
                  Reason for Rejection (applicant-facing)
                  <span className="text-[#D4001A]">*</span>
                </label>
                <Textarea
                  id="final-decision-rejection-reason"
                  value={applicantReason}
                  onChange={(event) => {
                    setError(null);
                    setApplicantReason(event.target.value);
                  }}
                  placeholder="Explain decision to fundraiser"
                  className="mt-2 min-h-[104px] resize-none rounded-lg border-[#EAEAEA] bg-white text-[16px] text-[#252525]"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="final-decision-review-note"
                className="text-[16px] font-medium text-[#252525]"
              >
                Review Note<span className="text-[#D4001A]">*</span>
              </label>
              <div className="mt-2 rounded-lg border border-[#E2E8F0] bg-white p-4 transition-colors focus-within:border-[#A7B832] focus-within:ring-1 focus-within:ring-[#A7B832]">
                <Textarea
                  id="final-decision-review-note"
                  value={reviewNote}
                  onChange={(event) => {
                    setError(null);
                    setReviewNote(event.target.value);
                  }}
                  placeholder="Add review note"
                  className="min-h-[96px] resize-none border-0 bg-transparent p-0 text-[16px] text-[#252525] shadow-none focus-visible:ring-0"
                />
                <div className="mt-3 flex items-center justify-between pt-1">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-[#FCFCFC] px-2.5 py-1 text-[14px] text-[#858585] hover:bg-[#F4F5F5]">
                    <Paperclip className="h-3.5 w-3.5" />
                    <span>{attachment ? attachment.name : "Attach"}</span>
                    <input
                      type="file"
                      className="sr-only"
                      onChange={(event) =>
                        setAttachment(event.target.files?.[0] ?? null)
                      }
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            {isReject && (
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[16px] font-medium text-[#252525]">
                    Reason for Rejection (Applicant-facing)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setStep(2);
                    }}
                    className="cursor-pointer text-[16px] font-medium text-[#A7B832] hover:underline"
                  >
                    Edit
                  </button>
                </div>
                <div className="mt-2 rounded-lg border border-[#EAEAEA] bg-[#FCFCFC] p-4">
                  <p className="whitespace-pre-wrap text-sm leading-6 text-[#525252]">
                    {applicantReason.trim()}
                  </p>
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between">
                <span className="text-[16px] font-medium text-[#252525]">
                  Review Note
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setStep(2);
                  }}
                  className="cursor-pointer text-[16px] font-medium text-[#A7B832] hover:underline"
                >
                  Edit
                </button>
              </div>
              <div className="mt-2 rounded-lg border border-[#EAEAEA] bg-[#FCFCFC] p-4">
                <p className="whitespace-pre-wrap text-sm leading-6 text-[#525252]">
                  {reviewNote.trim()}
                </p>
              </div>
              <ReviewerAttribution reviewerName={reviewerName} />
            </div>

            <div>
              <span className="block text-[16px] font-medium text-[#252525]">
                Attached Document
              </span>
              <div className="mt-2.5 flex items-center justify-between gap-3 rounded-xl border border-[#EAEAEA] bg-white p-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#EAEAEA] text-[#858585]">
                    <FileText className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#252525]">
                      {attachment ? attachment.name : attachedReport.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[#858585]">
                      {attachment
                        ? `${(attachment.size / (1024 * 1024)).toFixed(1)} MB`
                        : attachedReport.sizeLabel}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={attachedReport.onView}
                  className="shrink-0 cursor-pointer text-sm font-medium text-[#A7B832] hover:underline"
                >
                  View Document
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </MultiStepWorkflowDialog>
  );
}
