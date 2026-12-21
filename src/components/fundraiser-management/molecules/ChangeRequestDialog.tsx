"use client";

import { useEffect, useState } from "react";
import { ChevronDown, FileText } from "lucide-react";

import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import { SuccessDialogContent } from "@/components/fundraiser-management/molecules/SuccessDialogContent";
import { Textarea } from "@/components/ui/textarea";
import { ModalShell } from "@/components/fundraiser-management/molecules/ModalShell";
import {
  WorkflowStepper,
  type WorkflowStepItem,
} from "@/components/fundraiser-management/molecules/WorkflowStepper";
import { ReviewerAttribution } from "@/components/fundraiser-management/molecules/ReviewerAttribution";
import { SelectField } from "@/components/fundraiser-management/molecules/SelectField";

export interface ChangeRequestDialogRequest {
  id: string;
  type: string;
  date: string;
  time: string;
  status: "Open" | "Closed";
  requestedBy: string;
  stage: string;
  details: string;
  internalNotes?: string;
  response?: string;
  responseBy?: string;
  responseDate?: string;
  detailStatus?: "Pending" | "Closed";
}

export interface CreateChangeRequestPayload {
  requestType: string;
  reviewStage: string;
  requestDetails: string;
  note: string;
}

export type ChangeRequestReadOnlyVariant = "default" | "committee";

interface ChangeRequestDialogProps {
  open: boolean;
  mode?: "review" | "create";
  request: ChangeRequestDialogRequest | null;
  companyName: string;
  reviewerName?: string;
  readOnly?: boolean;
  readOnlyVariant?: ChangeRequestReadOnlyVariant;
  changeRequestTypes?: string[];
  reviewStages?: string[];
  onClose: () => void;
  onSubmit?: (request: ChangeRequestDialogRequest, response: string) => void;
  onCreateSubmit?: (
    payload: CreateChangeRequestPayload,
  ) => void | Promise<void>;
}

const CHANGE_REQUEST_VIEW_STEPS: WorkflowStepItem[] = [
  { step: 1, label: "Request Details" },
  { step: 2, label: "Response" },
  { step: 3, label: "Confirm" },
];

