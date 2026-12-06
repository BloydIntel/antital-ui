"use client";

import { AlertTriangle, CheckCircle2, Clock, Upload } from "lucide-react";
import { TYPOGRAPHY } from "@/constants/styles";
import { cn } from "@/lib/utils";
import type {
    FundraiserKycItemStatus,
    FundraiserKycVerificationItem,
} from "@/types/fundraiser-application";

const MOCK_KYC_REJECTION_DETAILS: Record<
    FundraiserKycVerificationItem["key"],
    { reason: string; whatToDo: string }
> = {
    governmentId: {
        reason: "The ID image is blurred and the ID number cannot be read.",
        whatToDo:
            "Upload a clear photo of the full ID card, with all four corners visible and no glare.",
    },
    proofOfAddress: {
        reason:
            "The utility bill is older than three months and the residential address does not match.",
        whatToDo:
            "Upload a recent utility bill or bank statement issued within the last 3 months showing your current address.",
    },
};

export const MOCK_REJECTED_KYC_ITEMS: readonly FundraiserKycVerificationItem[] = [
    {
        key: "governmentId",
        label: "Government-Issued Photo ID",
        fileName: "Aisha_Lawal_NIN.png",
        status: "Rejected",
        reason: MOCK_KYC_REJECTION_DETAILS.governmentId.reason,
        whatToDo: MOCK_KYC_REJECTION_DETAILS.governmentId.whatToDo,
    },
    {
        key: "proofOfAddress",
        label: "Proof of Address",
        fileName: "Utility_bill_Oct_2026.png",
        status: "Rejected",
        reason: MOCK_KYC_REJECTION_DETAILS.proofOfAddress.reason,
        whatToDo: MOCK_KYC_REJECTION_DETAILS.proofOfAddress.whatToDo,
    },
];

interface KycVerificationCardProps {
    items: FundraiserKycVerificationItem[];
    representativeFullName?: string | null;
    kycApprovedAtLabel?: string | null;
    onReuploadKycDocument?: (item: FundraiserKycVerificationItem) => void;
}

const KYC_BADGE_STYLES: Record<
    FundraiserKycItemStatus,
    { label: string; className: string }
> = {
    PendingVerification: {
        label: "Pending Verification",
        className: "bg-[#FCFCFC] text-[#F4B942] border-[#EAEAEA]",
    },
    Rejected: {
        label: "Rejected",
        className: "bg-[#FCFCFC] text-[#D4001A] border-[#EAEAEA]",
    },
    Verified: {
        label: "Verified",
        className: "bg-[#FCFCFC] text-[#45B424] border-[#EAEAEA]",
    },
};

export function KycVerificationCard({
    items,
    representativeFullName,
    kycApprovedAtLabel,
    onReuploadKycDocument,
}: KycVerificationCardProps) {
    const rejectedItems = items
        .filter((item) => item.status === "Rejected")
        .map((item) => {
            const mock = MOCK_KYC_REJECTION_DETAILS[item.key];
            return {
                ...item,
                reason: item.reason ?? mock?.reason,
                whatToDo: item.whatToDo ?? mock?.whatToDo,
            };
        });

    const allVerified =
        items.length > 0 && items.every((item) => item.status === "Verified");

    const renderKycBanner = () => {
        if (rejectedItems.length > 0) {
            return (
                <div className="space-y-4 pt-1">
                    {rejectedItems.map((rejected) => (
                        <div key={rejected.key} className="space-y-3">
                            <div className="rounded-md bg-[#FCEDED] border border-[#F6C7C8] p-2 space-y-4 text-[12px] text-[#B53B3D]">
                                <div className="flex items-center gap-2 font-medium text-[14px]">
                                    <AlertTriangle className="w-4 h-4 shrink-0" />
                                    <span>
                                        KYC verification was not successful ({rejected.label}).
                                    </span>
                                </div>

                                <div className="text-[#D05A5C] space-y-2">
                                    {rejected.reason && (
                                        <p className="text-[12px]">
                                            <span className="font-medium text-[#B53B3D]">Reason:</span>{" "}
                                            {rejected.reason}
                                        </p>
                                    )}

                                    {rejected.whatToDo && (
                                        <p className="text-[12px]">
                                            <span className="font-medium text-[#B53B3D]">What to do:</span>{" "}
                                            {rejected.whatToDo}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={() => onReuploadKycDocument?.(rejected)}
                                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white hover:bg-[#F9FAFB] border border-[#E5E7EB] text-[14px] text-[#1B1B1B] transition-colors cursor-pointer"
                            >
                                <Upload className="w-4 h-4 text-[#4B5563]" />
                                <span>Re-Upload {rejected.label}</span>
                            </button>
                        </div>
                    ))}
                </div>
            );
        }

        if (allVerified) {
            return (
                <div className="rounded-xl bg-[#FAFFF2] border border-[#3A8721] p-2 flex items-start gap-2 text-[12px] text-[#2B5D1B]">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <p>
                        <span className="font-bold">KYC approved.</span>
                        {representativeFullName
                            ? ` ${representativeFullName}'s`
                            : " Representative"}{" "}
                        identity and address were verified
                        {kycApprovedAtLabel ? ` on ${kycApprovedAtLabel}` : ""}.
                    </p>
                </div>
            );
        }

        return (
            <div className="rounded-md bg-[#EDF4FC] border border-[#C7DDF6] p-2 flex items-start gap-4 text-[#3B73B5]">
                <Clock className="w-4 h-4 shrink-0 mt-[3px]" />
                <p className="text-[12px]">
                    Antital is verifying your representative&apos;s identity documents. We will
                    notify you once verification is complete.
                </p>
            </div>
        );
    };

    return (
        <section className="bg-white rounded-lg border border-[#EAEAEA]">
            <h2
                className="text-[16px] text-[#1B1B1B] border-b border-[#EAEAEA] p-4"
                style={{ ...TYPOGRAPHY.body, fontWeight: 500 }}
            >
                KYC Verification
            </h2>

            <div className="p-4 space-y-4">
                <div className="divide-y divide-[#F3F4F6]">
                    {items.map((item) => {
                        const badge = KYC_BADGE_STYLES[item.status];

                        return (
                            <div
                                key={item.key}
                                className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
                            >
                                <div className="min-w-0">
                                    <p
                                        className="text-[14px] font-medium text-[#1B1B1B]"
                                        style={TYPOGRAPHY.body}
                                    >
                                        {item.label}
                                    </p>
                                    <p className="text-[12px] text-[#858585] truncate mt-0.5">
                                        {item.fileName || "No document attached"}
                                    </p>
                                </div>

                                <span
                                    className={cn(
                                        "inline-flex items-center px-2.5 py-1 rounded-sm text-[12px] font-medium border shrink-0",
                                        badge.className
                                    )}
                                >
                                    {badge.label}
                                </span>
                            </div>
                        );
                    })}
                </div>

                {renderKycBanner()}
            </div>
        </section>
    );
}