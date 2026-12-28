"use client"

import { Megaphone, Plus, Info } from "lucide-react"
import { useRouter } from "next/navigation"
import { TYPOGRAPHY } from "@/constants/styles"
import { useFundraiserCampaigns } from "@/hooks/use-fundraiser-campaign"
import { CampaignPageSkeleton } from "@/components/skeletons/campaign-skeletons"
import { Badge } from "@/components/ui/badge"
import { OnboardingButton } from "@/components/onboarding/molecules/OnboardingButton"

const currency = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 })

function campaignStatusClass(status: string, isActive: boolean) {
    if (status === "Submitted" || status === "UnderDueDiligence") {
        return "border-[#BCE8B7] bg-[#F6FFF4] text-[#36A72E]"
    }

    return isActive
        ? "border-[#F3DFB3] bg-[#FFFDF5] text-[#E9AA31]"
        : "border-[#D7D7D7] bg-white text-[#6B7280]"
}

function formatSubmittedAt(submittedAtUtc: string | null) {
    if (!submittedAtUtc) return null

    return `Submitted ${new Date(submittedAtUtc).toLocaleString("en-NG", {
        dateStyle: "medium",
        timeStyle: "short",
    })}`
}

export default function Campaign() {
    const router = useRouter()
    const campaignsQuery = useFundraiserCampaigns()
    const campaigns = campaignsQuery.data?.items ?? []
    const canCreateCampaign = campaignsQuery.data?.canCreateCampaign ?? true

    return (
        <div>
            <div className="flex items-start justify-between gap-6">
                <div>
                    <h1 className="text-[20px] lg:text-[24px] text-[#1F1F1F]" style={TYPOGRAPHY.heading}>My Campaigns</h1>
                    <p className="text-[14px] lg:text-[16px] text-[#505050]" style={TYPOGRAPHY.body}>Every campaign for your company, from draft to completion</p>
                </div>
                <button type="button" onClick={() => router.push("/campaigns/create")} disabled={!canCreateCampaign} className="hidden lg:inline-flex h-11 shrink-0 items-center gap-3 rounded-lg bg-[#385F57] px-6 text-[15px] font-medium text-white hover:bg-[#2F514A] disabled:cursor-not-allowed disabled:opacity-50"><Plus className="h-5 w-5" />Create Campaign</button>
            </div>
            <div className="mt-6 flex items-start gap-3 rounded-lg border border-[#C7DDF6] bg-[#EDF4FC] px-4 py-3 text-[#3B73B5]"><Info className="mt-0.5 h-5 w-5 shrink-0" /><p className="text-[15px] leading-6" style={TYPOGRAPHY.body}>You can run <strong>one campaign at a time.</strong> Once your campaign reaches its funding target, you can raise again by starting a new application.</p></div>
            {campaignsQuery.isLoading ? <CampaignPageSkeleton /> : campaignsQuery.isError ? (
                <div className="mt-6 rounded-xl border border-red-200 bg-white p-8 text-center text-red-700">Unable to load your campaigns. Please refresh and try again.</div>
            ) : campaigns.length === 0 ? (
                <div className="mt-6 min-h-[650px] rounded-xl border border-[#EAEAEA] bg-white px-6 py-20 text-center">
                    <div className="mx-auto flex max-w-3xl flex-col items-center space-y-6">
                        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#F0F4D3] text-[#3F5425]"><Megaphone className="h-10 w-10" /></div>
                        <h2 className="text-[24px] font-semibold text-[#1F1F1F]" style={TYPOGRAPHY.heading}>You have no campaigns yet</h2>
                        <p className="max-w-2xl text-[18px] leading-7 text-[#505050]" style={TYPOGRAPHY.body}>Due diligence is approved. Create your campaign: set the investment terms and build the page investors will see. It stays a private draft until you submit it to Antital for review.</p>
                        <button type="button" onClick={() => router.push("/campaigns/create")} disabled={!canCreateCampaign} className="inline-flex h-12 items-center gap-3 rounded-lg bg-[#003D34] px-8 text-[16px] font-medium text-white hover:bg-[#00352E] disabled:cursor-not-allowed disabled:opacity-50">Create Campaign<Plus className="h-6 w-6" /></button>
                    </div>
                </div>
            ) : (
                <div className="mt-6 overflow-hidden rounded-xl border border-[#DCE5F0] bg-white shadow-sm">
                    <div className="border-b border-[#EAEAEA] px-6 py-5">
                        <h2 className="text-[20px] font-semibold text-[#1F1F1F]">Campaign history</h2>
                        <p className="mt-1 text-[14px] text-[#6B7280]">Your active campaign and previous campaigns in one place.</p>
                    </div>
                    <div className="overflow-x-auto">
                        <div className="min-w-[1060px]">
                            <table className="w-full border-collapse text-sm">
                                <thead>
                                    <tr className="border-b border-[#E9E9E9] text-left text-xs text-[#272727]">
                                        <th className="px-4 py-4 font-medium">Campaign Name</th>
                                        <th className="px-4 py-4 font-medium">Funding Target</th>
                                        <th className="px-4 py-4 font-medium">Investment Type</th>
                                        <th className="px-4 py-4 font-medium">Investment Round</th>
                                        <th className="px-4 py-4 text-center font-medium">Status</th>
                                        <th className="px-4 py-4 text-center font-medium">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {campaigns.map((campaign) => (
                                        <tr key={`${campaign.source}-${campaign.id}`} className="border-b border-[#EAEAEA] last:border-b-0">
                                            <td className="px-4 py-4">
                                                <div className="min-w-[190px]">
                                                    <p className="font-medium text-[#1B1B1B]">{campaign.name}</p>
                                                    {formatSubmittedAt(campaign.submittedAtUtc) && <p className="mt-1 text-xs text-[#6B7280]">{formatSubmittedAt(campaign.submittedAtUtc)}</p>}
                                                </div>
                                            </td>
                                            <td className="px-4 py-4">{campaign.fundingTarget === null ? "—" : currency.format(campaign.fundingTarget)}</td>
                                            <td className="px-4 py-4">{campaign.instrumentType || "—"}</td>
                                            <td className="px-4 py-4">{campaign.investmentRound || "—"}</td>
                                            <td className="px-4 py-4 text-center">
                                                <Badge variant="outline" className={`mx-auto rounded-md px-2 py-1 text-[11px] font-normal ${campaignStatusClass(campaign.status, campaign.isActive)}`}>
                                                    {campaign.status}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-4 text-center">
                                                <OnboardingButton
                                                    variant="plain"
                                                    label={campaign.action}
                                                    onClick={() => router.push(campaign.actionRoute)}
                                                    className="!mx-auto !my-0 !h-10 !w-[150px] !rounded-lg !px-4 !py-2 !text-sm !font-normal"
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
