"use client";

import { useEffect, useState } from "react";
import { FileText, Paperclip, X } from "lucide-react";

import { SuccessDialogContent } from "@/components/fundraiser-management/molecules/SuccessDialogContent";
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import { Textarea } from "@/components/ui/textarea";
import { useDialogDismiss } from "@/hooks/use-dialog-dismiss";
import { TYPOGRAPHY } from "@/constants/styles";
import { UserAvatar } from "@/components/investor-management/organisms/UserAvatar";

export type CommitteeOutcomeType = "approve" | "reject";

export interface CommitteeOutcomeVoteSummary {
  approvals: number | string;
  rejections: number | string;
  abstentions: number | string;
  quorumLabel?: string;
}

export interface CommitteeAttachedReport {
  name: string;
  sizeLabel: string;
  onView?: () => void;
}

export interface ConfirmCommitteeOutcomePayload {
  outcome: CommitteeOutcomeType;
  note: string;
  applicantReason?: string;
  attachment?: File | null;
}

interface ConfirmCommitteeOutcomeDialogProps {
  outcome: CommitteeOutcomeType | null;
  companyName: string;
  reviewerName?: string;
  voteSummary?: CommitteeOutcomeVoteSummary;
  attachedReport?: CommitteeAttachedReport;
  successActionLabel?: string;
  onClose: () => void;
  onConfirm: (payload: ConfirmCommitteeOutcomePayload) => void | Promise<void>;
}

const DEFAULT_REPORT: CommitteeAttachedReport = {
  name: "Internal Report",
  sizeLabel: "17.2 MB",
};

