import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";

export function FundraiserDetailCard({
  title,
  children,
  action,
  className = "",
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`overflow-hidden rounded-xl border border-[#E0E7ED] bg-white ${className}`}
    >
      <div className="flex items-center justify-between border-b border-[#E7E7E7] px-4 py-4">
        <h2 className="text-base font-medium text-[#063C34]">{title}</h2>
        {action}
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}

export function FundraiserDetailDefinition({
  label,
  value,
  className = "",
}: {
  label: string;
  value: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <dt className="text-xs text-[#858585]">{label}</dt>
      <dd className="mt-2 text-sm leading-5 text-[#252525]">{value}</dd>
    </div>
  );
}

export function FundraiserCompanyLogo({
  src,
  className = "h-12 w-12",
  fallback,
}: {
  src?: string;
  className?: string;
  fallback?: ReactNode;
}) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E7E7E7] bg-white ${className}`}
    >
      {src ? (
        <>
          <span className="sr-only">Company logo</span>
          <CompanyLogoImage src={src} />
        </>
      ) : (
        fallback
      )}
    </span>
  );
}

function CompanyLogoImage({ src }: { src: string }) {
  return (
    <Image
      src={src}
      alt="Company logo"
      fill
      sizes="64px"
      unoptimized
      className="object-contain"
    />
  );
}

function statusClass(status: string, variant: "application" | "stage") {
  if (["Approved", "Pre-approved", "Submitted", "Cleared"].includes(status))
    return "border-[#BCE8B7] bg-[#F6FFF4] text-[#36A72E]";
  if (["Rejected", "Not Cleared"].includes(status))
    return "border-[#F1C6C6] bg-[#FFF9F9] text-[#D11313]";
  if (status === "Information Requested")
    return "border-[#DDCFF4] bg-[#FBF9FF] text-[#A790CE]";
  if (["Replacement Requested", "Changes Requested"].includes(status))
    return "border-[#D9C9F8] bg-[#FBF9FF] text-[#8A5CD1]";
  if (status === "Under Reassessment")
    return "border-[#C3AEE6] bg-[#F9F6FF] text-[#6B46C1]";
  if (["In Review", "InReview"].includes(status))
    return variant === "application"
      ? "border-[#C8DDF4] bg-[#F7FBFF] text-[#4282D5]"
      : "border-[#CFE2F8] bg-[#F7FBFF] text-[#448DD5]";
  if (status === "Reviewed")
    return "border-[#BCE8B7] bg-[#F6FFF4] text-[#36A72E]";
  return "border-[#F3DFB3] bg-[#FFFDF5] text-[#E9AA31]";
}

export function FundraiserStatusBadge({
  status,
  variant = "application",
}: {
  status: string;
  variant?: "application" | "stage";
}) {
  return (
    <Badge
      variant="outline"
      className={`rounded-md px-2 py-1 text-[11px] font-normal ${statusClass(status, variant)}`}
    >
      {status}
    </Badge>
  );
}
