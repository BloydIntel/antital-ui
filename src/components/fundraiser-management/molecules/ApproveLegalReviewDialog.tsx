"use client";

import { FileText, X } from "lucide-react";
import { useEffect, useState } from "react";

import { SuccessDialogContent } from "@/components/fundraiser-management/molecules/SuccessDialogContent";
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import { Textarea } from "@/components/ui/textarea";

interface ApproveLegalReviewDialogProps {
  open: boolean;
  companyName: string;
  reviewName?: string;
  onClose: () => void;
  onConfirm: () => void;
}

export function ApproveLegalReviewDialog({
  open,
  companyName,
  reviewName = "Legal Review",
  onClose,
  onConfirm,
}: ApproveLegalReviewDialogProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [reviewNote, setReviewNote] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!open) return;
    setStep(1);
    setReviewNote("");
    setSuccess(false);
  }, [open]);

  if (!open) return null;

  const close = () => {
    setStep(1);
    setReviewNote("");
    setSuccess(false);
    onClose();
  };

  if (success) {
    return (
      <div
        className="fixed inset-0 z-[95] flex items-center justify-center bg-black/55 p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="approve-review-success-title"
      >
        <div className="w-full max-w-[480px] overflow-hidden rounded-2xl bg-white shadow-2xl">
          <SuccessDialogContent
            title="Review Approved successfully"
            titleId="approve-review-success-title"
            description={
              <>
                You&apos;ve successfully Approved the {reviewName.toLowerCase()}{" "}
                for {companyName}
              </>
            }
            closeLabel="Close approval confirmation"
            actionLabel="Back to Applicant page"
            onClose={close}
          />
        </div>
      </div>
    );
  }

  const canContinue = step !== 2 || Boolean(reviewNote.trim());

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="approve-review-title"
    >
      <div className="flex max-h-[calc(100vh-2rem)] w-full max-w-[720px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-[#ECECEC] px-6 py-5">
          <h2 id="approve-review-title" className="text-lg font-semibold">
            Approve {reviewName}
          </h2>
          <button
            type="button"
            aria-label={`Close Approve ${reviewName}`}
            onClick={close}
            className="rounded-full p-1 text-[#81918E] hover:bg-[#F4F5F5]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="min-h-0 overflow-y-auto px-6 py-6">
          <div className="mb-8 grid grid-cols-3">
            {["Confirm Submission", "Review Note", "Confirm"].map(
              (label, index) => {
                const itemStep = (index + 1) as 1 | 2 | 3;
                const active = itemStep <= step;
                return (
                  <div
                    key={label}
                    className="relative text-center after:absolute after:left-1/2 after:top-4 after:h-px after:w-full after:bg-[#DDE4E2] last:after:hidden"
                  >
                    <span
                      className={`relative z-10 mx-auto flex h-8 w-8 items-center justify-center rounded-full border text-xs ${active ? "border-[#35645C] bg-[#35645C] text-white" : "border-[#DDE4E2] bg-white text-[#858585]"}`}
                    >
                      {itemStep}
                    </span>
                    <span
                      className={`relative z-10 mt-2 block text-xs ${active ? "text-[#35645C]" : "text-[#858585]"}`}
                    >
                      {label}
                    </span>
                  </div>
                );
              },
            )}
          </div>
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-medium">
                  Are you sure you want to Approve this {reviewName}?
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#858585]">
                  You&apos;re about to Approve this {reviewName} for{" "}
                  {companyName}. Once you approve, the review will be recorded
                  and the due diligence process can proceed to the next stage
                </p>
              </div>
            </div>
          )}
          {step === 2 && (
            <div>
              <label htmlFor="review-note" className="text-sm font-medium">
                Review Note <span className="text-[#D11313]">*</span>
              </label>
              <Textarea
                id="review-note"
                aria-label="Review Note"
                value={reviewNote}
                onChange={(event) => setReviewNote(event.target.value)}
                placeholder="Add review note"
                className="mt-3 min-h-[128px] resize-none bg-[#FBFBFB]"
              />
              <div className="mt-2 text-xs text-[#858585]">⌕ Attach</div>
            </div>
          )}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">Review Note</p>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="text-sm text-[#8DA91B]"
                  >
                    Edit
                  </button>
                </div>
                <p className="mt-2 rounded-xl border border-[#E7E7E7] bg-[#FCFCFC] p-4 text-sm leading-6 text-[#5D5D5D]">
                  {reviewNote}
                </p>
                <div className="mt-3 flex items-center gap-2 text-xs text-[#858585]">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E7E7E7] font-medium text-[#5D5D5D]">
                    TA
                  </span>
                  <span>
                    Added by Temi Adisa <span aria-hidden="true">•</span> Just
                    Now
                  </span>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium">Attached Document</p>
                <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-[#E7E7E7] p-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E7E7E7] text-[#858585]">
                      <FileText className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-medium">Internal Report</p>
                      <p className="mt-1 text-xs text-[#858585]">17.2 MB</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="shrink-0 text-sm font-medium text-[#A7B832]"
                  >
                    View Document
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="flex shrink-0 items-center justify-between border-t border-[#ECECEC] px-6 py-5">
          <OnboardingButton
            variant="plain"
            label={step === 1 ? "Cancel" : "Previous"}
            onClick={() =>
              step === 1
                ? close()
                : setStep((value) => (value - 1) as 1 | 2 | 3)
            }
            className="my-0 !h-10 !w-fit !px-4 !py-2 !text-sm !font-normal"
          />
          {step < 3 ? (
            <OnboardingButton
              label={step === 1 ? "Yes, I’m sure" : "Continue"}
              disabled={!canContinue}
              onClick={() => setStep((value) => (value + 1) as 1 | 2 | 3)}
              className="my-0 !h-10 !w-fit !px-10 !py-2 !text-sm !font-normal"
            />
          ) : (
            <OnboardingButton
              label="Confirm"
              onClick={() => {
                onConfirm();
                setSuccess(true);
              }}
              className="my-0 !h-10 !w-fit !px-10 !py-2 !text-sm !font-normal"
            />
          )}
        </div>
      </div>
    </div>
  );
}