function OutcomeStepper({
  steps,
  currentStep,
}: {
  steps: [string, string, string];
  currentStep: 1 | 2 | 3;
}) {
  return (
    <div className="mx-auto flex w-full max-w-[520px] items-start justify-between">
      {steps.map((label, idx) => {
        const stepNumber = (idx + 1) as 1 | 2 | 3;
        const isHighlighted = currentStep >= stepNumber;
        const isCompleted = currentStep > stepNumber;

        return (
          <div
            key={label}
            className={`flex items-center ${
              idx < steps.length - 1 ? "flex-1" : "shrink-0"
            }`}
          >
            <div className="flex flex-col items-center">
              <div className="flex h-9 items-center">
                <span
                  className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full text-[15px] font-normal ${
                    isHighlighted
                      ? "bg-[#365852] text-white"
                      : "border border-[#EAEAEA] bg-[#FCFCFC] text-[#858585]"
                  }`}
                >
                  {stepNumber}
                </span>
              </div>
              <span
                className={`mt-2.5 text-[15px] font-normal ${
                  isHighlighted ? "text-[#365852]" : "text-[#858585]"
                }`}
              >
                {label}
              </span>
            </div>

            {idx < steps.length - 1 && (
              <div
                className={`-mx-9 mb-[30px] h-[1px] flex-1 ${
                  isCompleted ? "bg-[#365852]" : "bg-[#EAEAEA]"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function ConfirmCommitteeOutcomeDialog({
  outcome,
  companyName,
  reviewerName,
  voteSummary,
  attachedReport = DEFAULT_REPORT,
  successActionLabel,
  onClose,
  onConfirm,
}: ConfirmCommitteeOutcomeDialogProps) {
  const [showOverview, setShowOverview] = useState(true);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [applicantReason, setApplicantReason] = useState("");
  const [reviewNote, setReviewNote] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!outcome) return;
    setShowOverview(true);
    setStep(1);
    setApplicantReason("");
    setReviewNote("");
    setAttachment(null);
    setSuccess(false);
    setError(null);
  }, [outcome]);

  const { handleBackdropClick } = useDialogDismiss({
    open: Boolean(outcome),
    onDismiss: onClose,
  });

  if (!outcome) return null;

  const isReject = outcome === "reject";
  const steps: [string, string, string] = isReject
    ? ["Confirm Rejection", "Review Note", "Confirm"]
    : ["Confirm Approval", "Review Note", "Confirm"];

  const summary: CommitteeOutcomeVoteSummary = voteSummary ?? {
    approvals: isReject ? 1 : "4 of 5",
    rejections: isReject ? 4 : 0,
    abstentions: 0,
    quorumLabel: isReject ? undefined : "3/3",
  };

  const modalTitle = showOverview
    ? isReject
      ? "Record Committee Rejection?"
      : "Confirm Committee Approval?"
    : step === 2
      ? isReject
        ? "Confirm Committee Rejection?"
        : "Confirm Committee Approval?"
      : isReject
        ? "Record Rejection"
        : "Confirm Approval";

  const step1Heading = isReject
    ? "Are you sure you want to Confirm Rejection for Investment Committe?"
    : "Are you sure you want to Confirm Approval for Investment Committe?";

  const step1Body = isReject
    ? `You're about to Confirm Rejection for Investment Committee for ${companyName}. Once you approve, the review will be recorded and the due diligence process can proceed to the next stage`
    : `You're about to Confirm Approval for Investment Committee for ${companyName}. Once you approve, the review will be recorded and the due diligence process can proceed to the next stage`;

  const canConfirmFinal =
    Boolean(reviewNote.trim()) &&
    (!isReject || Boolean(applicantReason.trim()));

  const authorLabel = reviewerName || "Reviewer";

  const handleOverviewContinue = () => {
    if (isReject && !applicantReason.trim()) {
      setError("Please provide a decision reason before continuing.");
      return;
    }
    setError(null);
    setShowOverview(false);
    setStep(1);
  };

  const handleStep2Continue = () => {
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

    try {
      await onConfirm({
        outcome,
        note: reviewNote.trim(),
        applicantReason: isReject ? applicantReason.trim() : undefined,
        attachment,
      });
      setSuccess(true);
    } catch {
      setError(
        `We couldn't confirm committee ${isReject ? "rejection" : "approval"}. Please try again.`,
      );
    }
  };

  if (success) {
    return (
      <div
        className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="committee-outcome-success-title"
        onClick={handleBackdropClick}
      >
        <div className="w-full max-w-[480px] overflow-hidden rounded-2xl bg-white shadow-2xl">
          <SuccessDialogContent
            title={
              isReject
                ? "Rejection Confirmed successfully"
                : "Approval Confirmed successfully"
            }
            titleId="committee-outcome-success-title"
            description={
              isReject ? (
                <>
                  You&apos;ve successfully confirmed rejection for the
                  investment committee for {companyName}
                </>
              ) : (
                <>
                  You&apos;ve successfully confirmed approval for the investment
                  committee for {companyName}
                </>
              )
            }
            closeLabel="Close committee outcome confirmation"
            actionLabel={successActionLabel ?? "Back to Applicant page"}
            onClose={onClose}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="committee-outcome-dialog-title"
      onClick={handleBackdropClick}
    >
      <div className="flex max-h-[calc(100vh-2rem)] w-full max-w-[724px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-[#ECECEC] px-6 py-5">
          <h2
            id="committee-outcome-dialog-title"
            className="text-lg font-medium text-[#252525]"
            style={{ ...TYPOGRAPHY.body, fontWeight: 500 }}
          >
            {modalTitle}
          </h2>
          <button
            type="button"
            aria-label={`Close ${modalTitle}`}
            onClick={onClose}
            className="cursor-pointer rounded-full p-1 text-[#81918E] hover:bg-[#F4F5F5]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 space-y-6 overflow-y-auto px-6 py-6">
          {showOverview ? (
            <div className="space-y-5">
              <p className="text-[16px] font-medium leading-6 text-[#505050]">
                {isReject
                  ? "The application will be rejected and cannot progress. Confidential committee comments are never shared with the fundraiser."
                  : "This records the committee outcome and individual votes, and unlocks Stage 5: Regulatory Clearance."}
              </p>

              <div
                className={`grid grid-cols-2 gap-4 rounded-xl border border-[#EAEAEA] bg-[#FCFCFC] p-4 ${
                  summary.quorumLabel ? "sm:grid-cols-4" : "sm:grid-cols-3"
                }`}
              >
                <div>
                  <p className="text-[14px] text-[#858585]">Approvals</p>
                  <p
                    className="mt-2 text-[24px] text-[#252525]"
                    style={TYPOGRAPHY.heading}
                  >
                    {summary.approvals}
                  </p>
                </div>
                <div>
                  <p className="text-[14px] text-[#858585]">Rejections</p>
                  <p
                    className="mt-2 text-[24px] text-[#252525]"
                    style={TYPOGRAPHY.heading}
                  >
                    {summary.rejections}
                  </p>
                </div>
                <div>
                  <p className="text-[14px] text-[#858585]">Abstentions</p>
                  <p
                    className="mt-2 text-[24px] text-[#252525]"
                    style={TYPOGRAPHY.heading}
                  >
                    {summary.abstentions}
                  </p>
                </div>
                {summary.quorumLabel && (
                  <div>
                    <p className="text-[14px] text-[#858585]">
                      Quorum / threshold
                    </p>
                    <p
                      className="mt-2 text-[24px] text-[#252525]"
                      style={TYPOGRAPHY.heading}
                    >
                      {summary.quorumLabel}
                    </p>
                  </div>
                )}
              </div>

              {isReject && (
                <div>
                  <label
                    htmlFor="committee-rejection-reason"
                    className="text-[16px] font-medium text-[#252525]"
                  >
                    Decision reason (applicant-facing)
                  </label>
                  <Textarea
                    id="committee-rejection-reason"
                    value={applicantReason}
                    onChange={(event) => {
                      setError(null);
                      setApplicantReason(event.target.value);
                    }}
                    placeholder="Add reason"
                    className="mt-2.5 min-h-[116px] resize-none rounded-lg border-[#EAEAEA] bg-white text-[16px] text-[#252525]"
                  />
                </div>
              )}
            </div>
          ) : (
            <>
              <OutcomeStepper steps={steps} currentStep={step} />

              <div className="pt-12">
                {step === 1 && (
                  <div>
                    <h3 className="text-[18px] font-medium text-[#252525]">
                      {step1Heading}
                    </h3>
                    <p className="mt-2 text-[16px] leading-6 text-[#505050]">
                      {step1Body}
                    </p>
                  </div>
                )}

                {step === 2 && (
                  <div>
                    <label
                      htmlFor="committee-outcome-review-note"
                      className="text-[16px] font-medium text-[#252525]"
                    >
                      Review Note<span className="text-[#D4001A]">*</span>
                    </label>
                    <div className="mt-2 rounded-lg border border-[#E2E8F0] bg-white p-4">
                      <Textarea
                        id="committee-outcome-review-note"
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
                )}

                {step === 3 && (
                  <div className="space-y-5">
                    {isReject && (
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[16px] font-medium text-[#252525]">
                            Decision Reason (Applicant-facing)
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setError(null);
                              setShowOverview(true);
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
                      <div
                        className="mt-3 flex items-center gap-2 text-[14px] text-[#858585]"
                        style={TYPOGRAPHY.body}
                      >
                        <UserAvatar
                          size={26}
                          name={authorLabel}
                          className="bg-[#EAEAEA] !text-[#505050]"
                        />
                        <span>Added by {authorLabel} • Just Now</span>
                      </div>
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
                              {attachment
                                ? attachment.name
                                : attachedReport.name}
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
            </>
          )}

          {error && (
            <p role="alert" className="text-xs text-[#D4001A]">
              {error}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#ECECEC] px-6 py-4">
          {showOverview ? (
            <>
              <OnboardingButton
                variant="plain"
                label="Cancel"
                onClick={onClose}
                className="my-0 !h-10 w-fit !px-4 !py-2 !text-sm !font-normal"
              />
              {isReject ? (
                <OnboardingButton
                  variant="plain"
                  label="Confirm Rejection"
                  onClick={handleOverviewContinue}
                  className="my-0 !h-10 w-fit !border-[#D4001A] !px-5 !py-2 !text-sm !font-normal !text-[#D4001A] hover:!bg-[#FFF5F6]"
                />
              ) : (
                <OnboardingButton
                  variant="solid"
                  label="Continue"
                  onClick={handleOverviewContinue}
                  className="my-0 !h-10 w-fit !px-6 !py-2 !text-sm !font-normal"
                />
              )}
            </>
          ) : step === 1 ? (
            <>
              <OnboardingButton
                variant="plain"
                label="Cancel"
                onClick={onClose}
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
                label="Previous"
                onClick={() => {
                  setError(null);
                  setStep(1);
                }}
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
          )}
        </div>
      </div>
    </div>
  );
}
