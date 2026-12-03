"use client";

import { TYPOGRAPHY } from "@/constants/styles";
import { cn } from "@/lib/utils";
import type { FundraiserScreeningStatus } from "@/types/fundraiser-application";

interface StatusGuideCardProps {
    activeStatus: FundraiserScreeningStatus;
}

interface GuideEntry {
    status: FundraiserScreeningStatus;
    badgeLabel: string;
    description: string;
    badgeClass: string;
    activeBorderClass: string;
}

const GUIDE_ENTRIES: readonly GuideEntry[] = [
    {
        status: "PendingScreening",
        badgeLabel: "Pending Screening",
        description: "Submitted and awaiting initial review — view your application.",
        badgeClass: "bg-[#FFF9EB] text-[#D4A017] border-[#F3E2B3]",
        activeBorderClass: "border-[#F3E2B3] bg-[#FFFDF7]",
    },
    {
        status: "InformationRequested",
        badgeLabel: "Information Requested",
        description: "Antital needs more information — view the request, respond and resubmit.",
        badgeClass: "bg-[#F3F4F6] text-[#6B7280] border-[#E5E7EB]",
        activeBorderClass: "border-[#D1D5DB] bg-[#F9FAFB]",
    },
    {
        status: "PreApproved",
        badgeLabel: "Pre- Approved",
        description: "You may proceed to fundraising preparation — Create Fundraise becomes available.",
        badgeClass: "bg-[#F2F7E6] text-[#5B7A1A] border-[#D4E6A8]",
        activeBorderClass: "border-[#84A93C] bg-[#F9FCF3]",
    },
    {
        status: "Rejected",
        badgeLabel: "Rejected",
        description: "Your application did not pass initial screening — view the decision and next steps.",
        badgeClass: "bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]",
        activeBorderClass: "border-[#FCA5A5] bg-[#FFF8F8]",
    },
    {
        status: "UnderReassessment",
        badgeLabel: "Under Reassessment",
        description: "Antital is reviewing an earlier decision again — you will be notified of the outcome.",
        badgeClass: "bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]",
        activeBorderClass: "border-[#93C5FD] bg-[#F8FBFF]",
    },
];

export function StatusGuideCard({ activeStatus }: StatusGuideCardProps) {
    return (
        <section className="bg-white rounded-2xl border border-[#ECECEC] p-6 space-y-4">
            <h2 className="text-[18px] font-semibold text-[#1B1B1B]" style={TYPOGRAPHY.heading}>
                Status Guide
            </h2>

            <div className="space-y-3">
                {GUIDE_ENTRIES.map((entry) => {
                    const isCurrent = entry.status === activeStatus;

                    return (
                        <div
                            key={entry.status}
                            className={cn(
                                "rounded-xl border p-3 flex items-center gap-3.5 transition-colors",
                                isCurrent ? entry.activeBorderClass : "border-[#F3F4F6] bg-white opacity-80"
                            )}
                        >
                            <span
                                className={cn(
                                    "inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[11px] font-medium border shrink-0 min-w-[118px] text-center",
                                    entry.badgeClass
                                )}
                            >
                                {entry.badgeLabel}
                            </span>
                            <p className="text-[12px] text-[#4B5563] leading-snug" style={TYPOGRAPHY.body}>
                                {entry.description}
                            </p>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}