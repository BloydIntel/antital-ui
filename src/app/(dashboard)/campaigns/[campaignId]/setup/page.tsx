"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { useFundraiserCampaignSetup, useUpdateFundraiserCampaignSetup, useUpdateFundraiserInvestmentTerms, useUpdateFundraiserInvestorFacingPage } from "@/hooks/use-fundraiser-campaign"
import type { UpdateFundraiserCampaignSetupRequest, UpdateFundraiserInvestmentTermsRequest, UpdateFundraiserInvestorFacingPageRequest } from "@/types/fundraiser-campaign-api"
import { CampaignSetupField, CampaignSetupCurrencyInput, CampaignSetupSelect, CampaignSetupTextArea, CampaignSetupTextInput } from "@/components/campaign-setup/CampaignSetupField"
import { CampaignSetupFooter } from "@/components/campaign-setup/CampaignSetupFooter"
import { CampaignSetupInfo, CampaignSetupSuccess, CampaignSetupWarning } from "@/components/campaign-setup/CampaignSetupAlerts"
import { CampaignSetupShell } from "@/components/campaign-setup/CampaignSetupShell"
import { InvestorFacingPage, type InvestorFacingPageGetter } from "@/components/campaign-setup/InvestorFacingPage"
import { CampaignReviewSubmit } from "@/components/campaign-setup/CampaignReviewSubmit"
import { CheckCircle2, Eye } from "lucide-react"
import Link from "next/link"

type UseOfFundsItem = { label: string; percentage: string }
type InvestmentTerms = {
    minimumInvestmentAmount: string
    unitPrice: string
    minimumNomineeInvestment: string
    minimumDirectInvestment: string
    preMoneyValuation: string
    shareClass: string
    totalEquityOffered: string
    percentageEquityOffered: string
    exitStrategy: string
}

const steps = [
    { title: "Fundraise Information", status: "In Progress" },
    { title: "Investment Terms", status: "In Progress" },
    { title: "Investor Facing Page", status: "In Progress" },
    { title: "Review & submit", status: "Not Submitted" },
]

const emptyInvestmentTerms: InvestmentTerms = {
    minimumInvestmentAmount: "", unitPrice: "", minimumNomineeInvestment: "", minimumDirectInvestment: "",
    preMoneyValuation: "", shareClass: "", totalEquityOffered: "", percentageEquityOffered: "", exitStrategy: "",
}

const investmentTermFields: Array<{ key: keyof InvestmentTerms; label: string }> = [
    { key: "minimumInvestmentAmount", label: "Minimum Investment Amount" },
    { key: "unitPrice", label: "Unit Price" },
    { key: "minimumNomineeInvestment", label: "Minimum Nominee Investment" },
    { key: "preMoneyValuation", label: "Pre-money Valuation" },
    { key: "shareClass", label: "Share Class" },
    { key: "totalEquityOffered", label: "Total Equity Offered (number of shares)" },
    { key: "percentageEquityOffered", label: "Percentage of Equity Offered (%)" },
    { key: "exitStrategy", label: "Exit Strategy" },
]

const formatNumber = (value: string) => {
    if (!value) return ""
    const numericValue = Number(value)
    return Number.isFinite(numericValue) ? numericValue.toLocaleString("en-NG", { maximumFractionDigits: 2 }) : value
}

const cleanNumber = (value: string) => value.replace(/[^0-9.]/g, "")

