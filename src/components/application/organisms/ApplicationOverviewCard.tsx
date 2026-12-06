"use client";

import { useMemo, useState } from "react";
import {
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    Clock,
    Lock,
    RotateCw,
    Upload,
} from "lucide-react";
import { TYPOGRAPHY } from "@/constants/styles";
import { cn } from "@/lib/utils";
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import type {
    FundraiserActionNeededItem,
    FundraiserScreeningStatus,
} from "@/types/fundraiser-application";

const MOCK_ACTION_NEEDED_ITEMS: readonly FundraiserActionNeededItem[] = [
    {
        id: "pitch-deck-update",
        title: "Pitch Deck",
        reason: "The deck shows a 2024 cap table and no use of funds.",
        whatToDo:
            "Replace the deck with a version that shows your current shareholding and how you plan to use the funds.",
    },
    {
        id: "product-demo-update",
        title: "Product Demo",
        reason: "The demo video link is restricted and inaccessible to reviewers.",
        whatToDo:
            "Upload a working product demo video or provide an unrestricted public/unlisted walkthrough link.",
    },
];

const MOCK_REJECTION_DETAILS = {
    reason:
        "Your business model involves holding customer funds, which needs a license your company does not yet hold.",
    whatToDo:
        "Contact Antital once the license is granted to discuss whether a new application is possible.",
} as const;

const MOCK_REASSESSMENT_DETAILS = {
    previousStatusLabel: "Pre-approved",
    previousStatusDateLabel: "16 Nov 2026",
    reason: "New information about the company’s licensing came to our attention.",
} as const;

interface ApplicationOverviewCardProps {
    companyName: string;
    applicationReference: string;
    submissionDateLabel: string;
    status: FundraiserScreeningStatus;
    actionItems?: FundraiserActionNeededItem[];
    completedActionItemIds?: string[];
    isResubmitting?: boolean;
    rejectionReason?: string | null;
    rejectionWhatToDo?: string | null;
    previousStatusLabel?: string | null;
    previousStatusDateLabel?: string | null;
    reassessmentReason?: string | null;
    onCreateFundraise?: () => void;
    onUpdateActionItem?: (item: FundraiserActionNeededItem) => void;
    onResubmitApplication?: () => void;
    onStartNewApplication?: () => void;
}

export const STATUS_BADGE_STYLES: Record<
    FundraiserScreeningStatus,
    { label: string; className: string }
> = {
    PendingScreening: {
        label: "Pending Screening",
        className: "bg-[#FCFCFC] text-[#F4B942] border-[#EAEAEA]",
    },
    InformationRequested: {
        label: "Information Requested",
        className: "bg-[#FCFCFC] text-[#A8A8A8] border-[#EAEAEA]",
    },
    PreApproved: {
        label: "Pre-Approved",
        className: "bg-[#FCFCFC] text-[#45B424] border-[#EAEAEA]",
    },
    Rejected: {
        label: "Rejected",
        className: "bg-[#FCFCFC] text-[#D4001A] border-[#EAEAEA]",
    },
    UnderReassessment: {
        label: "Under Reassessment",
        className: "bg-[#FCFCFC] text-[#4A90E2] border-[#EAEAEA]",
    },
};

