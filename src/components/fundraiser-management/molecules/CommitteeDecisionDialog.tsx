"use client";

import { useEffect, useRef, useState } from "react";
import { AtSign, Plus } from "lucide-react";

import { SuccessDialogContent } from "@/components/fundraiser-management/molecules/SuccessDialogContent";
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import { Textarea } from "@/components/ui/textarea";
import { ModalShell } from "@/components/fundraiser-management/molecules/ModalShell";
import {
  WorkflowStepper,
  type WorkflowStepItem,
} from "@/components/fundraiser-management/molecules/WorkflowStepper";
import { ReviewerAttribution } from "@/components/fundraiser-management/molecules/ReviewerAttribution";
import { SelectField } from "@/components/fundraiser-management/molecules/SelectField";
import { FundraiserStatusBadge as StatusBadge } from "@/components/fundraiser-management/molecules/FundraiserDetailPrimitives";
import { UserAvatar } from "@/components/investor-management/organisms/UserAvatar";

export type CommitteeDialogMode = "decision" | "change-request" | "summary";
export type CommitteeVoteDecision = "Approved" | "Rejected";

export interface CommitteeMemberDecisionItem {
  id: string;
  name: string;
  role: string;
  status: "Pending" | "Approved" | "Rejected";
  note?: string;
}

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
  initialNote?: string;
  members?: CommitteeMemberDecisionItem[];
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

const DECISION_STEPS: WorkflowStepItem[] = [
  { step: 1, label: "Decision" },
  { step: 2, label: "Comments" },
  { step: 3, label: "Confirm" },
];

