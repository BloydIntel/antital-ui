"use client";

import { CheckCircle2, Eye } from "lucide-react";
import { TYPOGRAPHY } from "@/constants/styles";
import type { FundraiserSummaryDocumentStatus } from "@/types/fundraiser-application";

interface ApplicationSummaryCardProps {
    businessSector: string;
    proposedInvestmentType: string;
    intendedFundingTarget: number | null;
    investmentRound: string;
    pitchDeckStatus: FundraiserSummaryDocumentStatus;
    cacCertificateStatus: FundraiserSummaryDocumentStatus;
    productDemoStatus: FundraiserSummaryDocumentStatus;
    kycDocumentsStatus: FundraiserSummaryDocumentStatus;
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
    onViewSubmittedApplication,
}: ApplicationSummaryCardProps) {
    const docRows: readonly { label: string; status: FundraiserSummaryDocumentStatus }[] = [
        { label: "Pitch Deck", status: pitchDeckStatus },
        { label: "CAC Registration Certificate", status: cacCertificateStatus },
        { label: "Product Demo", status: productDemoStatus },
        { label: "KYC Documents", status: kycDocumentsStatus },
    ];

    return (
        <section className="bg-white rounded-2xl border border-[#ECECEC] p-6 space-y-5">
            <h2 className="text-[18px] font-semibold text-[#1B1B1B]" style={TYPOGRAPHY.heading}>
                Application Summary
            </h2>

            <dl className="space-y-3 text-[14px]" style={TYPOGRAPHY.body}>
                <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#6B7280]">Business Sector</dt>
                    <dd className="font-medium text-[#1B1B1B] text-right">{businessSector}</dd>
                </div>

                <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#6B7280]">Proposed Investment Type</dt>
                    <dd className="font-medium text-[#1B1B1B] text-right">{proposedInvestmentType}</dd>
                </div>

                <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#6B7280]">Intended Funding Target</dt>
                    <dd className="font-medium text-[#1B1B1B] text-right">
                        {formatNaira(intendedFundingTarget)}
                    </dd>
                </div>

                <div className="flex items-center justify-between gap-4">
                    <dt className="text-[#6B7280]">Investment Round</dt>
                    <dd className="font-medium text-[#1B1B1B] text-right">{investmentRound}</dd>
                </div>

                <div className="pt-2 border-t border-[#F3F4F6] space-y-3">
                    {docRows.map((row) => (
                        <div key={row.label} className="flex items-center justify-between gap-4">
                            <dt className="text-[#6B7280]">{row.label}</dt>
                            <dd className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#1B1B1B]">
                                <span>{row.status === "Submitted" ? "Submitted" : "Not Provided"}</span>
                                {row.status === "Submitted" && (
                                    <CheckCircle2 className="w-4 h-4 text-[#6B7280]" />
                                )}
                            </dd>
                        </div>
                    ))}
                </div>
            </dl>

            <button
                type="button"
                onClick={onViewSubmittedApplication}
                className="w-full h-10 rounded-lg border border-[#D1D5DB] bg-white hover:bg-[#F9FAFB] text-[#1B1B1B] text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
                <Eye className="w-4 h-4 text-[#4B5563]" />
                <span>View Submitted Application</span>
            </button>
        </section>
    );
}