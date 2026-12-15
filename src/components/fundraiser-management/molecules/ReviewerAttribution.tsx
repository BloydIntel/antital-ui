"use client";

import { TYPOGRAPHY } from "@/constants/styles";
import { UserAvatar } from "@/components/investor-management/organisms/UserAvatar";

interface ReviewerAttributionProps {
  reviewerName?: string;
  timestamp?: string;
  className?: string;
}

export function ReviewerAttribution({
  reviewerName,
  timestamp = "Just Now",
  className = "",
}: ReviewerAttributionProps) {
  const authorLabel = reviewerName || "Reviewer";

  return (
    <div
      className={`mt-3 flex items-center gap-2 text-[14px] text-[#858585] ${className}`}
      style={TYPOGRAPHY.body}
    >
      <UserAvatar
        size={26}
        name={authorLabel}
        className="bg-[#EAEAEA] !text-[#505050]"
      />
      <span>
        Added by {authorLabel} • {timestamp}
      </span>
    </div>
  );
}
