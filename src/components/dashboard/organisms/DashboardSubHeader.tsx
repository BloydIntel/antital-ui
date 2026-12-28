"use client"

import React, { useState } from 'react'
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton"
import { Plus } from 'lucide-react'
import { AdminHeaderFilter } from "@/components/admin/molecules/AdminHeaderFilter"
import { OpenMarketWarningDialog } from "./OpenMarketWarningDialog"
import { UploadInvestmentDocumentsModal } from "@/components/dashboard/organisms/UploadInvestmentDocumentsModal"
import { UserType } from '@/store/userStore'
import { useRouter } from 'next/navigation'

interface DashboardSubHeaderProps {
    title: string;
    desc: string;
    selectedMonth: string;
    months: string[];
    onMonthChange: (month: string) => void;
    buttonLabel?: string;
    onButtonClick?: () => void;
    userType: UserType;
    hasActiveFundraising?: boolean;
}

export function DashboardSubHeader({
    title,
    desc,
    selectedMonth,
    months,
    onMonthChange,
    buttonLabel = "New investment",
    userType,
    hasActiveFundraising = false,
}: DashboardSubHeaderProps) {
    const router = useRouter()
    const [isWarningOpen, setIsWarningOpen] = useState(false);
    const [isUploadOpen, setIsUploadOpen] = useState(false);

    const handleActionClick = () => {
        if (userType === 'fundraiser') {
            if (hasActiveFundraising) {
                setIsWarningOpen(true);
            } else {
                setIsUploadOpen(true);
            }
            return;
        } else {
            router.push("/marketplace");
        }
    };

    return (
        <div className="flex flex-col lg:flex-row justify-between pb-[24px] gap-2">
            <div className="flex flex-col gap-1">
                <h1 className="text-page-title text-[#1B1B1B]">
                    {title}
                </h1>
                <p className="text-page-subtitle text-[#2C2C2C]">
                    {desc}
                </p>
            </div>

            <div className="flex gap-2 justify-center items-center">
                <AdminHeaderFilter
                    value={selectedMonth}
                    placeholder="Reporting period"
                    options={months.map((month) => ({ value: month, label: month }))}
                    onChange={onMonthChange}
                />

                <OnboardingButton
                    label={buttonLabel}
                    onClick={handleActionClick}
                    icon={<Plus className="h-5 w-5" />}
                    className="text-[14px] my-0 h-[42px] w-fit flex-row-reverse font-normal rounded-lg"
                />
            </div>

            {/* Warning dialog if fundraising action is actively blocked */}
            {userType === 'fundraiser' && hasActiveFundraising && (
                <OpenMarketWarningDialog
                    isOpen={isWarningOpen}
                    onOpenChange={setIsWarningOpen}
                />
            )}

            {userType === 'fundraiser' && !hasActiveFundraising && (
                <UploadInvestmentDocumentsModal
                    isOpen={isUploadOpen}
                    onClose={() => setIsUploadOpen(false)}
                />
            )}
        </div>
    )
}