export function ApplicationOverviewCard({
    companyName,
    applicationReference,
    submissionDateLabel,
    status,
    actionItems,
    completedActionItemIds,
    isResubmitting = false,
    rejectionReason,
    rejectionWhatToDo,
    previousStatusLabel,
    previousStatusDateLabel,
    reassessmentReason,
    onCreateFundraise,
    onUpdateActionItem,
    onResubmitApplication,
    onStartNewApplication,
}: ApplicationOverviewCardProps) {
    const badge = STATUS_BADGE_STYLES[status];

    const resolvedActionItems =
        actionItems && actionItems.length > 0 ? actionItems : MOCK_ACTION_NEEDED_ITEMS;
    const resolvedRejectionReason = rejectionReason ?? MOCK_REJECTION_DETAILS.reason;
    const resolvedRejectionWhatToDo = rejectionWhatToDo ?? MOCK_REJECTION_DETAILS.whatToDo;
    const resolvedPreviousStatusLabel =
        previousStatusLabel ?? MOCK_REASSESSMENT_DETAILS.previousStatusLabel;
    const resolvedPreviousStatusDateLabel =
        previousStatusDateLabel ?? MOCK_REASSESSMENT_DETAILS.previousStatusDateLabel;
    const resolvedReassessmentReason =
        reassessmentReason ?? MOCK_REASSESSMENT_DETAILS.reason;

    const [localUpdatedIds, setLocalUpdatedIds] = useState<string[]>([]);

    const effectiveCompletedIds = useMemo(
        () => new Set<string>(completedActionItemIds ?? localUpdatedIds),
        [completedActionItemIds, localUpdatedIds]
    );

    const allRequestedItemsUpdated = useMemo(
        () =>
            resolvedActionItems.length > 0 &&
            resolvedActionItems.every((item) => effectiveCompletedIds.has(item.id)),
        [resolvedActionItems, effectiveCompletedIds]
    );

    const handleActionItemClick = (item: FundraiserActionNeededItem) => {
        if (!completedActionItemIds) {
            setLocalUpdatedIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
        }
        onUpdateActionItem?.(item);
    };

    const renderStatusBanner = () => {
        switch (status) {
            case "PendingScreening":
                return (
                    <div className="space-y-3 pt-1">
                        <div className="rounded-md bg-[#EDF4FC] border border-[#C7DDF6] p-2 flex items-start gap-4 text-[#3B73B5]">
                            <Clock className="w-4 h-4 shrink-0 mt-[3px]" />
                            <p className="text-[12px]">
                                Your application is currently being reviewed by Antital. We will notify you when a decision has been made or if additional information is required.
                            </p>
                        </div>

                        <div className="rounded-md bg-[#F3F4F6] border border-[#E5E7EB] p-3.5 flex items-center gap-2.5 text-[12px] text-[#6B7280]">
                            <Lock className="w-4 h-4 shrink-0 text-[#9CA3AF]" />
                            <span>
                                You cannot create a fundraising campaign while your application is pending screening.
                            </span>
                        </div>
                    </div>
                );

            case "InformationRequested":
                return (
                    <div className="space-y-4 pt-1">
                        <div className="rounded-md bg-[#EDF4FC] border border-[#C7DDF6] p-2 flex items-start gap-4 text-[#3B73B5]">
                            <Clock className="w-4 h-4 shrink-0 mt-[3px]" />
                            <p className="text-[12px]">
                                Your application is currently being reviewed by Antital. We will notify you when a decision has been made or if additional information is required.
                            </p>
                        </div>

                        {resolvedActionItems.map((item) => {
                            const isUpdated = effectiveCompletedIds.has(item.id);

                            return (
                                <div
                                    key={item.id}
                                    className="rounded-md bg-[#F4F5F7] border border-[#EAEAEA] p-2 space-y-3"
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <h3 className="text-[16px] text-[#1B1B1B]" style={{ ...TYPOGRAPHY.body, fontWeight: 500 }}>
                                            {item.title}
                                        </h3>
                                        <span
                                            className={cn(
                                                "inline-flex items-center px-2 py-1 rounded-md text-[12px] bg-[#FCFCFC] border border-[#EAEAEA]",
                                                isUpdated ? "text-[#45B424]" : "text-[#D4001A]"
                                            )}
                                        >
                                            {isUpdated ? "Updated" : "Action Needed"}
                                        </span>
                                    </div>

                                    <div className="space-y-2 text-[14px] leading-relaxed">
                                        <p className="text-[#1B1B1B]">
                                            <span className="text-[#858585]">Reason:</span> {item.reason}
                                        </p>
                                        <p className="text-[#1B1B1B]">
                                            <span className="text-[#858585]">What to do:</span> {item.whatToDo}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handleActionItemClick(item)}
                                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white hover:bg-[#F3F4F6] border border-[#E5E7EB] text-[13px] font-medium text-[#1B1B1B] transition-colors cursor-pointer"
                                    >
                                        <Upload className="w-4 h-4 text-[#4B5563]" />
                                        <span>Update {item.title}</span>
                                    </button>
                                </div>
                            );
                        })}

                        <div className="space-y-2">
                            <OnboardingButton
                                label={isResubmitting ? "Resubmitting…" : "Resubmit Application"}
                                onClick={() => onResubmitApplication?.()}
                                disabled={!allRequestedItemsUpdated || isResubmitting}
                                loading={isResubmitting}
                                className={cn(
                                    "w-full h-11",
                                    !allRequestedItemsUpdated &&
                                    "bg-[#D1D5DB] text-[#858585] hover:bg-[#D1D5DB] cursor-not-allowed"
                                )}
                            />
                            <p className="text-[12px] text-[#858585]">
                                Resubmit becomes available once every requested item is updated.
                            </p>
                        </div>
                    </div>
                );

            case "Rejected":
                return (
                    <div className="space-y-3.5 pt-1">
                        <div className="rounded-md bg-[#FDF2F2] border border-[#F8CACA] p-2 space-y-4 text-[14px]">
                            <div className="flex items-center gap-2 font-medium text-[#B53B3D]">
                                <AlertTriangle className="w-4 h-4 shrink-0" />
                                <span>Your application did not pass initial screening.</span>
                            </div>

                            <div className="space-y-2 text-[#B53B3D]">
                                {resolvedRejectionReason && (
                                    <p className="leading-relaxed">
                                        <span className="font-medium">Reason:</span> {resolvedRejectionReason}
                                    </p>
                                )}

                                {resolvedRejectionWhatToDo && (
                                    <p className="leading-relaxed">
                                        <span className="font-medium">What to do:</span> {resolvedRejectionWhatToDo}
                                    </p>
                                )}
                            </div>
                        </div>

                        <OnboardingButton
                            label="Start new Application"
                            onClick={() => onStartNewApplication?.()}
                            className="w-full h-11"
                        />

                        <div className="rounded-md bg-[#F4F5F7] p-2 flex items-start gap-4 text-[12px] text-[#858585]">
                            <Lock className="w-4 h-4 shrink-0 text-[#9CA3AF] mt-[3px]" />
                            <span>
                                Create Fundraise is unavailable. Whether you can reapply or appeal depends on Antital&apos;s business policy.
                            </span>
                        </div>
                    </div>
                );

            case "PreApproved":
                return (
                    <div className="space-y-4 pt-1">
                        <div className="rounded-md bg-[#FAFFF2] border border-[#3A8721] p-2 space-y-2 text-[14px] text-[#2B5D1B]">
                            <div className="flex items-start gap-2.5">
                                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#2B5D1B]" />
                                <p className="font-medium">
                                    Congratulations! Your company has been pre-approved to proceed with fundraising preparation on Antital. You can now create your fundraising campaign.
                                </p>
                            </div>
                            <p className="text-[#2B5D1B] pl-6">
                                <span className="font-bold">Important Notice:</span> This milestone is a preliminary clearance and does not constitute final listing approval. Your application must first successfully clear the upcoming Due Diligence &amp; Verification stage, where all submitted company information, financials, and legal structures will be formally audited.
                            </p>
                        </div>

                        <OnboardingButton
                            label="Create Fundraise"
                            onClick={() => onCreateFundraise?.()}
                            icon={<ArrowRight className="w-4 h-4" />}
                            className="w-full h-11 flex-row-reverse"
                        />
                    </div>
                );

            case "UnderReassessment":
                return (
                    <div className="space-y-3 pt-1">
                        <div className="rounded-md bg-[#EDF4FC] border border-[#C7DDF6] p-2 space-y-2 text-[#3B73B5]">
                            <div className="flex items-center gap-2">
                                <RotateCw className="w-4 h-4 shrink-0" />
                                <span className="text-[14px] font-medium">Antital is reassessing your screening decision.</span>
                            </div>
                            <p className="pl-6 text-[12px]">
                                {resolvedPreviousStatusLabel && (
                                    <>
                                        Your previous status was{" "}
                                        <span className="font-bold">{resolvedPreviousStatusLabel}</span>
                                        {resolvedPreviousStatusDateLabel
                                            ? ` (${resolvedPreviousStatusDateLabel})`
                                            : ""}
                                        .{" "}
                                    </>
                                )}
                                {resolvedReassessmentReason && (
                                    <>
                                        <span className="font-bold">Reason:</span>{" "}
                                        {resolvedReassessmentReason}{" "}
                                    </>
                                )}
                                We will notify you when the reassessment is complete or if we need more information.
                            </p>
                        </div>

                        <div className="rounded-md bg-[#F4F5F7] p-2 flex items-start gap-4 text-[12px] text-[#858585]">
                            <Lock className="w-4 h-4 shrink-0 text-[#9CA3AF] mt-[3px]" />
                            <span>
                                Create Fundraise is paused until the reassessment is complete. Draft fundraises stay saved.
                            </span>
                        </div>
                    </div>
                );
        }
    };

    return (
        <section className="bg-white rounded-lg border border-[#EAEAEA]">
            <h2
                className="text-[16px] text-[#1B1B1B] border-b border-[#EAEAEA] p-4"
                style={{ ...TYPOGRAPHY.body, fontWeight: 500 }}
            >
                Application Overview
            </h2>

            <div className="p-4 space-y-4">
                <dl className="space-y-4 text-[14px]" style={TYPOGRAPHY.body}>
                    <div className="flex items-center justify-between gap-4">
                        <dt className="text-[#858585]">Company Name</dt>
                        <dd className="text-[16px] text-[#1B1B1B] text-right">{companyName}</dd>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                        <dt className="text-[#858585]">Application Reference</dt>
                        <dd className="text-[16px] text-[#1B1B1B] text-right">{applicationReference}</dd>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                        <dt className="text-[#858585]">Submission Date</dt>
                        <dd className="text-[16px] text-[#1B1B1B] text-right">{submissionDateLabel}</dd>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                        <dt className="text-[#858585]">Current Status</dt>
                        <dd>
                            <span
                                className={cn(
                                    "inline-flex items-center px-2 py-1 rounded-sm text-[12px] border",
                                    badge.className
                                )}
                            >
                                {badge.label}
                            </span>
                        </dd>
                    </div>
                </dl>

                {renderStatusBanner()}
            </div>
        </section>
    );
}