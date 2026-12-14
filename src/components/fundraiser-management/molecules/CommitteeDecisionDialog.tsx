"use client";

import { useEffect, useRef, useState } from "react";
import { AtSign, ChevronDown, Plus, X } from "lucide-react";

import { SuccessDialogContent } from "@/components/fundraiser-management/molecules/SuccessDialogContent";
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import { Textarea } from "@/components/ui/textarea";
import { useDialogDismiss } from "@/hooks/use-dialog-dismiss";
import { TYPOGRAPHY } from "@/constants/styles";
import { UserAvatar } from "@/components/investor-management/organisms/UserAvatar";

export type CommitteeDialogMode = "decision" | "change-request";
export type CommitteeVoteDecision = "Approved" | "Rejected";

export interface CommitteeDecisionPayload {
  decision: CommitteeVoteDecision;
  note: string;
}

export interface CommitteeChangeRequestPayload {
  requestType: string;
  reviewStage: string;
  requestDetails: string;
  note: string;
}

interface CommitteeDecisionDialogProps {
  mode: CommitteeDialogMode | null;
  companyName: string;
  reviewerName?: string;
  initialDecision?: CommitteeVoteDecision;
  changeRequestTypes?: string[];
  reviewStages?: string[];
  successActionLabel?: string;
  onClose: () => void;
  onDecisionConfirm?: (
    payload: CommitteeDecisionPayload,
  ) => void | Promise<void>;
  onChangeRequestConfirm?: (
    payload: CommitteeChangeRequestPayload,
  ) => void | Promise<void>;
}

interface StepItem {
  step: 1 | 2 | 3;
  label: string;
}

const DECISION_STEPS: StepItem[] = [
  { step: 1, label: "Decision" },
  { step: 2, label: "Comments" },
  { step: 3, label: "Confirm" },
];

const CHANGE_REQUEST_STEPS: StepItem[] = [
  { step: 1, label: "Request Details" },
  { step: 2, label: "Comment" },
  { step: 3, label: "Confirm" },
];

const DEFAULT_REQUEST_TYPES = [
  "Clarification",
  "Additional Requests",
  "Reassessment",
];

const DEFAULT_REVIEW_STAGES = [
  "Legal Review",
  "Business & Financial Review",
  "Management Review",
];

