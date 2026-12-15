"use client";

import { useEffect, useState } from "react";
import { FileText } from "lucide-react";

import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import { SuccessDialogContent } from "@/components/fundraiser-management/molecules/SuccessDialogContent";
import { Textarea } from "@/components/ui/textarea";
import { ModalShell } from "@/components/fundraiser-management/molecules/ModalShell";
import {
  WorkflowStepper,
  type WorkflowStepItem,
} from "@/components/fundraiser-management/molecules/WorkflowStepper";
import { ReviewerAttribution } from "@/components/fundraiser-management/molecules/ReviewerAttribution";

export interface ChangeRequestDialogRequest {
  id: string;
  type: string;
  date: string;
  time: string;
  status: "Open" | "Closed";
  requestedBy: string;
  stage: string;
  details: string;
  response?: string;
  responseBy?: string;
  responseDate?: string;
  detailStatus?: "Pending" | "Closed";
}

interface ChangeRequestDialogProps {
  open: boolean;
  request: ChangeRequestDialogRequest | null;
  companyName: string;
  readOnly?: boolean;
  onClose: () => void;
  onSubmit: (request: ChangeRequestDialogRequest, response: string) => void;
}

const CHANGE_REQUEST_VIEW_STEPS: WorkflowStepItem[] = [
  { step: 1, label: "Request Details" },
  { step: 2, label: "Response" },
  { step: 3, label: "Confirm" },
];

export function ChangeRequestDialog({
  open,
  request,
  companyName,
  readOnly = false,
  onClose,
  onSubmit,
}: ChangeRequestDialogProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [response, setResponse] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!open) return;
    setStep(1);
    setResponse("");
    setSuccess(false);
  }, [open, request]);

  if (!open || !request) return null;

  const displayStatus =
    request.detailStatus ?? (request.status === "Open" ? "Pending" : "Closed");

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
              You&apos;ve successfully submitted your response for “{request.id}
              ”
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

  if (readOnly) {
    return (
      <ModalShell
        open
        title={request.id}
        subtitle={`${request.stage} • ${request.date}${request.time ? `, ${request.time}` : ""} • ${request.requestedBy}`}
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
            <p className="mt-2 text-sm text-[#252525]">{request.type}</p>
          </div>
          <div>
            <p className="text-sm text-[#858585]">Review Stage</p>
            <p className="mt-2 text-sm text-[#252525]">{request.stage}</p>
          </div>
          <div>
            <p className="text-sm text-[#858585]">Request By</p>
            <p className="mt-2 text-sm text-[#252525]">{request.requestedBy}</p>
          </div>
          <div>
            <p className="text-sm text-[#858585]">Request Date</p>
            <p className="mt-2 text-sm text-[#252525]">{request.date}</p>
          </div>
        </div>
        <div className="mt-6 border-b border-[#ECECEC] pb-6">
          <p className="text-sm text-[#858585]">Request Detail</p>
          <p className="mt-2 text-sm leading-6 text-[#252525]">
            {request.details}
          </p>
        </div>
        <div className="pt-6">
          <p className="text-sm font-medium text-[#252525]">Response</p>
          <p className="mt-3 rounded-xl border border-[#E7E7E7] bg-[#FCFCFC] p-4 text-sm leading-6 text-[#5D5D5D]">
            {request.response ?? "No response has been submitted."}
          </p>
          <ReviewerAttribution
            reviewerName={request.responseBy ?? companyName}
            timestamp={request.responseDate ?? "Just Now"}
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
    onSubmit(request, response.trim());
    setSuccess(true);
  };

  return (
    <ModalShell
      open
      title={request.id}
      subtitle={`${request.stage} • ${request.date} ${request.time} • ${request.requestedBy}`}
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
              {request.type}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">
              Review Stage<span className="text-[#D11313]"> *</span>
            </label>
            <div className="mt-2 flex h-12 items-center rounded border border-[#E7E7E7] px-4 text-sm text-[#4E4E4E]">
              {request.stage}
            </div>
          </div>
          <div>
            <p className="text-sm font-medium">Request Details</p>
            <p className="mt-2 rounded-xl border border-[#E7E7E7] bg-[#FCFCFC] p-4 text-sm leading-6 text-[#5D5D5D]">
              {request.details}
            </p>
            <ReviewerAttribution
              reviewerName={request.requestedBy}
              timestamp={`${request.date} ${request.time}`.trim()}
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
