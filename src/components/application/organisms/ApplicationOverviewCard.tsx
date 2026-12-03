"use client";

import { ArrowRight, Clock, Lock } from "lucide-react";
import { TYPOGRAPHY } from "@/constants/styles";
import { cn } from "@/lib/utils";
import type { FundraiserScreeningStatus } from "@/types/fundraiser-application";

interface ApplicationOverviewCardProps {
    companyName: string;
    applicationReference: string;
    submissionDateLabel: string;
    status: FundraiserScreeningStatus;
    onCreateFundraise?: () => void;
}

const STATUS_BADGE_STYLES: Record<
    FundraiserScreeningStatus,
    { label: string; className: string }
> = {
    PendingScreening: {
        label: "Pending Screening",
        className: "bg-[#FFF9EB] text-[#D4A017] border-[#F3E2B3]",
    },
    InformationRequested: {
        label: "Information Requested",
        className: "bg-[#FFF9EB] text-[#D4A017] border-[#F3E2B3]",
    },
    PreApproved: {
        label: "Pre-Approved",
        className: "bg-[#F2F7E6] text-[#5B7A1A] border-[#D4E6A8]",
    },
    Rejected: {
        label: "Rejected",
        className: "bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]",
    },
    UnderReassessment: {
        label: "Under Reassessment",
        className: "bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]",
    },
};

export function ApplicationOverviewCard({
    companyName,
    applicationReference,
    submissionDateLabel,
    status,
    onCreateFundraise,
}: ApplicationOverviewCardProps) {
    const badge = STATUS_BADGE_STYLES[status];
    const isPreApproved = status === "PreApproved";

    return (
        <section className="bg-white rounded-2xl border border-[#ECECEC] p-6 space-y-5">
            <h2 className="text-[18px] font-semibold text-[#1B1B1B]" style={TYPOGRAPHY.heading}>
                Application Overview
            </h2>

            <dl className="space-y-3.5 text-[14px]" style={TYPOGRAPHY.body}>
                <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#6B7280]">Company Name</dt>
                    <dd className="font-medium text-[#1B1B1B] text-right">{companyName}</dd>
                </div>

                <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#6B7280]">Application Reference</dt>
                    <dd className="font-medium text-[#1B1B1B] text-right">{applicationReference}</dd>
                </div>

                <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#6B7280]">Submission Date</dt>
                    <dd className="font-medium text-[#1B1B1B] text-right">{submissionDateLabel}</dd>
                </div>

                <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#6B7280]">Current Status</dt>
                    <dd>
                        <span
                            className={cn(
                                "inline-flex items-center px-2.5 py-1 rounded-md text-[12px] font-medium border",
                                badge.className
                            )}
                        >
                            {badge.label}
                        </span>
                    </dd>
                </div>
            </dl>

            {isPreApproved ? (
                <div className="space-y-4 pt-1">
                    <div className="rounded-xl bg-[#F4F8EC] border border-[#CFE0A3] p-4 space-y-2.5 text-[13px] text-[#3F5216]">
                        <p className="font-medium leading-relaxed">
                            Congratulations! Your company has been pre-approved to proceed with fundraising preparation on Antital. You can now create your fundraising campaign.
                        </p>
                        <p className="text-[#4B5563] leading-relaxed">
                            <strong className="font-semibold text-[#1F2937]">Important Notice:</strong> This milestone is a preliminary clearance and does not constitute final listing approval. Your application must first successfully clear the upcoming Due Diligence &amp; Verification stage, where all submitted company information, financials, and legal structures will be formally audited.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onCreateFundraise}
                        className="w-full h-11 rounded-lg bg-[#2D4739] hover:bg-[#23382D] text-white text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                        <span>Create Fundraise</span>
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </div>
            ) : (
                <div className="space-y-3 pt-1">
                    <div className="rounded-xl bg-[#EEF5FF] border border-[#CFE1FC] p-3.5 flex items-start gap-2.5 text-[13px] text-[#2563EB]">
                        <Clock className="w-4 h-4 shrink-0 mt-0.5" />
                        <p className="leading-relaxed">
                            Your application is currently being reviewed by Antital. We will notify you when a decision has been made or if additional information is required.
                        </p>
                    </div>

                    <div className="rounded-xl bg-[#F3F4F6] border border-[#E5E7EB] p-3.5 flex items-center gap-2.5 text-[13px] text-[#6B7280]">
                        <Lock className="w-4 h-4 shrink-0 text-[#9CA3AF]" />
                        <span>
                            You cannot create a fundraising campaign while your application is{" "}
                            {status === "UnderReassessment" ? "under reassessment" : "pending screening"}.
                        </span>
                    </div>
                </div>
            )}
        </section>
    );
}