const CHANGE_REQUEST_CREATE_STEPS: WorkflowStepItem[] = [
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

export function ChangeRequestDialog({
  open,
  mode = "review",
  request,
  companyName,
  reviewerName,
  readOnly = false,
  readOnlyVariant = "default",
  changeRequestTypes,
  reviewStages,
  onClose,
  onSubmit,
  onCreateSubmit,
}: ChangeRequestDialogProps) {
  const requestTypeOptions =
    changeRequestTypes && changeRequestTypes.length > 0
      ? changeRequestTypes
      : DEFAULT_REQUEST_TYPES;
  const stageOptions =
    reviewStages && reviewStages.length > 0
      ? reviewStages
      : DEFAULT_REVIEW_STAGES;

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [response, setResponse] = useState("");
  const [requestType, setRequestType] = useState(requestTypeOptions[0]);
  const [reviewStage, setReviewStage] = useState("");
  const [requestDetails, setRequestDetails] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!open) return;
    setStep(1);
    setResponse("");
    setRequestType(requestTypeOptions[0]);
    setReviewStage("");
    setRequestDetails("");
    setNote("");
    setError(null);
    setSuccess(false);
  }, [open, request, mode, requestTypeOptions]);

  if (!open) return null;

  const isCreateMode = mode === "create";

  if (!isCreateMode && !request) return null;

  if (isCreateMode) {
    const isConfirmStep = step === 3;
    const hasUnsavedChanges =
      !success &&
      Boolean(note.trim() || requestDetails.trim() || reviewStage.trim());

    const dismissCreate = () => {
      if (
        hasUnsavedChanges &&
        !window.confirm("Discard your unsaved request?")
      ) {
        return;
      }
      onClose();
    };

    if (success) {
      return (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-change-request-success-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <div className="w-full max-w-[480px] overflow-hidden rounded-2xl bg-white shadow-2xl">
            <SuccessDialogContent
              title="Change Request Submitted Successfully"
              titleId="create-change-request-success-title"
              description={
                <>
                  You&apos;ve successfully submitted a{" "}
                  {requestType.toLowerCase()} change request for “{companyName}”
                </>
              }
              closeLabel="Close change request confirmation"
              actionLabel="Back to Applicant page"
              onClose={onClose}
            />
          </div>
        </div>
      );
    }

    const canSubmitCreate = Boolean(
      requestType.trim() &&
      reviewStage.trim() &&
      requestDetails.trim() &&
      note.trim(),
    );

    const handleCreateStep1Next = () => {
      if (
        !requestType.trim() ||
        !reviewStage.trim() ||
        !requestDetails.trim()
      ) {
        setError(
          "Please select a type and stage, and enter request details before continuing.",
        );
        return;
      }
      setError(null);
      setStep(2);
    };

    const handleCreateStep2Next = () => {
      if (!note.trim()) {
        setError("Internal notes are required before continuing.");
        return;
      }
      setError(null);
      setStep(3);
    };

    const handleCreateConfirm = async () => {
      if (!canSubmitCreate) return;
      setError(null);
      try {
        await onCreateSubmit?.({
          requestType: requestType.trim(),
          reviewStage: reviewStage.trim(),
          requestDetails: requestDetails.trim(),
          note: note.trim(),
        });
        setSuccess(true);
      } catch {
        setError(
          "We couldn't submit this change request. Please review the details and try again.",
        );
      }
    };

    const typeSelectOptions = requestTypeOptions.map((option) => ({
      value: option,
      label: option,
    }));

    const stageSelectOptions = stageOptions.map((stageOption) => ({
      value: stageOption,
      label: stageOption,
    }));

    const title = isConfirmStep ? "Confirm Review" : "Create Change Request";
    const subtitle = isConfirmStep
      ? "Check the summary below before finalizing your decision"
      : undefined;

    return (
      <ModalShell
        open
        title={title}
        subtitle={subtitle}
        closeLabel={`Close ${title}`}
        maxWidthClassName="max-w-[640px]"
        zIndexClassName="z-[90]"
        closeOnBackdropClick={!hasUnsavedChanges}
        onClose={dismissCreate}
        footer={
          <>
            <OnboardingButton
              variant="plain"
              label={step === 1 ? "Cancel" : "Previous"}
              onClick={
                step === 1
                  ? dismissCreate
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
                onClick={handleCreateStep1Next}
                className="my-0 !h-10 w-fit !px-6 !py-2 !text-sm !font-normal"
              />
            ) : step === 2 ? (
              <OnboardingButton
                variant="solid"
                label="Next"
                onClick={handleCreateStep2Next}
                className="my-0 !h-10 w-fit !px-6 !py-2 !text-sm !font-normal"
              />
            ) : (
              <OnboardingButton
                variant="solid"
                label="Confirm Submission"
                disabled={!canSubmitCreate}
                onClick={handleCreateConfirm}
                className="my-0 !h-10 w-fit !px-5 !py-2 !text-sm !font-normal"
              />
            )}
          </>
        }
      >
        <div className="space-y-6">
          <WorkflowStepper
            steps={CHANGE_REQUEST_CREATE_STEPS}
            currentStep={step}
          />

          {step === 1 && (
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
                htmlFor="change-request-internal-note"
                className="text-[16px] font-medium text-[#252525]"
              >
                Internal Notes (Visible to committee only)
                <span className="text-[#D4001A]">*</span>
              </label>
              <div className="mt-2 rounded-lg border border-[#E2E8F0] bg-white p-4 transition-colors focus-within:border-[#35645C] focus-within:ring-1 focus-within:ring-[#35645C]">
                <Textarea
                  id="change-request-internal-note"
                  value={note}
                  onChange={(event) => {
                    setError(null);
                    setNote(event.target.value);
                  }}
                  placeholder="Visible only to authorized administrators and reviewers"
                  className="min-h-[96px] resize-none border-0 bg-transparent p-0 text-sm text-[#252525] shadow-none focus-visible:ring-0"
                />
              </div>
            </div>
          )}

          {isConfirmStep && (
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

  const activeRequest = request!;
  const displayStatus =
    activeRequest.detailStatus ??
    (activeRequest.status === "Open" ? "Pending" : "Closed");

  if (success) {
    return (
      <ModalShell
        open
        title="Response submitted successfully"
        closeLabel="Close response confirmation"
        maxWidthClassName="max-w-[610px]"
        zIndexClassName="z-[90]"
        onClose={onClose}
      >
        <SuccessDialogContent
          title="Response submitted successfully"
          description={
            <>
              You&apos;ve successfully submitted your response for “
              {activeRequest.id}”
            </>
          }
          titleId="change-request-success-title"
          closeLabel="Close response confirmation"
          actionLabel="Back to Applicant page"
          onClose={onClose}
        />
      </ModalShell>
    );
  }

  if (readOnly && readOnlyVariant === "committee") {
    return (
      <ModalShell
        open
        title={activeRequest.id}
        badge={
          <span className="rounded border border-[#E7E7E7] bg-[#FCFCFC] px-2 py-0.5 text-xs font-normal text-[#A2A2A2]">
            {displayStatus}
          </span>
        }
        closeLabel="Close change request details"
        maxWidthClassName="max-w-[680px]"
        zIndexClassName="z-[90]"
        onClose={onClose}
        footer={
          <OnboardingButton
            variant="plain"
            label="Close"
            onClick={onClose}
            className="my-0 !h-11"
          />
        }
      >
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-[#252525]">
              Change Request Type <span className="text-[#D11313]">*</span>
            </label>
            <div className="mt-2 flex h-12 w-full items-center justify-between rounded-lg border border-[#EAEAEA] bg-[#FCFCFC] px-4 text-sm text-[#252525]">
              <span>{activeRequest.type}</span>
              <ChevronDown className="h-4 w-4 text-[#858585]" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#252525]">
              Review Stage <span className="text-[#D11313]">*</span>
            </label>
            <div className="mt-2 flex h-12 w-full items-center justify-between rounded-lg border border-[#EAEAEA] bg-[#FCFCFC] px-4 text-sm text-[#252525]">
              <span>{activeRequest.stage}</span>
              <ChevronDown className="h-4 w-4 text-[#858585]" />
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-[#252525]">
              Request Details
            </p>
            <div className="mt-2 rounded-xl border border-[#EAEAEA] bg-[#FCFCFC] p-4 text-sm leading-6 text-[#5D5D5D]">
              <p className="whitespace-pre-wrap break-words">
                {activeRequest.details}
              </p>
            </div>
          </div>

          <div className="border-b border-[#ECECEC] pb-6">
            <p className="text-sm font-medium text-[#252525]">Internal Notes</p>
            <div className="mt-2 rounded-xl border border-[#EAEAEA] bg-[#FCFCFC] p-4 text-sm leading-6 text-[#5D5D5D]">
              <p className="whitespace-pre-wrap break-words">
                {activeRequest.internalNotes?.trim()
                  ? activeRequest.internalNotes.trim()
                  : "No internal notes recorded."}
              </p>
            </div>
            <ReviewerAttribution
              reviewerName={activeRequest.requestedBy}
              timestamp={
                activeRequest.date
                  ? `${activeRequest.date}${activeRequest.time ? ` • ${activeRequest.time}` : ""}`
                  : "Just Now"
              }
              className="mt-3 text-xs"
            />
          </div>

          <div>
            <p className="text-sm font-medium text-[#252525]">
              Reviewer Response
            </p>
            <div className="mt-2 rounded-xl border border-[#EAEAEA] bg-[#FCFCFC] p-4 text-sm leading-6 text-[#5D5D5D]">
              <p className="whitespace-pre-wrap break-words">
                {activeRequest.response?.trim()
                  ? activeRequest.response.trim()
                  : "No response has been submitted."}
              </p>
            </div>
            <ReviewerAttribution
              reviewerName={activeRequest.responseBy ?? "Temi Adisa"}
              timestamp={activeRequest.responseDate ?? "Just Now"}
              className="mt-3 text-xs"
            />
          </div>
        </div>
      </ModalShell>
    );
  }

  if (readOnly) {
    return (
      <ModalShell
        open
        title={activeRequest.id}
        subtitle={`${activeRequest.stage} • ${activeRequest.date}${activeRequest.time ? `, ${activeRequest.time}` : ""} • ${activeRequest.requestedBy}`}
        badge={
          <span className="rounded border border-[#E7E7E7] px-2 py-1 text-xs text-[#A2A2A2]">
            {displayStatus}
          </span>
        }
        closeLabel="Close change request details"
        maxWidthClassName="max-w-[730px]"
        zIndexClassName="z-[90]"
        onClose={onClose}
        footer={
          <OnboardingButton
            variant="plain"
            label="Close"
            onClick={onClose}
            className="my-0 !h-10 !w-full !px-4 !py-2 !text-sm !font-normal !text-[#35645C]"
          />
        }
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <p className="text-sm text-[#858585]">Change Request Type</p>
            <p className="mt-2 text-sm text-[#252525]">{activeRequest.type}</p>
          </div>
          <div>
            <p className="text-sm text-[#858585]">Review Stage</p>
            <p className="mt-2 text-sm text-[#252525]">{activeRequest.stage}</p>
          </div>
          <div>
            <p className="text-sm text-[#858585]">Request By</p>
            <p className="mt-2 text-sm text-[#252525]">
              {activeRequest.requestedBy}
            </p>
          </div>
          <div>
            <p className="text-sm text-[#858585]">Request Date</p>
            <p className="mt-2 text-sm text-[#252525]">{activeRequest.date}</p>
          </div>
        </div>
        <div className="mt-6 border-b border-[#ECECEC] pb-6">
          <p className="text-sm text-[#858585]">Request Detail</p>
          <p className="mt-2 text-sm leading-6 text-[#252525]">
            {activeRequest.details}
          </p>
        </div>
        {activeRequest.internalNotes && (
          <div className="border-b border-[#ECECEC] py-6">
            <p className="text-sm text-[#858585]">Internal Notes</p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#252525]">
              {activeRequest.internalNotes}
            </p>
          </div>
        )}
        <div className="pt-6">
          <p className="text-sm font-medium text-[#252525]">Response</p>
          <p className="mt-3 rounded-xl border border-[#E7E7E7] bg-[#FCFCFC] p-4 text-sm leading-6 text-[#5D5D5D]">
            {activeRequest.response ?? "No response has been submitted."}
          </p>
          <ReviewerAttribution
            reviewerName={activeRequest.responseBy ?? companyName}
            timestamp={activeRequest.responseDate ?? "Just Now"}
            className="mt-4 text-xs"
          />
        </div>
      </ModalShell>
    );
  }

  const continueStep = () => {
    if (step === 1) setStep(2);
    else if (step === 2 && response.trim()) setStep(3);
  };

  const submit = () => {
    if (!response.trim()) return;
    onSubmit?.(activeRequest, response.trim());
    setSuccess(true);
  };

  return (
    <ModalShell
      open
      title={activeRequest.id}
      subtitle={`${activeRequest.stage} • ${activeRequest.date} ${activeRequest.time} • ${activeRequest.requestedBy}`}
      badge={
        <span className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E7E7E7] text-[#858585]">
            <FileText className="h-4 w-4" />
          </span>
          <span className="rounded border border-[#E7E7E7] px-2 py-1 text-xs text-[#A2A2A2]">
            {displayStatus}
          </span>
        </span>
      }
      closeLabel="Close change request"
      maxWidthClassName="max-w-[730px]"
      zIndexClassName="z-[90]"
      onClose={onClose}
      footer={
        <>
          <OnboardingButton
            variant="plain"
            label={step === 1 ? "Cancel" : "Previous"}
            onClick={() =>
              step === 1 ? onClose() : setStep((value) => (value - 1) as 1 | 2)
            }
            className="my-0 !h-10 !w-fit !px-4 !py-2 !text-sm !font-normal"
          />
          <OnboardingButton
            label={step === 3 ? "Submit" : "Continue"}
            disabled={step === 2 && !response.trim()}
            onClick={step === 3 ? submit : continueStep}
            className="my-0 !w-[222px]"
          />
        </>
      }
    >
      <WorkflowStepper
        steps={CHANGE_REQUEST_VIEW_STEPS}
        currentStep={step}
        className="mb-8"
      />
      {step === 1 && (
        <div className="space-y-5">
          <div>
            <label className="text-sm font-medium">
              Change Request Type<span className="text-[#D11313]"> *</span>
            </label>
            <div className="mt-2 flex h-12 items-center rounded border border-[#E7E7E7] px-4 text-sm text-[#4E4E4E]">
              {activeRequest.type}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">
              Review Stage<span className="text-[#D11313]"> *</span>
            </label>
            <div className="mt-2 flex h-12 items-center rounded border border-[#E7E7E7] px-4 text-sm text-[#4E4E4E]">
              {activeRequest.stage}
            </div>
          </div>
          <div>
            <p className="text-sm font-medium">Request Details</p>
            <p className="mt-2 rounded-xl border border-[#E7E7E7] bg-[#FCFCFC] p-4 text-sm leading-6 text-[#5D5D5D]">
              {activeRequest.details}
            </p>
            <ReviewerAttribution
              reviewerName={activeRequest.requestedBy}
              timestamp={`${activeRequest.date} ${activeRequest.time}`.trim()}
              className="mt-3 text-xs"
            />
          </div>
        </div>
      )}
      {step === 2 && (
        <div>
          <label
            htmlFor="change-request-response"
            className="text-sm font-medium"
          >
            Response<span className="text-[#D11313]"> *</span>
          </label>
          <Textarea
            id="change-request-response"
            value={response}
            onChange={(event) => setResponse(event.target.value)}
            placeholder="Add a response"
            className="mt-2 min-h-[140px] resize-none bg-[#FBFBFB]"
          />
        </div>
      )}
      {step === 3 && (
        <div>
          <p className="text-sm font-medium">Response</p>
          <p className="mt-2 rounded-xl border border-[#E7E7E7] bg-[#FCFCFC] p-4 text-sm leading-6 text-[#5D5D5D]">
            {response}
          </p>
          <ReviewerAttribution
            reviewerName={`${companyName} reviewer`}
            timestamp="Just Now"
            className="mt-4 text-xs"
          />
        </div>
      )}
    </ModalShell>
  );
}
