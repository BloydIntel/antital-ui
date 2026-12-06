"use client";

import { TYPOGRAPHY } from "@/constants/styles";
import { cn } from "@/lib/utils";
import type { FundraiserScreeningStatus } from "@/types/fundraiser-application";
import { STATUS_BADGE_STYLES } from "./ApplicationOverviewCard";

interface StatusGuideCardProps {
    activeStatus: FundraiserScreeningStatus;
}

interface GuideEntry {
    status: FundraiserScreeningStatus;
    description: string;
    activeCardClass: string;
    activeBadgeBorderClass: string;
}

const GUIDE_ENTRIES: readonly GuideEntry[] = [
    {
        status: "PendingScreening",
        description: "Submitted and awaiting initial review — view your application.",
        activeCardClass: "border-[#F4B942] bg-[#FDF5E3]",
        activeBadgeBorderClass: "border-[#F8D58E]",
    },
    {
        status: "InformationRequested",
        description: "Antital needs more information — view the request, respond and resubmit.",
        activeCardClass: "border-[#6E64D8] bg-[#EBE9FD]",
        activeBadgeBorderClass: "border-[#C3AEE6]",
    },
    {
        status: "PreApproved",
        description: "You may proceed to fundraising preparation — Create Fundraise becomes available.",
        activeCardClass: "border-[#3A8721] bg-[#FAFFF2]",
        activeBadgeBorderClass: "border-[#3A8721]",
    },
    {
        status: "Rejected",
        description: "Your application did not pass initial screening — view the decision and next steps.",
        activeCardClass: "border-[#F6C7C8] bg-[#FCEDED]",
        activeBadgeBorderClass: "border-[#F6C7C8]",
    },
    {
        status: "UnderReassessment",
        description: "Antital is reviewing an earlier decision again — you will be notified of the outcome.",
        activeCardClass: "border-[#4382CB] bg-[#E4EEFB]",
        activeBadgeBorderClass: "border-[#3F5F8D]",
    },
];

export function StatusGuideCard({ activeStatus }: StatusGuideCardProps) {
    return (
        <section className="bg-white rounded-lg border border-[#ECECEC] space-y-4">
            <h2
                className="text-[16px] text-[#1B1B1B] border-b border-[#EAEAEA] p-4"
                style={{ ...TYPOGRAPHY.body, fontWeight: 500 }}
            >
                Status Guide
            </h2>

            <div className="space-y-3 p-4">
                {GUIDE_ENTRIES.map((entry) => {
                    const isCurrent = entry.status === activeStatus;
                    const badge = STATUS_BADGE_STYLES[entry.status];

                    return (
                        <div
                            key={entry.status}
                            className={cn(
                                "rounded-lg border p-2 flex items-center gap-3.5 transition-colors",
                                isCurrent ? entry.activeCardClass : "border-[#F3F4F6] bg-white opacity-80"
                            )}
                        >
                            <span
                                className={cn(
                                    "inline-flex items-center justify-center px-2.5 py-1 rounded-md text-[11px] font-medium border shrink-0 w-[143px] text-center",
                                    badge.className,
                                    isCurrent && entry.activeBadgeBorderClass
                                )}
                            >
                                {badge.label}
                            </span>
                            <p
                                className={cn(
                                    "text-[14px]",
                                    isCurrent ? "text-[#1B1B1B]" : "text-[#A8A8A8]"
                                )}
                                style={TYPOGRAPHY.body}
                            >
                                {entry.description}
                            </p>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}