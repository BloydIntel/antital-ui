import { CheckCircle2, X, XCircle } from "lucide-react";

import { TYPOGRAPHY } from "@/constants/styles";

export function FundraiserStageApprovalBanner({
  stageName,
  nextStageLabel,
  onDismiss,
  variant = "approved",
  message,
  className = "",
}: {
  stageName: string;
  nextStageLabel: string;
  onDismiss: () => void;
  variant?: "approved" | "rejected";
  message?: string;
  className?: string;
}) {
  const isRejected = variant === "rejected";

  return (
    <div
      role={isRejected ? "alert" : "status"}
      className={`flex items-center justify-between gap-4 rounded-xl border bg-white px-5 py-4 ${
        isRejected ? "border-[#D4001A]" : "border-[#5DBA4D]"
      } ${className}`}
    >
      <div className="flex items-center gap-4">
        <span
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
            isRejected
              ? "bg-[#FFD2D3] text-[#D4001A]"
              : "bg-[#C8F2BA] text-[#36A72E]"
          }`}
        >
          {isRejected ? (
            <XCircle className="h-5 w-5" />
          ) : (
            <CheckCircle2 className="h-5 w-5" />
          )}
        </span>
        <div>
          <p
            className={`text-[18px] leading-6 ${
              isRejected ? "text-[#D4001A]" : "text-[#23851A]"
            }`}
            style={{ ...TYPOGRAPHY.body, fontWeight: 500 }}
          >
            {isRejected ? `${stageName} rejected.` : `${stageName} approved.`}
          </p>
          <p
            className="mt-1 text-[14px] leading-5 text-[#858585]"
            style={TYPOGRAPHY.body}
          >
            {message ??
              (isRejected
                ? `The application cannot progress to ${nextStageLabel}. Confidential committee comments are never shared with the fundraiser.`
                : `${nextStageLabel} is now available.`)}
          </p>
        </div>
      </div>
      <button
        type="button"
        aria-label={
          isRejected ? "Dismiss rejection message" : "Dismiss approval message"
        }
        onClick={onDismiss}
        className="cursor-pointer rounded-md p-1.5 text-[#252525] transition-colors hover:bg-[#F3F4F6]"
      >
        <X className="h-5 w-5" />
      </button>
    </div>
  );
}
