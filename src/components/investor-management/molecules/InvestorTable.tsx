"use client";

import { Investor } from "@/types/investor";
import { InvestorStatusBadge } from "./InvestorStatusBadge";
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton";

interface InvestorTableProps {
    investors: Investor[];
    onViewProfile: (investor: Investor) => void;
    onReviewDocument: (investor: Investor) => void;
    onReviewCase: (investor: Investor) => void;
}

export function InvestorTable({
    investors,
    onViewProfile,
    onReviewDocument,
    onReviewCase,
}: InvestorTableProps) {
    const renderActionButton = (investor: Investor) => {
        if (investor.status === "Active") {
            return (
                <OnboardingButton
                    label="View Profile"
                    variant="plain"
                    size="table-action"
                    onClick={() => onViewProfile(investor)}
                />
            );
        }

        if (investor.status === "Pending KYC") {
            return (
                <OnboardingButton
                    label="Review Document"
                    variant="plain"
                    size="table-action"
                    onClick={() => onReviewDocument(investor)}
                />
            );
        }

        return (
            <OnboardingButton
                label="Review Case"
                variant="plain"
                size="table-action"
                onClick={() => onReviewCase(investor)}
            />
        );
    };

    return (
        <div className="overflow-x-auto scrollbar-hide">
            <table className="admin-table w-full text-left border-collapse">
                <thead>
                    <tr className="admin-table-header border-b border-[#EAEAEA] text-[#858585]">
                        <th className="admin-table-header-cell">Investor</th>
                        <th className="admin-table-header-cell text-right">Wallet Balance</th>
                        <th className="admin-table-header-cell text-center">Joined Date</th>
                        <th className="admin-table-header-cell text-center">Status</th>
                        <th className="admin-table-header-cell text-center">Action</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-[#EAEAEA] text-[#2C2C2C]">
                    {investors.map((investor) => (
                        <tr key={investor.id} className="hover:bg-[#FAFAFA]/60">
                            {/* Investor Identity Column */}
                            <td className="admin-table-cell whitespace-nowrap">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-[#EAEAEA] text-[#1B1B1B] font-medium flex items-center justify-center text-[16px] shrink-0">
                                        {investor.initials}
                                    </div>
                                    <div className="space-y-2">
                                        <p className="admin-table-primary text-[#11110F]">{investor.name}</p>
                                        <p className="admin-table-meta text-[#858585]">
                                            {investor.id} • {investor.email}
                                        </p>
                                    </div>
                                </div>
                            </td>

                            {/* Wallet Balance */}
                            <td className="admin-table-cell text-right text-[#11110F] text-[14px] whitespace-nowrap">
                                {investor.walletBalance}
                            </td>

                            {/* Joined Date */}
                            <td className="admin-table-cell text-[#505050] text-[14px] whitespace-nowrap text-center">
                                {investor.joinedDate}
                            </td>

                            {/* Status */}
                            <td className="admin-table-cell whitespace-nowrap text-center">
                                <InvestorStatusBadge status={investor.status} />
                            </td>

                            {/* Action Button */}
                            <td className="admin-table-cell whitespace-nowrap text-center">
                                <div className="flex justify-center">
                                    {renderActionButton(investor)}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
