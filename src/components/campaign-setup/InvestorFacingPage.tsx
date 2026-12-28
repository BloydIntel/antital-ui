import { useEffect, useRef, useState } from "react"
import { ChevronUp, Upload } from "lucide-react"
import { CampaignSetupTextArea as BaseTextArea, CampaignSetupTextInput as BaseTextInput } from "@/components/campaign-setup/CampaignSetupField"
import { InvestorDetailsSection } from "@/components/campaign-setup/InvestorDetailsSection"
import type { FundraiserInvestorFacingPage } from "@/types/fundraiser-campaign-api"

export type InvestorFacingPageGetter = () => FundraiserInvestorFacingPage

function CampaignSetupTextInput(props: React.ComponentProps<typeof BaseTextInput>) {
    const { className, ...rest } = props
    return <BaseTextInput {...rest} className={`${className ?? ""} !h-10 !px-3 !text-[14px]`} />
}

function CampaignSetupTextArea(props: React.ComponentProps<typeof BaseTextArea>) {
    const { className, ...rest } = props
    return <BaseTextArea {...rest} className={`${className ?? ""} !px-3 !py-3 !text-[14px]`} />
}

function PageSection({ title, children }: { title: string; children: React.ReactNode }) {
    const [isOpen, setIsOpen] = useState(true)
    return <section className="rounded-lg border border-[#EAEAEA] bg-white p-4"><div className="mb-4 flex items-center justify-between"><h2 className="text-[16px] font-medium leading-[21px] text-[#040C17]">{title}</h2><button type="button" aria-label={`${isOpen ? "Collapse" : "Expand"} ${title} section`} aria-expanded={isOpen} onClick={() => setIsOpen((value) => !value)} className="inline-flex h-6 w-6 items-center justify-center rounded border border-[#EAEAEA] text-[#505050] transition-colors hover:bg-[#FAFAFA]"><ChevronUp className={`h-4 w-4 transition-transform duration-200 ${isOpen ? "" : "rotate-180"}`} /></button></div>{isOpen && <div>{children}</div>}</section>
}

function LabeledArea({ label, required = true, defaultValue = "" }: { label: string; required?: boolean; defaultValue?: string }) {
    return <label className="block text-[14px] font-medium leading-[17px]">{label}{required && <span className="text-[#D11313]"> *</span>}<CampaignSetupTextArea aria-label={label} defaultValue={defaultValue} className="mt-2 h-20" /></label>
}