function CommitteeStepper({
  steps,
  currentStep,
}: {
  steps: StepItem[];
  currentStep: 1 | 2 | 3;
}) {
  return (
    <div className="mx-auto flex w-full max-w-[520px] items-start justify-between">
      {steps.map((item, idx) => {
        const isActive = currentStep === item.step;
        const isCompleted = currentStep > item.step;
        const isHighlighted = isActive || isCompleted;

        return (
          <div
            key={item.step}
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
                  {item.step}
                </span>
              </div>
              <span
                className={`mt-2.5 text-[15px] font-normal ${
                  isHighlighted ? "text-[#365852]" : "text-[#858585]"
                }`}
              >
                {item.label}
              </span>
            </div>

            {idx < steps.length - 1 && (
              <div
                className={`-mx-4 mb-[30px] h-[1px] flex-1 ${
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

function ReviewerAttribution({ reviewerName }: { reviewerName?: string }) {
  const authorLabel = reviewerName || "Reviewer";

  return (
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
  );
}

export function CommitteeDecisionDialog({
  mode,
  companyName,
  reviewerName,
  initialDecision = "Approved",
  changeRequestTypes,
  reviewStages,
  successActionLabel,
  onClose,
  onDecisionConfirm,
  onChangeRequestConfirm,
}: CommitteeDecisionDialogProps) {
  const requestTypeOptions =
    changeRequestTypes && changeRequestTypes.length > 0
      ? changeRequestTypes
      : DEFAULT_REQUEST_TYPES;
  const stageOptions =
    reviewStages && reviewStages.length > 0
      ? reviewStages
      : DEFAULT_REVIEW_STAGES;

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [decision, setDecision] =
    useState<CommitteeVoteDecision>(initialDecision);
  const [requestType, setRequestType] = useState(requestTypeOptions[0]);
  const [reviewStage, setReviewStage] = useState("");
  const [requestDetails, setRequestDetails] = useState("");
  const [note, setNote] = useState("");
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previousMode = useRef<CommitteeDialogMode | null>(null);

  useEffect(() => {
    if (previousMode.current === mode) return;
    previousMode.current = mode;
    setStep(1);
    setDecision(initialDecision);
    setRequestType(requestTypeOptions[0]);
    setReviewStage("");
    setRequestDetails("");
    setNote("");
    setSuccess(false);
    setError(null);
  }, [initialDecision, mode, requestTypeOptions]);

  const hasUnsavedChanges =
    !success &&
    Boolean(note.trim() || requestDetails.trim() || reviewStage.trim());

  const dismiss = () => {
    if (hasUnsavedChanges && !window.confirm("Discard your unsaved request?")) {
      return;
    }
    onClose();
  };

  const { handleBackdropClick } = useDialogDismiss({
    open: Boolean(mode),
    onDismiss: dismiss,
  });

  if (!mode) return null;

  const isChangeRequest = mode === "change-request";
  const isConfirmStep = step === 3;
  const steps = isChangeRequest ? CHANGE_REQUEST_STEPS : DECISION_STEPS;

  const title = isChangeRequest
    ? isConfirmStep
      ? "Confirm Review"
      : "Create Change Request"
    : isConfirmStep
      ? "Confirm Review"
      : "Record Committee Decision";

  const subtitle = isConfirmStep
    ? "Check the summary below before finalizing your decision"
    : undefined;

  const canSubmit = isChangeRequest
    ? Boolean(
        requestType.trim() &&
        reviewStage.trim() &&
        requestDetails.trim() &&
        note.trim(),
      )
    : Boolean(note.trim());

  const handleStep1Next = () => {
    if (
      isChangeRequest &&
      (!requestType.trim() || !reviewStage.trim() || !requestDetails.trim())
    ) {
      setError(
        "Please select a type and stage, and enter request details before continuing.",
      );
      return;
    }
    setError(null);
    setStep(2);
  };

  const handleStep2Next = () => {
    if (!note.trim()) {
      setError("Internal notes are required before continuing.");
      return;
    }
    setError(null);
    setStep(3);
  };

  const handleConfirm = async () => {
    if (!canSubmit) return;
    setError(null);

    try {
      if (isChangeRequest) {
        await onChangeRequestConfirm?.({
          requestType: requestType.trim(),
          reviewStage: reviewStage.trim(),
          requestDetails: requestDetails.trim(),
          note: note.trim(),
        });
      } else {
        await onDecisionConfirm?.({
          decision,
          note: note.trim(),
        });
      }
      setSuccess(true);
    } catch {
      setError(
        "We couldn't submit this action. Please review the application state and try again.",
      );
    }
  };

  if (success) {
    const isApproved = decision === "Approved";
    const successTitle = isChangeRequest
      ? "Change Request Submitted Successfully"
      : isApproved
        ? "Approval Submitted Successfully"
        : "Rejection Submitted Successfully";

    const successDescription = isChangeRequest ? (
      <>
        You&apos;ve successfully submitted a {requestType.toLowerCase()} change
        request for “{companyName}”
      </>
    ) : isApproved ? (
      <>You&apos;ve successfully submitted your approval for “{companyName}”</>
    ) : (
      <>You&apos;ve successfully submitted your rejection for “{companyName}”</>
    );

    return (
      <div
        className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="committee-success-title"
        onClick={handleBackdropClick}
      >
        <div className="w-full max-w-[480px] overflow-hidden rounded-2xl bg-white shadow-2xl">
          <SuccessDialogContent
            title={successTitle}
            titleId="committee-success-title"
            description={successDescription}
            closeLabel="Close committee confirmation"
            actionLabel={successActionLabel ?? "Back to Applicant page"}
            onClose={onClose}
          />
        </div>
      </div>
    );
  }

  const confirmLabel = isChangeRequest
    ? "Confirm Submission"
    : decision === "Rejected"
      ? "Confirm Rejection"
      : "Confirm Approval";

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="committee-dialog-title"
      onClick={handleBackdropClick}
    >
      <div className="flex max-h-[calc(100vh-2rem)] w-full max-w-[640px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-[#ECECEC] px-6 py-5">
          <div>
            <h2
              id="committee-dialog-title"
              className="text-lg font-medium text-[#252525]"
              style={{ ...TYPOGRAPHY.body, fontWeight: 500 }}
            >
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-[14px] text-[#858585]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            aria-label={`Close ${title}`}
            onClick={dismiss}
            className="cursor-pointer rounded-full p-1 text-[#81918E] hover:bg-[#F4F5F5]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 space-y-6 overflow-y-auto px-6 py-6">
          <CommitteeStepper steps={steps} currentStep={step} />

          {step === 1 && !isChangeRequest && (
            <div>
              <label
                htmlFor="committee-decision-select"
                className="text-sm font-medium text-[#252525]"
              >
                Decision<span className="text-[#D4001A]">*</span>
              </label>
              <div className="relative mt-2">
                <select
                  id="committee-decision-select"
                  value={decision}
                  onChange={(event) => {
                    setError(null);
                    setDecision(
                      event.target.value === "Rejected"
                        ? "Rejected"
                        : "Approved",
                    );
                  }}
                  className="h-11 w-full appearance-none rounded-lg border border-[#E2E8F0] bg-white px-3.5 pr-10 text-sm text-[#252525] outline-none focus:border-[#30534C]"
                >
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525252]" />
              </div>
            </div>
          )}

          {step === 1 && isChangeRequest && (
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="change-request-type"
                  className="text-sm font-medium text-[#252525]"
                >
                  Change Request Type<span className="text-[#D4001A]">*</span>
                </label>
                <div className="relative mt-2">
                  <select
                    id="change-request-type"
                    value={requestType}
                    onChange={(event) => {
                      setError(null);
                      setRequestType(event.target.value);
                    }}
                    className="h-11 w-full appearance-none rounded-lg border border-[#E2E8F0] bg-white px-3.5 pr-10 text-sm text-[#252525] outline-none focus:border-[#30534C]"
                  >
                    {requestTypeOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525252]" />
                </div>
              </div>

              <div>
                <label
                  htmlFor="change-request-stage"
                  className="text-[16px] font-medium text-[#252525]"
                >
                  Review Stage<span className="text-[#D4001A]">*</span>
                </label>
                <div className="relative mt-2">
                  <select
                    id="change-request-stage"
                    value={reviewStage}
                    onChange={(event) => {
                      setError(null);
                      setReviewStage(event.target.value);
                    }}
                    className="h-11 w-full appearance-none rounded-lg border border-[#E2E8F0] bg-white px-3.5 pr-10 text-[16px] text-[#252525] outline-none focus:border-[#30534C]"
                  >
                    <option value="">Select Stage</option>
                    {stageOptions.map((stageOption) => (
                      <option key={stageOption} value={stageOption}>
                        {stageOption}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525252]" />
                </div>
              </div>

              <div>
                <label
                  htmlFor="change-request-details"
                  className="text-[16px] font-medium text-[#252525]"
                >
                  Request Details<span className="text-[#D4001A]">*</span>
                </label>
                <Textarea
                  id="change-request-details"
                  value={requestDetails}
                  onChange={(event) => {
                    setError(null);
                    setRequestDetails(event.target.value);
                  }}
                  placeholder="Add request details"
                  className="mt-2 min-h-[112px] resize-none rounded-lg border-[#E2E8F0] bg-white text-[16px] text-[#252525]"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <label
                htmlFor="committee-note"
                className="text-[16px] font-medium text-[#252525]"
              >
                Internal Notes (Visible to committee only)
                <span className="text-[#D4001A]">*</span>
              </label>
              <div className="mt-2 rounded-lg border border-[#E2E8F0] bg-white p-4">
                <Textarea
                  id="committee-note"
                  value={note}
                  onChange={(event) => {
                    setError(null);
                    setNote(event.target.value);
                  }}
                  placeholder="Visible only to authorized administrators and reviewers"
                  className="min-h-[96px] resize-none border-0 bg-transparent p-0 text-sm text-[#252525] shadow-none focus-visible:ring-0"
                />
                {!isChangeRequest && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setNote((prev) => (prev ? `${prev} @` : "@"))
                      }
                      className="inline-flex items-center gap-1 rounded bg-[#FCFCFC] px-2.5 py-1 text-[14px] text-[#858585] hover:bg-[#F4F5F5]"
                    >
                      <AtSign className="h-3.5 w-3.5" />
                      Mention someone
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setNote((prev) => (prev ? `${prev}\n- [ ] ` : "- [ ] "))
                      }
                      className="inline-flex items-center gap-1 rounded bg-[#FCFCFC] px-2.5 py-1 text-[14px] text-[#858585] hover:bg-[#F4F5F5]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add a subtask
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {isConfirmStep && !isChangeRequest && (
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="committee-confirm-decision"
                  className="text-[16px] font-medium text-[#252525]"
                >
                  Decision<span className="text-[#D4001A]">*</span>
                </label>
                <div className="relative mt-2">
                  <select
                    id="committee-confirm-decision"
                    value={decision}
                    onChange={(event) => {
                      setError(null);
                      setDecision(
                        event.target.value === "Rejected"
                          ? "Rejected"
                          : "Approved",
                      );
                    }}
                    className="h-11 w-full appearance-none rounded-lg border border-[#EAEAEA] bg-white px-3.5 pr-10 text-sm text-[#252525] outline-none focus:border-[#30534C]"
                  >
                    <option value="Approved">Approve</option>
                    <option value="Rejected">Reject</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525252]" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[16px] font-medium text-[#252525]">
                    Internal Notes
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
                <div className="mt-2 rounded-lg border border-[#EAEAEA] bg-[#FBFBFB] p-4">
                  <p className="whitespace-pre-wrap text-sm leading-6 text-[#525252]">
                    {note.trim()}
                  </p>
                </div>
                <ReviewerAttribution reviewerName={reviewerName} />
              </div>
            </div>
          )}

          {isConfirmStep && isChangeRequest && (
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="confirm-change-request-type"
                  className="text-[16px] font-medium text-[#252525]"
                >
                  Change Request Type<span className="text-[#D4001A]">*</span>
                </label>
                <div className="relative mt-2">
                  <select
                    id="confirm-change-request-type"
                    value={requestType}
                    onChange={(event) => {
                      setError(null);
                      setRequestType(event.target.value);
                    }}
                    className="h-11 w-full appearance-none rounded-lg border border-[#EAEAEA] bg-[#FCFCFC] px-3.5 pr-10 text-sm text-[#252525] outline-none focus:border-[#30534C]"
                  >
                    {requestTypeOptions.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525252]" />
                </div>
              </div>

              <div>
                <label
                  htmlFor="confirm-change-request-stage"
                  className="text-[16px] font-medium text-[#252525]"
                >
                  Review Stage<span className="text-[#D4001A]">*</span>
                </label>
                <div className="relative mt-2">
                  <select
                    id="confirm-change-request-stage"
                    value={reviewStage}
                    onChange={(event) => {
                      setError(null);
                      setReviewStage(event.target.value);
                    }}
                    className="h-11 w-full appearance-none rounded-lg border border-[#EAEAEA] bg-[#FCFCFC] px-3.5 pr-10 text-sm text-[#252525] outline-none focus:border-[#30534C]"
                  >
                    <option value="">Select Stage</option>
                    {stageOptions.map((stageOption) => (
                      <option key={stageOption} value={stageOption}>
                        {stageOption}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525252]" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[16px] font-medium text-[#252525]">
                    Request Details
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setStep(1);
                    }}
                    className="cursor-pointer text-[16px] font-medium text-[#A7B832] hover:underline"
                  >
                    Edit
                  </button>
                </div>
                <div className="mt-2 rounded-lg border border-[#EAEAEA] bg-[#FCFCFC] p-4">
                  <p className="whitespace-pre-wrap text-sm leading-6 text-[#525252]">
                    {requestDetails.trim()}
                  </p>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[16px] font-medium text-[#252525]">
                    Internal Notes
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
                    {note.trim()}
                  </p>
                </div>
                <ReviewerAttribution reviewerName={reviewerName} />
              </div>
            </div>
          )}

          {error && (
            <p role="alert" className="text-xs text-[#D4001A]">
              {error}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#ECECEC] px-6 py-4">
          <OnboardingButton
            variant="plain"
            label={step === 1 ? "Cancel" : "Previous"}
            onClick={
              step === 1
                ? dismiss
                : () => {
                    setError(null);
                    setStep(step === 3 ? 2 : 1);
                  }
            }
            className="my-0 !h-10 w-fit !px-4 !py-2 !text-sm !font-normal"
          />
          {step === 1 ? (
            <OnboardingButton
              variant="solid"
              label="Submit"
              onClick={handleStep1Next}
              className="my-0 !h-10 w-fit !px-6 !py-2 !text-sm !font-normal"
            />
          ) : step === 2 ? (
            <OnboardingButton
              variant="solid"
              label="Next"
              onClick={handleStep2Next}
              className="my-0 !h-10 w-fit !px-6 !py-2 !text-sm !font-normal"
            />
          ) : (
            <OnboardingButton
              variant="solid"
              label={confirmLabel}
              disabled={!canSubmit}
              onClick={handleConfirm}
              className="my-0 !h-10 w-fit !px-5 !py-2 !text-sm !font-normal"
            />
          )}
        </div>
      </div>
    </div>
  );
}
