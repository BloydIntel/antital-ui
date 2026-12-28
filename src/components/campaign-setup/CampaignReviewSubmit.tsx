import { ArrowLeft, ArrowRight, Pencil } from "lucide-react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import type { FundraiserCampaignSetupResponse } from "@/types/fundraiser-campaign-api"
import { CampaignSubmitConfirmationModal } from "@/components/campaign-setup/CampaignSubmitConfirmationModal"
import { CampaignSubmittedSuccessModal } from "@/components/campaign-setup/CampaignSubmittedSuccessModal"
import { useSubmitFundraiserCampaign } from "@/hooks/use-fundraiser-campaign"
import { showApiErrorToast } from "@/lib/error-feedback"

type CampaignReviewSubmitProps = {
    setup: FundraiserCampaignSetupResponse
    completion: { fundraise: boolean; terms: boolean; investorPage: boolean }
    onEdit: (step: "fundraise-information" | "investment-terms" | "investor-facing-page") => void
    onBack: () => void
}

const formatNaira = (value: number | null | undefined) => value == null ? "—" : `₦${value.toLocaleString("en-NG")}`

const SummaryCard = ({ title, complete, onEdit, children }: { title: string; complete: boolean; onEdit: () => void; children: React.ReactNode }) => (
    <section className="overflow-hidden rounded-lg border border-[#EAEAEA] bg-white">
        <div className="flex min-h-[53px] items-center justify-between gap-4 border-b border-[#EAEAEA] px-6 py-3">
            <h3 className="font-dm-sans text-[16px] font-medium leading-[21px] text-[#040C17]">{title}</h3>
            <div className="flex items-center gap-5 text-[14px]">
                <span className={`rounded border px-2 py-1 ${complete ? "border-[#EAEAEA] text-[#4CBF32]" : "border-[#FCE9C4] text-[#C39435]"}`}>{complete ? "Complete" : "Incomplete"}</span>
                <button type="button" onClick={onEdit} className="inline-flex cursor-pointer items-center gap-2 text-[#A7B832] transition-colors hover:text-[#7F8E18]">Edit <Pencil className="h-4 w-4" /></button>
            </div>
        </div>
        <div className="space-y-4 px-6 py-5">{children}</div>
    </section>
)

const SummaryRow = ({ label, value }: { label: string; value: React.ReactNode }) => (
    <div className="grid gap-2 text-[14px] leading-5 lg:grid-cols-[190px_1fr]">
        <dt className="text-[#858585]">{label}</dt>
        <dd className="text-right text-[#1B1B1B]">{value}</dd>
    </div>
)

