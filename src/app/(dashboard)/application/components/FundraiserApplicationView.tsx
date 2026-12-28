"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import onboardingService from "@/services/onboardingService";
import { buildFundraiserApplicationViewModel } from "@/lib/fundraiser-application-mapper";
import { TYPOGRAPHY } from "@/constants/styles";
import { ApplicationOverviewCard } from "@/components/application/organisms/ApplicationOverviewCard";
import { KycVerificationCard } from "@/components/application/organisms/KycVerificationCard";
import { StatusGuideCard } from "@/components/application/organisms/StatusGuideCard";
import { ApplicationSummaryCard } from "@/components/application/organisms/ApplicationSummaryCard";
import { ApplicationHistoryCard } from "@/components/application/organisms/ApplicationHistoryCard";
import { FundraiserApplicationSkeleton } from "@/components/skeletons/FundraiserApplicationSkeleton";


function formatDisplayDate(isoString?: string | null): string {
    if (!isoString) return "—";
    const parsed = new Date(isoString);
    if (Number.isNaN(parsed.getTime())) return isoString;

    return parsed.toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
    });
}

export function FundraiserApplicationView() {
    const router = useRouter();

    const { data: onboarding, isLoading } = useQuery({
        queryKey: ["dashboard-onboarding-banner"],
        queryFn: () => onboardingService.getOnboarding(),
    });

    const viewModel = useMemo(() => {
        if (!onboarding) return null;
        return buildFundraiserApplicationViewModel(onboarding);
    }, [onboarding]);

    if (isLoading || !viewModel) {
        return <FundraiserApplicationSkeleton />;
    }

    const formattedHistory = viewModel.history.map((entry) => ({
        ...entry,
        timestamp: formatDisplayDate(entry.timestamp),
    }));

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-[24px] font-semibold text-[#1B1B1B]" style={TYPOGRAPHY.heading}>
                    Application Status
                </h1>
                <p className="text-[14px] text-[#6B7280] mt-0.5" style={TYPOGRAPHY.body}>
                    Track your company&apos;s initial screening.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <div className="lg:col-span-1 space-y-6">
                    <ApplicationOverviewCard
                        companyName={viewModel.companyName}
                        applicationReference={viewModel.applicationReference}
                        submissionDateLabel={formatDisplayDate(viewModel.submissionDate)}
                        status={viewModel.status}
                        onCreateFundraise={() => router.push("/campaigns/create")}
                    />

                    <KycVerificationCard
                        items={viewModel.kycItems}
                        representativeFullName={viewModel.representativeFullName}
                        kycApprovedAtLabel={
                            viewModel.kycApprovedAt ? formatDisplayDate(viewModel.kycApprovedAt) : null
                        }
                    />

                    <StatusGuideCard activeStatus={viewModel.status} />
                </div>

                <div className="lg:col-span-1 space-y-6">
                    <ApplicationSummaryCard
                        businessSector={viewModel.summary.businessSector}
                        proposedInvestmentType={viewModel.summary.proposedInvestmentType}
                        intendedFundingTarget={viewModel.summary.intendedFundingTarget}
                        investmentRound={viewModel.summary.investmentRound}
                        pitchDeckStatus={viewModel.summary.pitchDeckStatus}
                        cacCertificateStatus={viewModel.summary.cacCertificateStatus}
                        productDemoStatus={viewModel.summary.productDemoStatus}
                        kycDocumentsStatus={viewModel.summary.kycDocumentsStatus}
                        applicationReference={viewModel.applicationReference}
                        reviewData={viewModel.reviewData}
                    />

                    <ApplicationHistoryCard items={formattedHistory} />
                </div>
            </div>
        </div>
    );
}