export function InvestorFacingPage({ registerGetter, initialValue }: { registerGetter?: (getter: InvestorFacingPageGetter) => void; initialValue?: FundraiserInvestorFacingPage | null }) {
    const rootRef = useRef<HTMLDivElement>(null)
    const getValue = (label: string) => rootRef.current?.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(`[aria-label="${label}"]`)?.value ?? ""
    const getNumber = (label: string) => { const value = getValue(label).replace(/[^0-9.-]/g, ""); return value ? Number(value) : null }
    const getPayload = (): FundraiserInvestorFacingPage => {
        const historicalCount = rootRef.current?.querySelectorAll('[aria-label^="Historical year "]').length ?? 0
        const projectionCount = rootRef.current?.querySelectorAll('[aria-label^="Projection year "]').length ?? 0
        const metricCount = rootRef.current?.querySelectorAll('[aria-label^="Metric label "]').length ?? 0
        const assumptionCount = rootRef.current?.querySelectorAll('[aria-label^="Key assumption "]').length ?? 0
        const riskCount = rootRef.current?.querySelectorAll('[aria-label^="Risk category "]').length ?? 0
        const teamCount = rootRef.current?.querySelectorAll('[aria-label$="full name"]').length ?? 0
        return {
            overview: {
                companyOfferingHeadline: getValue("Company / Offering Headline") || null,
                problemAndProposedSolution: getValue("Problem and Proposed Solution") || null,
                evidenceOfDemand: getValue("Evidence of Demand") || null,
                fundingObjectiveAndProposition: getValue("Funding Objective and Proposition") || null,
            },
            highlights: {
                marketOpportunity: getValue("Market Opportunity") || null,
                targetCustomers: getValue("Target Customers") || null,
                marketSizeAndGrowthPotential: getValue("Market Size and Growth Potential") || null,
                tractionAndValidation: getValue("Traction and Validation") || null,
                existingDebt: getValue("Existing Debt") || null,
                businessModel: getValue("Business Model") || null,
                competitiveAdvantage: getValue("Competitive Advantage") || null,
                proprietaryTechnology: getValue("Proprietary Technology") || null,
                goToMarketStrategy: getValue("Go-to-Market Strategy") || null,
            },
            details: {
                historicalFinancialPerformance: Array.from({ length: historicalCount }, (_, index) => ({ year: getValue(`Historical year ${index + 1}`) || null, revenue: getNumber(`Historical revenue ${index + 1}`), grossProfit: getNumber(`Historical gross profit ${index + 1}`), netProfit: getNumber(`Historical net profit ${index + 1}`) })),
                keyMetrics: Array.from({ length: metricCount }, (_, index) => ({ label: getValue(`Metric label ${index + 1}`) || null, value: getValue(`Metric value ${index + 1}`) || null, caption: getValue(`Metric caption ${index + 1}`) || null })),
                financialProjections: Array.from({ length: projectionCount }, (_, index) => ({ year: getValue(`Projection year ${index + 1}`) || null, revenue: getNumber(`Projected revenue ${index + 1}`), netProfit: getNumber(`Projected net profit ${index + 1}`) })),
                keyAssumptions: Array.from({ length: assumptionCount }, (_, index) => getValue(`Key assumption ${index + 1}`)).filter(Boolean),
                cashRequirements: { amountNeeded: getNumber("Amount needed"), monthlyBurn: getNumber("Monthly burn"), runway: getNumber("Current runway in months"), note: getValue("Cash requirements note") || null },
                risks: Array.from({ length: riskCount }, (_, index) => ({ category: getValue(`Risk category ${index + 1}`) || null, risk: getValue(`Risk description ${index + 1}`) || null, likelihood: getValue(`Risk likelihood ${index + 1}`) || null, mitigation: getValue(`Risk mitigation ${index + 1}`) || null })),
                managementTeam: Array.from({ length: teamCount }, (_, index) => ({ name: getValue(`Team member ${index + 1} full name`) || null, role: getValue(`Team member ${index + 1} role`) || null, bio: getValue(`Team member ${index + 1} short bio`) || null, linkedIn: getValue(`Team member ${index + 1} LinkedIn`) || null, avatarPath: `/avatars/tm${index + 1}.png` })),
                investorAccessibleDisclosures: getValue("Investor-Accessible Disclosures") || null,
            },
            supportingMedia: { pitchVideoReference: null, companyPhotoReferences: [] },
        }
    }

    useEffect(() => { registerGetter?.(getPayload) })

    return <div ref={rootRef} className="space-y-3">
        <PageSection title="A. Overview"><div className="space-y-2"><label className="block text-[14px] font-medium leading-[17px]">Company / Offering Headline <span className="text-[#D11313]">*</span><CampaignSetupTextInput aria-label="Company / Offering Headline" defaultValue={initialValue?.overview?.companyOfferingHeadline ?? ""} className="mt-2" /></label><LabeledArea label="Problem and Proposed Solution" defaultValue={initialValue?.overview?.problemAndProposedSolution ?? ""} /><LabeledArea label="Evidence of Demand" defaultValue={initialValue?.overview?.evidenceOfDemand ?? ""} /><LabeledArea label="Funding Objective and Proposition" defaultValue={initialValue?.overview?.fundingObjectiveAndProposition ?? ""} /></div></PageSection>
        <PageSection title="B. Highlights"><div className="space-y-5"><LabeledArea label="Market Opportunity" defaultValue={initialValue?.highlights?.marketOpportunity ?? ""} /><LabeledArea label="Target Customers" defaultValue={initialValue?.highlights?.targetCustomers ?? ""} /><LabeledArea label="Market Size and Growth Potential" defaultValue={initialValue?.highlights?.marketSizeAndGrowthPotential ?? ""} /><LabeledArea label="Traction and Validation" defaultValue={initialValue?.highlights?.tractionAndValidation ?? ""} /><div><p className="text-[14px] font-medium">Use of Funds <span className="text-[12px] font-normal text-[#858585]">(from Fundraise Information)</span></p><p className="mt-2 text-[12px] text-[#505050]">Use-of-funds allocations will appear here from Fundraise Information.</p></div><LabeledArea label="Existing Debt" defaultValue={initialValue?.highlights?.existingDebt ?? ""} /><LabeledArea label="Business Model" defaultValue={initialValue?.highlights?.businessModel ?? ""} /><LabeledArea label="Competitive Advantage" defaultValue={initialValue?.highlights?.competitiveAdvantage ?? ""} /><LabeledArea label="Proprietary Technology" required={false} defaultValue={initialValue?.highlights?.proprietaryTechnology ?? ""} /><LabeledArea label="Go-to-Market Strategy" defaultValue={initialValue?.highlights?.goToMarketStrategy ?? ""} /></div></PageSection>
        <InvestorDetailsSection initialValue={initialValue?.details} />
        <PageSection title="D. Supporting Media"><div className="space-y-4"><div><p className="mb-2 text-[14px] font-medium">Pitch Video <span className="text-[12px] font-normal text-[#858585]">(optional, MP4)</span></p><button type="button" className="flex h-24 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[#B8B8B8] text-[12px] text-[#858585] hover:bg-[#FAFAFA]"><Upload className="h-4 w-4" />Upload a short pitch video (MP4, up to 200 MB)</button></div><div><p className="mb-2 text-[14px] font-medium">Company / Product Photos <span className="text-[12px] font-normal text-[#858585]">(JPG, maximum five)</span></p><button type="button" className="flex h-24 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[#B8B8B8] text-[12px] text-[#858585] hover:bg-[#FAFAFA]"><Upload className="h-4 w-4" />Add JPG photos (5 left)</button></div><div><p className="mb-2 text-[14px] font-medium">Company Logo</p><div className="flex h-14 items-center gap-3 rounded-lg border border-[#EAEAEA] px-3 text-[12px] text-[#505050]"><div className="flex h-7 w-7 items-center justify-center rounded bg-[#F4FBEF] text-[10px] font-medium text-[#4CBF32]">PNG</div><div><p>Company logo</p><p className="text-[11px] text-[#A8A8A8]">From your company profile. Change it in Settings.</p></div></div></div></div></PageSection>
    </div>
}