export function CampaignReviewSubmit({ setup, completion, onEdit, onBack }: CampaignReviewSubmitProps) {
    const router = useRouter()
    const [confirmed, setConfirmed] = useState(false)
    const [submitModalOpen, setSubmitModalOpen] = useState(false)
    const [submittedSuccessOpen, setSubmittedSuccessOpen] = useState(false)
    const submitMutation = useSubmitFundraiserCampaign(setup.campaign.id)
    const fundraiseComplete = completion.fundraise
    const termsComplete = completion.terms
    const investorPageComplete = completion.investorPage
    const allComplete = fundraiseComplete && termsComplete && investorPageComplete
    const page = setup.investorFacingPage
    const details = page?.details
    const media = page?.supportingMedia
    const highlights = page?.highlights
    const highlightCount = highlights ? Object.values(highlights).filter(Boolean).length : 0
    const detailCount = details ? [details.historicalFinancialPerformance?.length, details.financialProjections?.length, details.cashRequirements, details.risks?.length, details.managementTeam?.length, details.investorAccessibleDisclosures].filter(Boolean).length : 0
    const useOfFunds = setup.useOfFunds.map((item) => `${item.label} ${item.percentage}%`).join(", ") || "—"
    const terms = setup.investmentTerms

    const handleSubmit = () => { if (confirmed && allComplete) setSubmitModalOpen(true) }
    const handleConfirmSubmission = () => {
        if (submitMutation.isPending) return

        submitMutation.mutate(undefined, {
            onSuccess: () => {
                setSubmitModalOpen(false)
                setSubmittedSuccessOpen(true)
            },
            onError: (error) => {
                showApiErrorToast(error, "Unable to submit this campaign.")
            },
        })
    }

    return <>
    <div className="space-y-4">
        <SummaryCard title="Fundraise Information" complete={fundraiseComplete} onEdit={() => onEdit("fundraise-information")}>
            <dl className="space-y-4">
                <SummaryRow label="Campaign name" value={setup.campaign.name} />
                <SummaryRow label="Funding target" value={formatNaira(setup.campaign.fundingTarget)} />
                <SummaryRow label="Investment type" value={setup.campaign.instrumentType} />
                <SummaryRow label="Investment round" value={setup.campaign.investmentRound ?? setup.onboardingInvestmentRound ?? "—"} />
                <SummaryRow label="Duration" value={setup.campaignDuration ?? "—"} />
                <SummaryRow label="Use of funds" value={useOfFunds} />
            </dl>
        </SummaryCard>

        <SummaryCard title="Investment Terms" complete={termsComplete} onEdit={() => onEdit("investment-terms")}>
            <dl className="space-y-4">
                <SummaryRow label="Minimum investment" value={formatNaira(terms.minimumInvestmentAmount)} />
                <SummaryRow label="Unit price" value={formatNaira(terms.unitPrice)} />
                <SummaryRow label="Minimum nominee investment" value={formatNaira(terms.minimumNomineeInvestment)} />
                <SummaryRow label="Minimum direct investment" value={formatNaira(terms.minimumDirectInvestment)} />
                <SummaryRow label="Pre-money valuation" value={formatNaira(terms.preMoneyValuation)} />
                <SummaryRow label="Share class" value={terms.shareClass ?? "—"} />
                <SummaryRow label="Equity offered" value={terms.percentageEquityOffered == null ? "—" : `${terms.percentageEquityOffered}%`} />
            </dl>
        </SummaryCard>

        <SummaryCard title="Investor-Facing Page" complete={investorPageComplete} onEdit={() => onEdit("investor-facing-page")}>
            <dl className="space-y-4">
                <SummaryRow label="Headline" value={page?.overview?.companyOfferingHeadline ?? "—"} />
                <SummaryRow label="Highlights completed" value={`${investorPageComplete ? 10 : highlightCount} of 10`} />
                <SummaryRow label="Details completed" value={`${investorPageComplete ? 6 : detailCount} of 6`} />
                <SummaryRow label="Media" value={`${media?.companyPhotoReferences?.length ?? 0} photo(s)${media?.pitchVideoReference ? ", pitch video" : ""}`} />
            </dl>
        </SummaryCard>

        <section className="rounded-lg border border-[#EAEAEA] bg-white p-6">
            <label className="flex cursor-pointer items-start gap-3 text-[16px] leading-6 text-[#1B1B1B]">
                <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} className="mt-1 h-4 w-4 accent-[#A7B832]" />
                <span>I confirm the information is complete and accurate, and that I am authorised to submit this fundraise for due diligence on behalf of {setup.companyName ?? setup.campaign.name}.</span>
            </label>
            <div className="mt-6 flex flex-col-reverse items-stretch justify-between gap-4 sm:flex-row sm:items-center">
                <button type="button" onClick={onBack} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#EAEAEA] bg-white px-4 text-[14px] font-medium transition-colors hover:bg-[#B9C65B]"><ArrowLeft className="h-5 w-5" />Investor Facing Page</button>
                <button type="button" onClick={handleSubmit} disabled={!confirmed || !allComplete} className="campaign-primary-cta inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-[14px] font-medium leading-[18px] disabled:cursor-not-allowed disabled:opacity-50 sm:min-w-[180px] sm:w-auto">Submit Campaign <ArrowRight className="h-5 w-5" /></button>
            </div>
        </section>
    </div>
    <CampaignSubmitConfirmationModal open={submitModalOpen} campaignName={setup.campaign.name} fundingTarget={formatNaira(setup.campaign.fundingTarget)} investmentType={setup.campaign.instrumentType} onClose={() => { if (!submitMutation.isPending) setSubmitModalOpen(false) }} onConfirm={handleConfirmSubmission} isSubmitting={submitMutation.isPending} />
    <CampaignSubmittedSuccessModal open={submittedSuccessOpen} onClose={() => setSubmittedSuccessOpen(false)} onBackToDashboard={() => { setSubmittedSuccessOpen(false); router.push("/campaigns") }} />
    </>
}