const CHANGE_REQUEST_STEPS: WorkflowStepItem[] = [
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

const DECISION_OPTIONS = [
  { value: "Approved", label: "Approved" },
  { value: "Rejected", label: "Rejected" },
];

const CONFIRM_DECISION_OPTIONS = [
  { value: "Approved", label: "Approve" },
  { value: "Rejected", label: "Reject" },
];

export function CommitteeDecisionDialog({
  mode,
  companyName,
  reviewerName,
  initialDecision = "Approved",
  initialNote = "",
  members = [],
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
  const [note, setNote] = useState(initialNote);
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
    setNote(initialNote);
    setSuccess(false);
    setError(null);
  }, [initialDecision, initialNote, mode, requestTypeOptions]);

  if (!mode) return null;

  if (mode === "summary") {
    const totalMembers = members.length;
    const submittedCount = members.filter((m) => m.status !== "Pending").length;
    const approvedCount = members.filter((m) => m.status === "Approved").length;
    const rejectedCount = members.filter((m) => m.status === "Rejected").length;

    return (
      <ModalShell
        open
        title="Committee Decisions Summary"
        subtitle={`${companyName} • ${submittedCount} of ${totalMembers} decisions submitted`}
        closeLabel="Close committee decisions summary"
        maxWidthClassName="max-w-[640px]"
        onClose={onClose}
        footer={
          <OnboardingButton
            variant="plain"
            label="Close"
            onClick={onClose}
            className="my-0 !h-10 !w-full border-[#EAEAEA] !px-6 !text-sm !font-normal"
          />
        }
      >
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-lg border border-[#EAEAEA] bg-[#FCFCFC] px-4 py-3">
              <p className="text-xs text-[#858585]">Submitted</p>
              <p className="mt-1 text-xl font-semibold text-[#252525]">
                {submittedCount}/{totalMembers}
              </p>
            </div>
            <div className="rounded-lg border border-[#EAEAEA] bg-[#FCFCFC] px-4 py-3">
              <p className="text-xs text-[#858585]">Approvals</p>
              <p className="mt-1 text-xl font-semibold text-[#45B424]">
                {approvedCount}
              </p>
            </div>
            <div className="rounded-lg border border-[#EAEAEA] bg-[#FCFCFC] px-4 py-3">
              <p className="text-xs text-[#858585]">Rejections</p>
              <p className="mt-1 text-xl font-semibold text-[#D4001A]">
                {rejectedCount}
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#EEEEEE] rounded-xl border border-[#EAEAEA]">
            {members.map((member) => (
              <div key={member.id} className="space-y-2.5 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <UserAvatar
                      size={38}
                      className="border border-[#A8A8A8] !bg-[#FCFCFC] text-base !text-[#505050]"
                      name={member.name}
                    />
                    <div>
                      <p className="text-[15px] font-medium text-[#252525]">
                        {member.name}
                      </p>
                      <p className="text-xs text-[#858585]">{member.role}</p>
                    </div>
                  </div>

                  <StatusBadge status={member.status} variant="stage" />
                </div>

                <div className="rounded-lg border border-[#EEEEEE] bg-[#F8F9FA] px-3.5 py-2.5 text-sm text-[#252525]">
                  <p className="text-xs font-medium text-[#858585]">
                    Committee Note
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-[#252525]">
                    {member.note?.trim()
                      ? member.note
                      : "No note recorded for this decision."}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </ModalShell>
    );
  }

  const isChangeRequest = mode === "change-request";
  const isConfirmStep = step === 3;
  const steps = isChangeRequest ? CHANGE_REQUEST_STEPS : DECISION_STEPS;

  const hasUnsavedChanges =
    !success &&
    Boolean(note.trim() || requestDetails.trim() || reviewStage.trim());

  const dismiss = () => {
    if (hasUnsavedChanges && !window.confirm("Discard your unsaved request?")) {
      return;
    }
    onClose();
  };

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
      <ModalShell
        open
        title={successTitle}
        closeLabel="Close committee confirmation"
        maxWidthClassName="max-w-[480px]"
        onClose={onClose}
      >
        <SuccessDialogContent
          title={successTitle}
          titleId="committee-success-title"
          description={successDescription}
          closeLabel="Close committee confirmation"
          actionLabel={successActionLabel ?? "Back to Applicant page"}
          onClose={onClose}
        />
      </ModalShell>
    );
  }

  const confirmLabel = isChangeRequest
    ? "Confirm Submission"
    : decision === "Rejected"
      ? "Confirm Rejection"
      : "Confirm Approval";

  const typeSelectOptions = requestTypeOptions.map((option) => ({
    value: option,
    label: option,
  }));

  const stageSelectOptions = stageOptions.map((stageOption) => ({
    value: stageOption,
    label: stageOption,
  }));

  const footer = (
    <>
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
    </>
  );

  return (
    <ModalShell
      open
      title={title}
      subtitle={subtitle}
      closeLabel={`Close ${title}`}
      maxWidthClassName="max-w-[640px]"
      onClose={dismiss}
      footer={footer}
    >
      <div className="space-y-6">
        <WorkflowStepper steps={steps} currentStep={step} />

        {step === 1 && !isChangeRequest && (
          <SelectField
            label="Decision"
            required
            value={decision}
            options={DECISION_OPTIONS}
            onChange={(value) => {
              setError(null);
              setDecision(value === "Rejected" ? "Rejected" : "Approved");
            }}
          />
        )}

        {step === 1 && isChangeRequest && (
          <div className="space-y-4">
            <SelectField
              label="Change Request Type"
              required
              value={requestType}
              options={typeSelectOptions}
              onChange={(value) => {
                setError(null);
                setRequestType(value);
              }}
            />

            <SelectField
              label="Review Stage"
              required
              value={reviewStage}
              placeholder="Select Stage"
              options={stageSelectOptions}
              onChange={(value) => {
                setError(null);
                setReviewStage(value);
              }}
              labelClassName="text-[16px] font-medium text-[#252525]"
              selectClassName="text-[16px]"
            />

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
            <SelectField
              label="Decision"
              required
              value={decision}
              options={CONFIRM_DECISION_OPTIONS}
              onChange={(value) => {
                setError(null);
                setDecision(value === "Rejected" ? "Rejected" : "Approved");
              }}
              labelClassName="text-[16px] font-medium text-[#252525]"
              selectClassName="border-[#EAEAEA]"
            />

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
            <SelectField
              label="Change Request Type"
              required
              value={requestType}
              options={typeSelectOptions}
              onChange={(value) => {
                setError(null);
                setRequestType(value);
              }}
              labelClassName="text-[16px] font-medium text-[#252525]"
              selectClassName="border-[#EAEAEA] bg-[#FCFCFC]"
            />

            <SelectField
              label="Review Stage"
              required
              value={reviewStage}
              placeholder="Select Stage"
              options={stageSelectOptions}
              onChange={(value) => {
                setError(null);
                setReviewStage(value);
              }}
              labelClassName="text-[16px] font-medium text-[#252525]"
              selectClassName="border-[#EAEAEA] bg-[#FCFCFC]"
            />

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
    </ModalShell>
  );
}
