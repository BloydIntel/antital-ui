"use client"

import { FileText, Download } from 'lucide-react'
import { OnboardingButton } from '../onboarding/molecules/OnboardingButton'

interface AnalyticsHeaderProps {
    exportDisabled?: boolean
}

export function AnalyticsHeader({ exportDisabled = true }: AnalyticsHeaderProps) {
    return (
        <div className="w-full bg-transparent py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 font-sans border-b border-[#F4F5F7] mb-6">
            <div className="space-y-1">
                <h1 className="text-page-title text-[#1F1F1F]">
                    Advanced Analytics
                </h1>
                <p className="text-page-subtitle text-[#505050]">
                    Comprehensive campaign performance and performance insights.
                </p>
            </div>

            <div className="flex items-center gap-3">
                <OnboardingButton
                    variant="plain"
                    label="Export PDF"
                    disabled={exportDisabled}
                    icon={<FileText className="w-4 h-4 text-[#333333]" />}
                    className="my-0 w-fit border-[#EAEAEA] text-[14px] font-normal bg-white"
                />

                <OnboardingButton
                    label="Export CSV"
                    disabled={exportDisabled}
                    icon={<Download className="w-4 h-4 text-white" />}
                    className="my-0 w-fit text-[14px] font-normal"
                />
            </div>
        </div>
    )
}
