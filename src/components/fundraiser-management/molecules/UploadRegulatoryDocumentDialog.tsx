"use client";

import { useEffect, useState, type MouseEvent } from "react";

import { ModalShell } from "@/components/fundraiser-management/molecules/ModalShell";
import { SelectField } from "@/components/fundraiser-management/molecules/SelectField";
import { SuccessDialogContent } from "@/components/fundraiser-management/molecules/SuccessDialogContent";
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import { UploadSection } from "@/components/onboarding/molecules/UploadSection";
import { formatDate } from "@/services/adminFundraiserApplicationsService";
import { OnboardingInput } from "@/components/onboarding/molecules/OnboardingInput";
import { Calendar } from "lucide-react";

export const REGULATORY_UPLOAD_TYPES = [
  "Upload Correspondence",
  "Clearance Document",
  "Regulatory Filing",
  "Approval Letter",
] as const;

export type RegulatoryUploadType = (typeof REGULATORY_UPLOAD_TYPES)[number];

export interface RegulatoryUploadPayload {
  uploadType: RegulatoryUploadType;
  file: File;
  dateReceived: string;
  formattedDate: string;
}

interface UploadRegulatoryDocumentDialogProps {
  open: boolean;
  companyName: string;
  onClose: () => void;
  onSubmit: (payload: RegulatoryUploadPayload) => void;
}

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

export function UploadRegulatoryDocumentDialog({
  open,
  companyName,
  onClose,
  onSubmit,
}: UploadRegulatoryDocumentDialogProps) {
  const [uploadType, setUploadType] = useState<RegulatoryUploadType>(
    "Upload Correspondence",
  );
  const [file, setFile] = useState<File | null>(null);
  const [dateReceived, setDateReceived] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setUploadType("Upload Correspondence");
    setFile(null);
    setDateReceived("");
    setSubmitted(false);
    setError(null);
  }, [open]);

  if (!open) return null;

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  if (submitted) {
    const titleId = "upload-regulatory-document-success-title";
    return (
      <div
        className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={handleBackdropClick}
      >
        <div className="w-full max-w-[480px] overflow-hidden rounded-2xl bg-white shadow-2xl">
          <SuccessDialogContent
            title="Regulatory Document Uploaded"
            titleId={titleId}
            description={
              <>
                You&apos;ve successfully uploaded{" "}
                <span className="font-medium text-[#252525]">
                  {file?.name ?? uploadType}
                </span>{" "}
                for “{companyName}”.
              </>
            }
            closeLabel="Close upload confirmation"
            actionLabel="Back to Regulatory Clearance"
            onClose={onClose}
          />
        </div>
      </div>
    );
  }

  const handleSubmit = () => {
    const parsedIso = toIsoDateFromInput(dateReceived);
    if (!file) {
      setError("Please attach a PDF or PowerPoint file (up to 25MB).");
      return;
    }
    if (!parsedIso) {
      setError("Please enter a valid Date Received (MM/DD/YYYY).");
      return;
    }

    setError(null);
    onSubmit({
      uploadType,
      file,
      dateReceived: dateReceived.trim(),
      formattedDate: formatDate(parsedIso),
    });
    setSubmitted(true);
  };

  const canSubmit = Boolean(file && toIsoDateFromInput(dateReceived));

  return (
    <ModalShell
      open
      title="Upload Regulatory Document"
      closeLabel="Close Upload Regulatory Document"
      maxWidthClassName="max-w-[640px]"
      zIndexClassName="z-[90]"
      onClose={onClose}
      footer={
        <>
          <OnboardingButton
            type="button"
            variant="plain"
            label="Cancel"
            onClick={onClose}
            className="my-0 !h-11 w-fit !px-6 !py-2.5 !text-sm !font-normal"
          />
          <OnboardingButton
            type="button"
            label="Submit"
            disabled={!canSubmit}
            onClick={handleSubmit}
            className="my-0 !h-11 !max-w-[240px] bg-[#003C34] text-white disabled:cursor-not-allowed disabled:opacity-60"
          />
        </>
      }
    >
      <div className="space-y-5">
        <SelectField
          label="Upload type"
          required
          value={uploadType}
          options={REGULATORY_UPLOAD_TYPES.map((item) => ({
            value: item,
            label: item,
          }))}
          onChange={(value) => {
            setError(null);
            setUploadType(value as RegulatoryUploadType);
          }}
        />

        <UploadSection
          label="Add file"
          value={file}
          onUpload={(nextFile) => {
            setError(null);
            setFile(nextFile);
          }}
          documentsOnly
          maxFileSizeMb={25}
          helperText="Click here to upload, or drag and drop files (PDF and PowerPoint (PPT, PPTX) up to 25MB are supported)"
          infoText="Mandatory. PDF or PowerPoint, maximum 25 MB."
          isError={Boolean(error && !file)}
        />

        <div>
          <label
            htmlFor="regulatory-date-received"
            className="block text-[16px] font-medium text-[#252525] pb-2"
          >
            Date Received <span className="text-[#D4001A]">*</span>
          </label>
          <OnboardingInput
            type="date"
            value={dateReceived}
            onChange={(event) => {
              setError(null);
              setDateReceived(event.target.value);
            }}
            inputAreaStyle="bg-white border border-[#EAEAEA] focus:ring-1 text-sm"
            icon={Calendar}
          />
        </div>

        {error && (
          <p role="alert" className="text-xs text-[#D4001A]">
            {error}
          </p>
        )}
      </div>
    </ModalShell>
  );
}
