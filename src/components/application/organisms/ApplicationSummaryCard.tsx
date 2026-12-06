"use client";

import { useState, type MouseEvent } from "react";
import { CheckCircle2, Eye } from "lucide-react";
import { TYPOGRAPHY } from "@/constants/styles";
import type { FundraiserSummaryDocumentStatus } from "@/types/fundraiser-application";
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";
import type { FundraiserReviewData } from "@/components/onboarding/organisms/fundraiser/FundraiserReview";
import { SubmittedApplicationDrawer } from "@/components/onboarding/organisms/fundraiser/SubmittedApplicationDrawer";

interface ApplicationSummaryCardProps {
    businessSector: string;
    proposedInvestmentType: string;
    intendedFundingTarget: number | null;
    investmentRound: string;
    pitchDeckStatus: FundraiserSummaryDocumentStatus;
    cacCertificateStatus: FundraiserSummaryDocumentStatus;
    productDemoStatus: FundraiserSummaryDocumentStatus;
    kycDocumentsStatus: FundraiserSummaryDocumentStatus;
    applicationReference?: string;
    reviewData?: FundraiserReviewData;
    onViewSubmittedApplication?: () => void;
}

function formatNaira(amount: number | null): string {
    if (amount == null || !Number.isFinite(amount)) return "—";
    return `₦${amount.toLocaleString("en-NG")}`;
}

export function ApplicationSummaryCard({
    businessSector,
    proposedInvestmentType,
    intendedFundingTarget,
    investmentRound,
    pitchDeckStatus,
    cacCertificateStatus,
    productDemoStatus,
    kycDocumentsStatus,
    applicationReference = "",
    reviewData,
    onViewSubmittedApplication,
}: ApplicationSummaryCardProps) {
    const [isReviewDrawerOpen, setIsReviewDrawerOpen] = useState(false);

    const docRows: readonly { label: string; status: FundraiserSummaryDocumentStatus }[] = [
        { label: "Pitch Deck", status: pitchDeckStatus },
        { label: "CAC Registration Certificate", status: cacCertificateStatus },
        { label: "Product Demo", status: productDemoStatus },
        { label: "KYC Documents", status: kycDocumentsStatus },
    ];

    const handleViewApplicationClick = (e?: MouseEvent<HTMLButtonElement>) => {
        e?.preventDefault();
        e?.stopPropagation();
        setIsReviewDrawerOpen(true);
        onViewSubmittedApplication?.();
    };

    return (
        <section className="bg-white rounded-lg border border-[#ECECEC]">
            <h2
                className="text-[16px] text-[#1B1B1B] border-b border-[#EAEAEA] p-4"
                style={{ ...TYPOGRAPHY.body, fontWeight: 500 }}
            >
                Application Summary
            </h2>

            <div className="p-4 space-y-2.5">
                <dl className="space-y-4 text-[14px]" style={TYPOGRAPHY.body}>
                    <div className="flex items-center justify-between gap-4">
                        <dt className="text-[#858585]">Business Sector</dt>
                        <dd className="font-medium text-[#1B1B1B] text-[16px] text-right">
                            {businessSector}
                        </dd>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                        <dt className="text-[#858585]">Proposed Investment Type</dt>
                        <dd className="font-medium text-[#1B1B1B] text-[16px] text-right">
                            {proposedInvestmentType}
                        </dd>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                        <dt className="text-[#858585]">Intended Funding Target</dt>
                        <dd className="font-medium text-[#1B1B1B] text-[16px] text-right">
                            {formatNaira(intendedFundingTarget)}
                        </dd>
                    </div>

                    <div className="flex items-center justify-between gap-4">
                        <dt className="text-[#858585]">Investment Round</dt>
                        <dd className="font-medium text-[#1B1B1B] text-[16px] text-right">
                            {investmentRound}
                        </dd>
                    </div>

                    {docRows.map((row) => (
                        <div key={row.label} className="flex items-center justify-between gap-4">
                            <dt className="text-[#858585]">{row.label}</dt>
                            <dd className="inline-flex items-center gap-2 text-[14px] font-medium text-[#1B1B1B]">
                                <span>{row.status === "Submitted" ? "Submitted" : "Not Provided"}</span>
                                {row.status === "Submitted" && (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-[#3EA34B]" />
                                )}
                            </dd>
                        </div>
                    ))}
                </dl>

                <OnboardingButton
                    variant="plain"
                    label="View Submitted Application"
                    onClick={handleViewApplicationClick}
                    icon={<Eye className="w-5 h-5" />}
                    className="border-[#EAEAEA]"
                />
            </div>

            <SubmittedApplicationDrawer
                isOpen={isReviewDrawerOpen}
                applicationReference={applicationReference}
                reviewData={reviewData}
                onClose={() => setIsReviewDrawerOpen(false)}
            />
        </section>
    );
}