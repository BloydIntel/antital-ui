"use client"

import { ArrowRight, Info } from "lucide-react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import onboardingService from "@/services/onboardingService"
import { useCreateFundraiserCampaign } from "@/hooks/use-fundraiser-campaign"
import { TYPOGRAPHY } from "@/constants/styles"
import { showApiErrorToast } from "@/lib/error-feedback"

export default function CreateCampaignPage() {
    const router = useRouter()
    const onboardingQuery = useQuery({ queryKey: ["dashboard-onboarding-banner"], queryFn: () => onboardingService.getOnboarding() })
    const createCampaign = useCreateFundraiserCampaign()
    const profile = onboardingQuery.data?.fundRaiserProfile
    const documents = profile?.businessDocuments
    const company = profile?.company
    const [campaignName, setCampaignName] = useState("")
    const fundingTarget = documents?.fundingTarget ?? null
    const instrumentType = documents?.instrumentType ?? null
    const investmentRound = documents?.investmentRound ?? null
    const hasPrefilledCampaignName = Boolean(company?.companyLegalName)

    useEffect(() => { if (company?.companyLegalName && !campaignName) setCampaignName(`${company.companyLegalName} Campaign`) }, [company?.companyLegalName, campaignName])

    const handleContinue = () => {
        if (!campaignName.trim()) { toast.error("Campaign name is required."); return }
        createCampaign.mutate({ campaignName: campaignName.trim(), fundingTarget, instrumentType, investmentRound }, {
            onSuccess: (campaign) => router.push(campaign.nextRoute),
            onError: (error) => showApiErrorToast(error, "Unable to create campaign draft."),
        })
    }

    const nextSteps = [
        "Fundraise Information",
        "Investment Terms",
        "Investor-Facing Page",
        "Review & Submit",
        "Antital campaign review",
    ]

    return <div>
        <div className="flex w-full max-w-[1120px] flex-col gap-1"><h1 className="font-rethink-sans text-[24px] font-medium leading-[29px] tracking-[-0.01em] text-[#1B1B1B]">Create Campaign</h1><p className="font-dm-sans text-[16px] font-normal leading-[21px] tracking-[0.01em] text-[#505050]">Start a new campaign. You can change these details while it is a draft.</p></div>
        <div className="mt-6 grid w-full grid-cols-1 gap-4 xl:w-[1120px] xl:grid-cols-[652px_452px]">
            <div className="w-full rounded-lg border border-[#EAEAEA] bg-white p-6">
                <div className="flex h-9 items-start gap-2 rounded-[4px] border border-[#C7DDF6] bg-[#EDF4FC] px-2 py-2 text-[#3B73B5]"><Info className="h-4 w-4 shrink-0" /><p className="text-[14px] leading-5 tracking-[-0.01em]" style={TYPOGRAPHY.body}>We pre-filled the target, investment type and round from your application.</p></div>
                <label className="mt-5 block text-[16px] font-normal leading-[21px] tracking-[0.01em] text-[#1B1B1B]">Campaign Name <span className="text-red-600">*</span></label><input value={campaignName} onChange={(event) => setCampaignName(event.target.value)} readOnly={hasPrefilledCampaignName} disabled={hasPrefilledCampaignName} placeholder="e.g. Techhub Solutions Seed Round 2026" className="campaign-prefilled-field mt-2 h-12 w-full rounded-lg border border-[#EAEAEA] bg-white px-4 text-[16px] leading-[21px] text-[#1F1F1F] outline-none focus:border-[#385F57]" />
                <label className="mt-5 block text-[16px] font-normal leading-[21px] tracking-[0.01em] text-[#1B1B1B]">Funding Target <span className="text-red-600">*</span></label><input value={fundingTarget ? `₦${fundingTarget.toLocaleString("en-NG")}` : ""} readOnly={fundingTarget !== null} disabled={fundingTarget !== null} className="campaign-prefilled-field mt-2 h-12 w-full rounded-lg border border-[#EAEAEA] bg-white px-4 text-[16px] leading-[21px] text-[#1F1F1F]" /><p className="mt-1 text-[12px] leading-4 text-[#A8A8A8]">{fundingTarget ? `₦${fundingTarget.toLocaleString("en-NG")} · onboarding intention` : "No onboarding target available"}</p>
                <label className="mt-5 block text-[16px] font-normal leading-[21px] tracking-[0.01em] text-[#1B1B1B]">Proposed Investment Type <span className="text-red-600">*</span></label><input value={instrumentType ?? ""} readOnly={instrumentType !== null} disabled={instrumentType !== null} className="campaign-prefilled-field mt-2 h-12 w-full rounded-lg border border-[#EAEAEA] bg-white px-4 text-[16px] leading-[21px] text-[#1F1F1F]" />
                <label className="mt-5 block text-[16px] font-normal leading-[21px] tracking-[0.01em] text-[#1B1B1B]">Investment Round <span className="text-red-600">*</span></label><input value={investmentRound ?? ""} readOnly={investmentRound !== null} disabled={investmentRound !== null} className="campaign-prefilled-field mt-2 h-12 w-full rounded-lg border border-[#EAEAEA] bg-white px-4 text-[16px] leading-[21px] text-[#1F1F1F]" />
                <div className="mt-10 flex h-12 justify-end gap-[14px]"><button type="button" onClick={() => router.back()} className="h-12 w-[83px] cursor-pointer rounded-lg border border-[#EAEAEA] px-4 py-2 text-[16px] font-medium text-[#2C2C2C] transition-colors hover:bg-[#FAFAFA] active:bg-[#F3F4F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#365852] focus-visible:ring-offset-2">Cancel</button><button type="button" onClick={handleContinue} disabled={createCampaign.isPending} className="campaign-primary-cta inline-flex h-12 w-[292px] cursor-pointer items-center justify-center gap-2 rounded-lg px-6 py-2 text-[16px] font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60">{createCampaign.isPending ? "Creating…" : "Continue to Campaign Setup"}<ArrowRight className="h-5 w-5" /></button></div>
            </div>
            <div className="h-fit w-full max-w-[452px] rounded-lg border border-[#EAEAEA] bg-white">
                <h2 className="border-b border-[#EAEAEA] px-4 py-4 text-[16px] font-medium leading-[21px] text-[#040C17]">What happens next</h2>
                <div className="flex flex-col gap-4 px-4 py-4">
                    <p className="text-[14px] leading-5 tracking-[-0.01em] text-[#858585]">Continuing creates a <strong className="font-bold text-[#1F1F1F]">Draft</strong> under My Campaigns. Campaign Setup then asks for:</p>
                    <div className="flex gap-2">
                        <div className="flex w-6 shrink-0 flex-col items-center">
                            {nextSteps.map((_, index) => (
                                <div key={index} className="flex w-full flex-none flex-col items-center">
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#E2E8F0] text-[12px] leading-4 text-[#858585]">{index + 1}</span>
                                    {index < nextSteps.length - 1 && <span className="h-[34px] w-px bg-[#E2E8F0]" />}
                                </div>
                            ))}
                        </div>
                        <div className="flex flex-1 flex-col gap-4">
                            {nextSteps.map((step, index) => (
                                <div key={step} className="flex min-h-[42px] flex-col gap-1">
                                    <span className="text-[14px] leading-5 tracking-[-0.01em] text-[#1F1F1F]">{step}</span>
                                    {index === nextSteps.length - 1 && <span className="text-[12px] leading-4 text-[#858585]">Antital checks your campaign against your approved due diligence</span>}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
}