export default function FundraiserCampaignSetupPage() {
    const router = useRouter()
    const searchParams = useSearchParams()
    const params = useParams<{ campaignId: string }>()
    const campaignId = Number(params?.campaignId)
    const isViewMode = searchParams.get("view") === "true"
    const activeStep = searchParams.get("step") === "investment-terms" ? 1 : searchParams.get("step") === "investor-facing-page" ? 2 : searchParams.get("step") === "review-submit" ? 3 : 0
    const setupQuery = useFundraiserCampaignSetup(campaignId)
    const setupMutation = useUpdateFundraiserCampaignSetup(campaignId)
    const investmentTermsMutation = useUpdateFundraiserInvestmentTerms(campaignId)
    const investorFacingMutation = useUpdateFundraiserInvestorFacingPage(campaignId)
    const setup = setupQuery.data
    const campaign = setup?.campaign

    const [summary, setSummary] = useState("")
    const [duration, setDuration] = useState("60 Days")
    const [investmentRound, setInvestmentRound] = useState("")
    const [investmentType, setInvestmentType] = useState("")
    const [useOfFunds, setUseOfFunds] = useState<UseOfFundsItem[]>([{ label: "", percentage: "" }])
    const [savedAt, setSavedAt] = useState<Date | null>(null)
    const [investmentTerms, setInvestmentTerms] = useState<InvestmentTerms>(emptyInvestmentTerms)
    const [termsSavedAt, setTermsSavedAt] = useState<Date | null>(null)
    const [termsAttempted, setTermsAttempted] = useState(false)
    const [investorFacingSavedAt, setInvestorFacingSavedAt] = useState<Date | null>(null)
    const investorFacingGetter = useRef<InvestorFacingPageGetter | null>(null)

    useEffect(() => {
        setSummary(setup?.fundraiseSummary ?? "")
        setDuration(setup?.campaignDuration ?? "60 Days")
        setInvestmentRound(setup?.campaign.investmentRound ?? setup?.onboardingInvestmentRound ?? "")
        setInvestmentType(setup?.campaign.instrumentType ?? setup?.onboardingInstrumentType ?? "")
        setUseOfFunds(setup?.useOfFunds?.length
            ? setup.useOfFunds.map((item) => ({ label: item.label, percentage: String(item.percentage) }))
            : [{ label: "", percentage: "" }])
        setSavedAt(setup?.savedAt ? new Date(setup.savedAt) : null)
        setInvestmentTerms(setup?.investmentTerms ? {
            minimumInvestmentAmount: setup.investmentTerms.minimumInvestmentAmount == null ? "" : String(setup.investmentTerms.minimumInvestmentAmount),
            unitPrice: setup.investmentTerms.unitPrice == null ? "" : String(setup.investmentTerms.unitPrice),
            minimumNomineeInvestment: setup.investmentTerms.minimumNomineeInvestment == null ? "" : String(setup.investmentTerms.minimumNomineeInvestment),
            minimumDirectInvestment: setup.investmentTerms.minimumDirectInvestment == null ? "" : String(setup.investmentTerms.minimumDirectInvestment),
            preMoneyValuation: setup.investmentTerms.preMoneyValuation == null ? "" : String(setup.investmentTerms.preMoneyValuation),
            shareClass: setup.investmentTerms.shareClass ?? "",
            totalEquityOffered: setup.investmentTerms.totalEquityOffered == null ? "" : String(setup.investmentTerms.totalEquityOffered),
            percentageEquityOffered: setup.investmentTerms.percentageEquityOffered == null ? "" : String(setup.investmentTerms.percentageEquityOffered),
            exitStrategy: setup.investmentTerms.exitStrategy ?? "",
        } : emptyInvestmentTerms)
        setTermsSavedAt(setup?.investmentTermsSavedAt ? new Date(setup.investmentTermsSavedAt) : null)
        setTermsAttempted(false)
        setInvestorFacingSavedAt(setup?.investorFacingPageSavedAt ? new Date(setup.investorFacingPageSavedAt) : null)
    }, [campaignId, setup])

    const totalPercentage = useMemo(() => useOfFunds.reduce((total, item) => total + (Number(item.percentage) || 0), 0), [useOfFunds])
    const summaryWordCount = summary.trim().split(/\s+/).filter(Boolean).length
    const fundraiseValidationMessages = [
        ...(summaryWordCount < 10 ? ["Fundraise summary (at least 10 words)"] : []),
        ...(useOfFunds.length === 0 || useOfFunds.some((item) => !item.label.trim()) ? ["Use of funds labels"] : []),
        ...(totalPercentage !== 100 ? ["Use of funds must total 100%"] : []),
    ]
    const fundraiseComplete = fundraiseValidationMessages.length === 0 && savedAt !== null
    const isEquity = investmentType.toLowerCase() === "equity"
    const applicableInvestmentTermFields = isEquity
        ? investmentTermFields
        : investmentTermFields.filter(({ key }) => !["preMoneyValuation", "shareClass", "totalEquityOffered", "percentageEquityOffered"].includes(key))
    const termsFieldMissing = applicableInvestmentTermFields.filter(({ key }) => !investmentTerms[key].trim()).map(({ label }) => label)
    const equityCalculation = Number(investmentTerms.totalEquityOffered) * Number(investmentTerms.unitPrice)
    const hasEquityCalculationInputs = Boolean(investmentTerms.totalEquityOffered && investmentTerms.unitPrice)
    const calculationMatchesTarget = hasEquityCalculationInputs && equityCalculation === campaign?.fundingTarget
    const termsMissing = [...termsFieldMissing, ...(hasEquityCalculationInputs && !calculationMatchesTarget ? ["Shares × unit price must equal the funding target"] : [])]
    const termsComplete = termsMissing.length === 0
    const termsCompleted = termsSavedAt !== null && termsMissing.length === 0
    const investorFacingComplete = investorFacingSavedAt !== null
    const shellSavedAt = activeStep === 2 && investorFacingComplete ? investorFacingSavedAt : activeStep === 1 && termsCompleted ? termsSavedAt : savedAt
    const completedSteps = activeStep === 3 && fundraiseComplete && termsCompleted && investorFacingComplete ? 4 : investorFacingComplete ? 3 : termsCompleted ? 2 : fundraiseComplete ? 1 : 0
    const progress = activeStep === 3 && fundraiseComplete && termsCompleted && investorFacingComplete ? 100 : investorFacingComplete ? 85 : termsCompleted ? 65 : fundraiseComplete ? 30 : 0
    const setupBackRoute = isViewMode ? "/campaigns" : "/campaigns/create"
    const handleStepClick = (step: number) => {
        if (!isViewMode) return
        const stepQuery = step === 0 ? "" : `?step=${step === 1 ? "investment-terms" : step === 2 ? "investor-facing-page" : "review-submit"}&view=true`
        router.push(`/campaigns/${campaignId}/setup${stepQuery}`)
    }

    const updateUseOfFunds = (index: number, field: keyof UseOfFundsItem, value: string) => {
        setUseOfFunds((items) => items.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: value } : item))
    }

    const updateInvestmentTerm = (key: keyof InvestmentTerms, value: string) => {
        setInvestmentTerms((terms) => ({ ...terms, [key]: value }))
    }

    const handleFundraiseSave = () => {
        if (fundraiseValidationMessages.length > 0 || setupMutation.isPending) return
        const payload: UpdateFundraiserCampaignSetupRequest = {
            fundraiseSummary: summary.trim(), campaignDuration: duration,
            useOfFunds: useOfFunds.map((item) => ({ label: item.label.trim(), percentage: Number(item.percentage) })),
        }
        setupMutation.mutate(payload, { onSuccess: (response) => { setSavedAt(response.savedAt ? new Date(response.savedAt) : new Date()); router.replace(response.nextRoute) } })
    }

    const handleInvestmentTermsSave = () => {
        setTermsAttempted(true)
        if (!termsComplete || investmentTermsMutation.isPending) return
        const payload: UpdateFundraiserInvestmentTermsRequest = {
            minimumInvestmentAmount: Number(investmentTerms.minimumInvestmentAmount),
            unitPrice: Number(investmentTerms.unitPrice),
            minimumNomineeInvestment: Number(investmentTerms.minimumNomineeInvestment),
            minimumDirectInvestment: investmentTerms.minimumDirectInvestment ? Number(investmentTerms.minimumDirectInvestment) : null,
            preMoneyValuation: Number(investmentTerms.preMoneyValuation),
            shareClass: investmentTerms.shareClass,
            totalEquityOffered: Number(investmentTerms.totalEquityOffered),
            percentageEquityOffered: Number(investmentTerms.percentageEquityOffered),
            exitStrategy: investmentTerms.exitStrategy.trim(),
        }
        investmentTermsMutation.mutate(payload, {
            onSuccess: (response) => {
                setTermsSavedAt(response.investmentTermsSavedAt ? new Date(response.investmentTermsSavedAt) : new Date())
                router.replace(response.investmentTermsNextRoute)
            },
        })
    }

    const handleInvestorFacingSave = () => {
        if (investorFacingMutation.isPending || !investorFacingGetter.current) return
        const payload: UpdateFundraiserInvestorFacingPageRequest = { page: investorFacingGetter.current() }
        investorFacingMutation.mutate(payload, { onSuccess: (response) => { setInvestorFacingSavedAt(response.investorFacingPageSavedAt ? new Date(response.investorFacingPageSavedAt) : new Date()); router.replace(`/campaigns/${campaignId}/setup?step=review-submit`) } })
    }

    if (setupQuery.isLoading) return <div className="rounded-lg border border-[#EAEAEA] bg-white p-8 text-sm text-[#858585]">Loading campaign setup…</div>
    if (setupQuery.isError || !campaign) return <div className="rounded-lg border border-red-200 bg-white p-8 text-sm text-red-700" role="alert">Unable to load this campaign setup.</div>

    return <CampaignSetupShell isReadOnly={isViewMode} onStepClick={handleStepClick} campaign={campaign} savedAt={shellSavedAt} activeStep={activeStep} completedSteps={completedSteps} progress={progress} steps={steps} panelTitle={activeStep === 1 ? "Investment Terms" : activeStep === 2 ? "Investor-Facing Page" : activeStep === 3 ? "Review & Submit" : "Fundraise Information"} panelBadge={activeStep === 1 ? campaign.instrumentType : undefined} panelAction={activeStep === 3 ? <Link href={`/campaigns/${campaignId}/preview`} target="_blank" rel="noopener noreferrer" className="campaign-secondary-cta inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 text-[14px] font-medium"><Eye className="h-5 w-5" />Preview Investor Page</Link> : undefined} topContent={activeStep === 2 ? <>{investorFacingComplete ? <CampaignSetupSuccess /> : <CampaignSetupWarning compact items={["Overview: Company / Offering Headline", "Overview: Problem and Proposed Solution", "Overview: Evidence of Demand", "Overview: Funding Objective and Proposition", "Highlights: Market Opportunity", "Highlights: Target Customers", "Highlights: Market Size and Growth Potential", "Highlights: Traction and Validation", "Highlights: Existing Debt", "Highlights: Business Model", "Highlights: Competitive Advantage", "Highlights: Go-to-Market Strategy", "Details: Historical Financial Performance", "Details: Financial Projections and Assumptions", "Details: Cash Requirements", "Details: Risks and Mitigation", "Details: Management Team", "Details: Investor-Accessible Disclosures"]} />}<CampaignSetupInfo compact>Fill in the structured forms. Antital builds a standard campaign page from them, together with your company details, funding target and investment terms. The page stays private until your campaign is approved and published.</CampaignSetupInfo></> : activeStep === 3 ? <div className="flex h-[34px] shrink-0 items-center gap-2 rounded border border-[#3A8721] bg-[#FAFFF2] px-2 text-[14px] leading-[18px] text-[#2B5D1B]" role="status"><CheckCircle2 className="h-4 w-4 shrink-0" />{fundraiseComplete && termsCompleted && investorFacingComplete ? "Everything required is complete. Check the summary, then submit." : "Complete the remaining sections before submitting."}</div> : undefined} onBack={() => router.push(activeStep === 2 ? `/campaigns/${campaignId}/setup?step=investment-terms${isViewMode ? "&view=true" : ""}` : activeStep === 3 ? `/campaigns/${campaignId}/setup?step=investor-facing-page${isViewMode ? "&view=true" : ""}` : setupBackRoute)} onSaveExit={() => router.push("/campaigns")}>
        <fieldset disabled={isViewMode} className={`min-w-0 ${isViewMode ? "campaign-setup-read-only" : ""}`}>
        {activeStep === 0 ? (
            <>
                {fundraiseComplete ? <CampaignSetupSuccess /> : <CampaignSetupWarning items={fundraiseValidationMessages} />}
                <CampaignSetupField label="Campaign Name" required><CampaignSetupTextInput value={campaign.name} readOnly disabled className="campaign-prefilled-field" /></CampaignSetupField>
                <div className="grid gap-4 lg:grid-cols-2">
                    <CampaignSetupField label="Funding Target" required helperText={`₦${campaign.fundingTarget.toLocaleString("en-NG")}`}><CampaignSetupTextInput value={`₦${campaign.fundingTarget.toLocaleString("en-NG")}`} readOnly disabled className="campaign-prefilled-field" /></CampaignSetupField>
                    <CampaignSetupField label="Investment Round" required><CampaignSetupSelect value={investmentRound || campaign.investmentRound || "Seed Round"} disabled className="campaign-prefilled-field"><option>Pre-Seed Round</option><option>Seed Round</option><option>Series A</option><option>Series B</option></CampaignSetupSelect></CampaignSetupField>
                    <CampaignSetupField label="Proposed Investment Type" required><CampaignSetupSelect value={investmentType || campaign.instrumentType} disabled className="campaign-prefilled-field"><option>Equity</option><option>Debt</option><option>Convertible</option></CampaignSetupSelect></CampaignSetupField>
                    <CampaignSetupField label="Campaign Duration" required><CampaignSetupSelect value={duration} disabled className="campaign-prefilled-field"><option>30 Days</option><option>60 Days</option><option>90 Days</option></CampaignSetupSelect></CampaignSetupField>
                </div>
                <CampaignSetupField label="Fundraise Summary" required helperText="Shown to Antital reviewers. At least 10 words."><CampaignSetupTextArea value={summary} onChange={(event) => setSummary(event.target.value)} placeholder="What this round is for and why now" className="h-20 text-[14px]" /></CampaignSetupField>
                <div><div className="mb-2 flex items-center gap-2"><label className="text-[14px] font-normal">Proposed Use of Funds <span className="text-[#D11313]">*</span></label><span className="text-[14px] text-[#4CBF32]">Total {totalPercentage}%</span></div><div className="space-y-2">{useOfFunds.map((item, index) => <div key={index} className="flex gap-2"><CampaignSetupTextInput value={item.label} onChange={(event) => updateUseOfFunds(index, "label", event.target.value)} placeholder="Use of funds" className="!min-w-0 !w-auto !flex-1 text-[14px]" /><CampaignSetupTextInput value={item.percentage} onChange={(event) => updateUseOfFunds(index, "percentage", event.target.value.replace(/[^0-9]/g, ""))} placeholder="0" inputMode="numeric" className="!w-[90px] shrink-0 text-[14px]" /><button type="button" aria-label={`Remove use of funds item ${index + 1}`} onClick={() => setUseOfFunds((items) => items.filter((_, itemIndex) => itemIndex !== index))} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#EAEAEA] text-[#D4001A] transition-colors hover:bg-[#FFF7F7]">×</button></div>)}</div><button type="button" onClick={() => setUseOfFunds((items) => [...items, { label: "", percentage: "" }])} className="mt-4 inline-flex h-10 w-[120px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#EAEAEA] text-[14px] font-medium transition-colors hover:bg-[#FAFAFA]">＋ Add Item</button><p className="mt-2 text-[12px] leading-4 text-[#A8A8A8]">Percentages must add up to 100%. This also fills “Use of Funds” on your investor page.</p></div>
                <div className="flex justify-end"><button type="button" onClick={handleFundraiseSave} disabled={fundraiseValidationMessages.length > 0 || setupMutation.isPending} className="campaign-primary-cta inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-[14px] font-medium leading-[18px] disabled:cursor-not-allowed disabled:opacity-50 sm:w-[180px]"><span>{setupMutation.isPending ? "Saving…" : "Save & Continue"}</span><span className="text-xl">→</span></button></div>
            </>
        ) : activeStep === 1 ? (
            <>
                {termsCompleted ? <CampaignSetupSuccess /> : termsAttempted ? <CampaignSetupWarning items={termsMissing} /> : <CampaignSetupWarning items={applicableInvestmentTermFields.map(({ label }) => label)} />}
                <CampaignSetupInfo>Only the fields for {investmentType.toLowerCase() || "the selected investment type"} are shown. Change the investment type in Fundraise Information.</CampaignSetupInfo>
                <h3 className="text-[14px] font-medium text-[#040C17]">General investment information</h3>
                <div className="grid gap-4 lg:grid-cols-2">
                    <CampaignSetupField label="Minimum Investment Amount" required><CampaignSetupCurrencyInput value={formatNumber(investmentTerms.minimumInvestmentAmount)} onChange={(event) => updateInvestmentTerm("minimumInvestmentAmount", cleanNumber(event.target.value))} /></CampaignSetupField>
                    <CampaignSetupField label="Unit Price" required helperText="Price per share. Not applicable to debt notes."><CampaignSetupCurrencyInput value={formatNumber(investmentTerms.unitPrice)} onChange={(event) => updateInvestmentTerm("unitPrice", cleanNumber(event.target.value))} /></CampaignSetupField>
                    <CampaignSetupField label="Minimum Nominee Investment" required><CampaignSetupCurrencyInput value={formatNumber(investmentTerms.minimumNomineeInvestment)} onChange={(event) => updateInvestmentTerm("minimumNomineeInvestment", cleanNumber(event.target.value))} /></CampaignSetupField>
                    <CampaignSetupField label="Minimum Direct Investment" helperText="If applicable"><CampaignSetupCurrencyInput value={formatNumber(investmentTerms.minimumDirectInvestment)} onChange={(event) => updateInvestmentTerm("minimumDirectInvestment", cleanNumber(event.target.value))} /></CampaignSetupField>
                </div>
                {isEquity && <><h3 className="pt-2 text-[14px] font-medium text-[#040C17]">Equity investments</h3><div className="grid gap-4 lg:grid-cols-2"><CampaignSetupField label="Pre-money Valuation" required><CampaignSetupCurrencyInput value={formatNumber(investmentTerms.preMoneyValuation)} onChange={(event) => updateInvestmentTerm("preMoneyValuation", cleanNumber(event.target.value))} /></CampaignSetupField><CampaignSetupField label="Share Class" required><CampaignSetupSelect value={investmentTerms.shareClass} onChange={(event) => updateInvestmentTerm("shareClass", event.target.value)}><option value="">Select</option><option>Ordinary Shares</option><option>Preference Shares</option></CampaignSetupSelect></CampaignSetupField><CampaignSetupField label="Total Equity Offered (number of shares)" required><CampaignSetupTextInput value={formatNumber(investmentTerms.totalEquityOffered)} onChange={(event) => updateInvestmentTerm("totalEquityOffered", cleanNumber(event.target.value))} inputMode="decimal" /></CampaignSetupField><CampaignSetupField label="Percentage of Equity Offered (%)" required><CampaignSetupTextInput value={formatNumber(investmentTerms.percentageEquityOffered)} onChange={(event) => updateInvestmentTerm("percentageEquityOffered", cleanNumber(event.target.value))} inputMode="decimal" /></CampaignSetupField></div></>}
                <CampaignSetupField label="Exit Strategy" required><CampaignSetupTextArea value={investmentTerms.exitStrategy} onChange={(event) => updateInvestmentTerm("exitStrategy", event.target.value)} placeholder="What this round is for and why now" className="h-20" /></CampaignSetupField>
                {termsCompleted && isEquity && calculationMatchesTarget && <div className="flex min-h-9 items-center gap-2 rounded border border-[#2D7A1F] bg-[#F4FBEF] px-2 py-2 text-[14px] leading-5 text-[#28651F]" role="status"><span className="text-base">✓</span><span>Shares × unit price = <strong>₦{equityCalculation.toLocaleString("en-NG")}</strong> (funding target ₦{campaign.fundingTarget.toLocaleString("en-NG")}).</span></div>}
                <CampaignSetupFooter onBack={() => router.replace(`/campaigns/${campaignId}/setup${isViewMode ? "?view=true" : ""}`)} onContinue={handleInvestmentTermsSave} continueLabel={investmentTermsMutation.isPending ? "Saving…" : "Save & Continue"} />
            </>
        ) : activeStep === 3 ? (
            <CampaignReviewSubmit setup={setup} completion={{ fundraise: fundraiseComplete, terms: termsCompleted, investorPage: investorFacingComplete }} onEdit={(step) => router.replace(`/campaigns/${campaignId}/setup?step=${step}${isViewMode ? "&view=true" : ""}`)} onBack={() => router.replace(`/campaigns/${campaignId}/setup?step=investor-facing-page${isViewMode ? "&view=true" : ""}`)} />
        ) : (
            <>
                <InvestorFacingPage initialValue={setup?.investorFacingPage} registerGetter={(getter) => { investorFacingGetter.current = getter }} />
                <CampaignSetupFooter backLabel="Investment Terms" onBack={() => router.replace(`/campaigns/${campaignId}/setup?step=investment-terms${isViewMode ? "&view=true" : ""}`)} onContinue={handleInvestorFacingSave} continueLabel={investorFacingMutation.isPending ? "Saving…" : investorFacingComplete ? "Saved" : "Save & Continue"} />
            </>
        )}
        </fieldset>
    </CampaignSetupShell>
}
