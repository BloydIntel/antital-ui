"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AtSign, Calendar, Plus } from "lucide-react";

import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import { Textarea } from "@/components/ui/textarea";
import { MultiStepWorkflowDialog } from "@/components/fundraiser-management/molecules/MultiStepWorkflowDialog";
import { type WorkflowStepItem } from "@/components/fundraiser-management/molecules/WorkflowStepper";
import { ReviewerAttribution } from "@/components/fundraiser-management/molecules/ReviewerAttribution";
import { SelectField } from "@/components/fundraiser-management/molecules/SelectField";
import { formatDate } from "@/services/adminFundraiserApplicationsService";
import { OnboardingInput } from "@/components/onboarding/molecules/OnboardingInput";

export type RegulatoryDecisionOutcome = "Cleared" | "Not-Cleared";

export interface RegulatoryEvidenceOption {
  id: string;
  label: string;
  fileName: string;
}

export interface RegulatoryDecisionPayload {
  decision: RegulatoryDecisionOutcome;
  decisionDate: string;
  formattedDate: string;
  evidenceDocumentId: string;
  evidenceDocumentName: string;
  note: string;
}

interface RecordRegulatoryDecisionDialogProps {
  open: boolean;
  companyName: string;
  reviewerName?: string;
  evidenceOptions: RegulatoryEvidenceOption[];
  successActionLabel?: string;
  onClose: () => void;
  onDecisionConfirm?: (
    payload: RegulatoryDecisionPayload,
  ) => void | Promise<void>;
}

const DECISION_STEPS: WorkflowStepItem[] = [
  { step: 1, label: "Regulatory Decision" },
  { step: 2, label: "Comments" },
  { step: 3, label: "Confirm" },
];

const DECISION_OPTIONS = [
  { value: "Cleared", label: "Cleared" },
  { value: "Not-Cleared", label: "Not Cleared" },
];

const CONFIRM_DECISION_OPTIONS = [
  { value: "Cleared", label: "Cleared" },
  { value: "Not-Cleared", label: "Not Cleared" },
];

function toIsoDateFromInput(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return `${trimmed}T00:00:00Z`;
  }
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (!match) return "";
  const [, mm, dd, yyyy] = match;
  return `${yyyy}-${mm}-${dd}T00:00:00Z`;
}

