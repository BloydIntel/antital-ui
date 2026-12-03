"use client";

import { CheckCircle2, Clock } from "lucide-react";
import { TYPOGRAPHY } from "@/constants/styles";
import { cn } from "@/lib/utils";
import type { FundraiserKycVerificationItem } from "@/types/fundraiser-application";

interface KycVerificationCardProps {
    items: FundraiserKycVerificationItem[];
    representativeFullName?: string | null;
    kycApprovedAtLabel?: string | null;
}

export function KycVerificationCard({
    items,
    representativeFullName,
    kycApprovedAtLabel,
}: KycVerificationCardProps) {
    const allVerified = items.length > 0 && items.every((item) => item.status === "Verified");

    return (
        <section className="bg-white rounded-2xl border border-[#ECECEC] p-6 space-y-5">
            <h2 className="text-[18px] font-semibold text-[#1B1B1B]" style={TYPOGRAPHY.heading}>
                KYC Verification
            </h2>

            <div className="divide-y divide-[#F3F4F6]">
                {items.map((item) => {
                    const isVerified = item.status === "Verified";

                    return (
                        <div
                            key={item.key}
                            className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
                        >
                            <div className="min-w-0">
                                <p className="text-[14px] font-medium text-[#1B1B1B]" style={TYPOGRAPHY.body}>
                                    {item.label}
                                </p>
                                <p className="text-[12px] text-[#6B7280] truncate mt-0.5">
                                    {item.fileName || "No document attached"}
                                </p>
                            </div>

                            <span
                                className={cn(
                                    "inline-flex items-center px-2.5 py-1 rounded-md text-[12px] font-medium border shrink-0",
                                    isVerified
                                        ? "bg-[#F2F7E6] text-[#5B7A1A] border-[#D4E6A8]"
                                        : "bg-[#FFF9EB] text-[#D4A017] border-[#F3E2B3]"
                                )}
                            >
                                {isVerified ? "Verified" : "Pending Verification"}
                            </span>
                        </div>
                    );
                })}
            </div>

            {allVerified ? (
                <div className="rounded-xl bg-[#F4F8EC] border border-[#CFE0A3] p-3.5 flex items-start gap-2.5 text-[13px] text-[#3F5216]">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#5B7A1A]" />
                    <p className="leading-relaxed">
                        KYC approved.
                        {representativeFullName ? ` ${representativeFullName}'s` : " Representative"} identity and address were verified
                        {kycApprovedAtLabel ? ` on ${kycApprovedAtLabel}` : ""}.
                    </p>
                </div>
            ) : (
                <div className="rounded-xl bg-[#EEF5FF] border border-[#CFE1FC] p-3.5 flex items-start gap-2.5 text-[13px] text-[#2563EB]">
                    <Clock className="w-4 h-4 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                        Antital is verifying your representative&apos;s identity documents. We will notify you once verification is complete.
                    </p>
                </div>
            )}
        </section>
    );
}