"use client";

import { ChevronDown, X } from "lucide-react";

import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import { Textarea } from "@/components/ui/textarea";
import { useDialogDismiss } from "@/hooks/use-dialog-dismiss";
import { TYPOGRAPHY } from "@/constants/styles";
import { UserAvatar } from "@/components/investor-management/organisms/UserAvatar";

export interface CommitteeChangeRequestViewItem {
  id: string;
  type: string;
  stage: string;
  date: string;
  time: string;
  status: string;
  requestedBy: string;
  details: string;
  internalNote?: string;
  responseMessage?: string;
  responseAuthor?: string;
  responseTimestamp?: string;
}

interface CommitteeChangeRequestViewDialogProps {
  request: CommitteeChangeRequestViewItem | null;
  reviewerName?: string;
  onClose: () => void;
}

export function CommitteeChangeRequestViewDialog({
  request,
  reviewerName,
  onClose,
}: CommitteeChangeRequestViewDialogProps) {
  const { handleBackdropClick } = useDialogDismiss({
    open: Boolean(request),
    onDismiss: onClose,
  });

  if (!request) return null;

  const isOpenStatus = request.status.toLowerCase() === "open";
  const statusBadgeLabel = isOpenStatus ? "Pending" : request.status;
  const requesterLabel = request.requestedBy || reviewerName || "Reviewer";

  const trimmedResponse = request.responseMessage?.trim() ?? "";
  const hasResponseMessage = trimmedResponse.length > 0;
  const responderLabel = request.responseAuthor || reviewerName || "Reviewer";

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="change-request-detail-title"
      onClick={handleBackdropClick}
    >
      <div className="flex max-h-[calc(100vh-2rem)] w-full max-w-[640px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-[#ECECEC] px-6 py-5">
          <div className="flex items-center gap-2.5">
            <h2
              id="change-request-detail-title"
              className="text-lg font-medium text-[#252525]"
              style={{ ...TYPOGRAPHY.body, fontWeight: 500 }}
            >
              {request.id}
            </h2>
            <span className="inline-flex items-center rounded border border-[#EAEAEA] bg-[#FCFCFC] px-2.5 py-0.5 text-xs text-[#858585]">
              {statusBadgeLabel}
            </span>
          </div>

          <button
            type="button"
            aria-label={`Close ${request.id}`}
            onClick={onClose}
            className="cursor-pointer rounded-full p-1 text-[#81918E] hover:bg-[#F4F5F5]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="min-h-0 space-y-5 overflow-y-auto px-6 py-6">
          <div>
            <label
              htmlFor="detail-request-type"
              className="text-[16px] font-medium text-[#252525]"
            >
              Change Request Type<span className="text-[#D4001A]">*</span>
            </label>
            <div className="relative mt-2">
              <select
                id="detail-request-type"
                value={request.type}
                disabled
                onChange={() => {}}
                className="h-11 w-full appearance-none rounded-sm border border-[#EAEAEA] bg-[#FCFCFC] px-3.5 pr-10 text-sm text-[#252525] outline-none disabled:opacity-100"
              >
                <option value={request.type}>{request.type}</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525252]" />
            </div>
          </div>

          <div>
            <label
              htmlFor="detail-review-stage"
              className="text-[16px] font-medium text-[#252525]"
            >
              Review Stage<span className="text-[#D4001A]">*</span>
            </label>
            <div className="relative mt-2">
              <select
                id="detail-review-stage"
                value={request.stage}
                disabled
                onChange={() => {}}
                className="h-11 w-full appearance-none rounded-sm border border-[#EAEAEA] bg-[#FCFCFC] px-3.5 pr-10 text-sm text-[#252525] outline-none disabled:opacity-100"
              >
                <option value={request.stage}>{request.stage}</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525252]" />
            </div>
          </div>

          <div>
            <span className="block text-[16px] font-medium text-[#252525]">
              Request Details
            </span>
            <div className="mt-2 rounded-md border border-[#EAEAEA] bg-[#FCFCFC] p-4">
              <p className="whitespace-pre-wrap text-sm leading-6 text-[#525252]">
                {request.details}
              </p>
            </div>
          </div>

          <div>
            <span className="block text-[16px] font-medium text-[#252525]">
              Internal Notes
            </span>
            <div className="mt-2 rounded-lg border border-[#EAEAEA] bg-[#FCFCFC] p-4">
              <p className="whitespace-pre-wrap text-sm leading-6 text-[#525252]">
                {request.internalNote?.trim()}
              </p>
            </div>
            <div
              className="mt-3 flex items-center gap-2 text-[14px] text-[#858585]"
              style={TYPOGRAPHY.body}
            >
              <UserAvatar
                size={26}
                name={requesterLabel}
                className="bg-[#EAEAEA] !text-[#505050]"
              />
              <span>
                Added by {requesterLabel} • {request.time || "Just Now"}
              </span>
            </div>
          </div>

          {hasResponseMessage && (
            <div>
              <span className="block text-[16px] font-medium text-[#252525] border-t border-[#EAEAEA] pt-6">
                Reviewer Response
              </span>
              <Textarea
                readOnly
                value={trimmedResponse}
                aria-label="Reviewer Response"
                className="mt-2 min-h-[104px] resize-none rounded-md border-[#EAEAEA] bg-[#FCFCFC] text-sm leading-6 text-[#525252]"
              />
              <div
                className="mt-3 flex items-center gap-2 text-[14px] text-[#858585]"
                style={TYPOGRAPHY.body}
              >
                <UserAvatar
                  size={26}
                  name={responderLabel}
                  className="bg-[#EAEAEA] !text-[#505050]"
                />
                <span>
                  Added by {responderLabel} •{" "}
                  {request.responseTimestamp || "Just Now"}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center justify-center border-t border-[#ECECEC] px-6 py-4">
          <OnboardingButton
            variant="plain"
            label="Close"
            onClick={onClose}
            className="my-0 !h-10 !w-full !px-6 !py-2 !text-sm !font-normal"
          />
        </div>
      </div>
    </div>
  );
}