export function RecordRegulatoryDecisionDialog({
  open,
  companyName,
  reviewerName,
  evidenceOptions,
  successActionLabel,
  onClose,
  onDecisionConfirm,
}: RecordRegulatoryDecisionDialogProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [decision, setDecision] =
    useState<RegulatoryDecisionOutcome>("Cleared");
  const [decisionDate, setDecisionDate] = useState("");
  const [evidenceDocumentId, setEvidenceDocumentId] = useState("");
  const [note, setNote] = useState("");
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const wasOpen = useRef(false);

  useEffect(() => {
    if (open && !wasOpen.current) {
      setStep(1);
      setDecision("Cleared");
      setDecisionDate("");
      setEvidenceDocumentId(evidenceOptions[0]?.id ?? "");
      setNote("");
      setSuccess(false);
      setError(null);
    }
    wasOpen.current = open;
  }, [evidenceOptions, open]);

  const hasUnsavedChanges =
    !success && Boolean(decisionDate.trim() || note.trim());

  const handleRequestCancel = useCallback(() => {
    if (
      hasUnsavedChanges &&
      !window.confirm("Discard your unsaved regulatory decision?")
    ) {
      return;
    }
    onClose();
  }, [hasUnsavedChanges, onClose]);

  if (!open) return null;

  const selectedEvidence =
    evidenceOptions.find((item) => item.id === evidenceDocumentId) ??
    evidenceOptions[0];

  const isConfirmStep = step === 3;
  const title = isConfirmStep ? "Confirm Review" : "Record Regulatory Decision";
  const subtitle = isConfirmStep
    ? "Check the summary below before finalizing your decision"
    : undefined;

  const canProceedFromStep1 = Boolean(
    toIsoDateFromInput(decisionDate) && selectedEvidence,
  );
  const canSubmit = Boolean(canProceedFromStep1 && note.trim());

  const handleStep1Next = () => {
    if (!toIsoDateFromInput(decisionDate)) {
      setError("Please enter a valid Date of Regulatory Decision.");
      return;
    }
    if (!selectedEvidence) {
      setError("Please upload and select an evidence document first.");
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
    if (!canSubmit || !selectedEvidence) return;
    setError(null);

    const parsedIso = toIsoDateFromInput(decisionDate);

    try {
      await onDecisionConfirm?.({
        decision,
        decisionDate: decisionDate.trim(),
        formattedDate: parsedIso ? formatDate(parsedIso) : decisionDate.trim(),
        evidenceDocumentId: selectedEvidence.id,
        evidenceDocumentName: selectedEvidence.label,
        note: note.trim(),
      });
      setSuccess(true);
    } catch {
      setError(
        "We couldn't submit this action. Please review the application state and try again.",
      );
    }
  };

  const isCleared = decision === "Cleared";
  const confirmLabel = isCleared ? "Confirm Clearance" : "Not Cleared";

  const footer = (
    <>
      <OnboardingButton
        variant="plain"
        label={step === 1 ? "Cancel" : "Previous"}
        onClick={
          step === 1
            ? handleRequestCancel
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
          label="Next"
          disabled={!canProceedFromStep1}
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
          variant={isCleared ? "solid" : "danger"}
          label={confirmLabel}
          disabled={!canSubmit}
          onClick={handleConfirm}
          className="my-0 !h-10 w-fit !px-5 !py-2 !text-sm !font-normal"
        />
      )}
    </>
  );

  return (
    <MultiStepWorkflowDialog
      open
      title={title}
      subtitle={subtitle}
      closeLabel={`Close ${title}`}
      maxWidthClassName="max-w-[640px]"
      steps={DECISION_STEPS}
      currentStep={step}
      hasUnsavedChanges={hasUnsavedChanges}
      confirmDiscardMessage="Discard your unsaved regulatory decision?"
      error={error}
      success={success}
      successConfig={{
        title: "Decision submitted successfully",
        titleId: "regulatory-decision-success-title",
        description: (
          <>
            You&apos;ve successfully submitted the decision for regulatory
            clearance on “{companyName}”
          </>
        ),
        closeLabel: "Close regulatory confirmation",
        actionLabel: successActionLabel ?? "Back to Applicant page",
      }}
      onClose={onClose}
      footer={footer}
    >
      {step === 1 && (
        <div className="space-y-5">
          <SelectField
            label="Regulator's decision"
            required
            value={decision}
            options={DECISION_OPTIONS}
            onChange={(value) => {
              setError(null);
              setDecision(value === "Not-Cleared" ? "Not-Cleared" : "Cleared");
            }}
          />

          <div>
            <label
              htmlFor="regulatory-decision-date"
              className="text-[14px] font-medium text-[#252525]"
            >
              Date of Regulatory Decision
              <span className="text-[#D4001A]">*</span>
            </label>
            <OnboardingInput
              type="date"
              value={decisionDate}
              onChange={(event) => {
                setError(null);
                setDecisionDate(event.target.value);
              }}
              className="!pb-0 mt-2"
              inputAreaStyle="bg-white border border-[#EAEAEA] focus:ring-1 text-sm"
              icon={Calendar}
            />
          </div>

          <SelectField
            label="Evidence document"
            required
            value={evidenceDocumentId}
            options={evidenceOptions.map((item) => ({
              value: item.id,
              label: item.label,
            }))}
            onChange={(value) => {
              setError(null);
              setEvidenceDocumentId(value);
            }}
          />
        </div>
      )}

      {step === 2 && (
        <div>
          <label
            htmlFor="regulatory-note"
            className="text-[16px] font-medium text-[#252525]"
          >
            Internal Notes (Visible to committee only)
            <span className="text-[#D4001A]">*</span>
          </label>
          <div className="mt-2 rounded-lg border border-[#E2E8F0] bg-white p-4 transition-colors focus-within:border-[#A7B832] focus-within:ring-1 focus-within:ring-[#A7B832]">
            <Textarea
              id="regulatory-note"
              value={note}
              onChange={(event) => {
                setError(null);
                setNote(event.target.value);
              }}
              placeholder="Add internal note"
              className="min-h-[96px] resize-none border-0 bg-transparent p-0 text-sm text-[#252525] shadow-none focus-visible:ring-0"
            />
            <div className="mt-3 flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setNote((prev) => (prev ? `${prev} @` : "@"))}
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
          </div>
        </div>
      )}

      {isConfirmStep && (
        <div className="space-y-4">
          <SelectField
            label="Regulator's decision"
            required
            value={decision}
            options={CONFIRM_DECISION_OPTIONS}
            onChange={(value) => {
              setError(null);
              setDecision(value === "Not-Cleared" ? "Not-Cleared" : "Cleared");
            }}
            labelClassName="text-[16px] font-medium text-[#252525]"
            selectClassName="border-[#EAEAEA]"
          />

          <div className="grid gap-3 rounded-lg border border-[#EAEAEA] bg-[#FBFBFB] p-4 sm:grid-cols-2">
            <div>
              <span className="text-xs font-medium text-[#858585]">
                Date of Regulatory Decision
              </span>
              <p className="mt-1 text-sm text-[#252525]">
                {decisionDate || "—"}
              </p>
            </div>
            <div>
              <span className="text-xs font-medium text-[#858585]">
                Evidence document
              </span>
              <p className="mt-1 text-sm text-[#252525]">
                {selectedEvidence?.label ?? "—"}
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
            <div className="mt-2 rounded-lg border border-[#EAEAEA] bg-[#FBFBFB] p-4">
              <p className="whitespace-pre-wrap text-sm leading-6 text-[#525252]">
                {note.trim()}
              </p>
            </div>
            <ReviewerAttribution reviewerName={reviewerName} />
          </div>
        </div>
      )}
    </MultiStepWorkflowDialog>
  );
}
