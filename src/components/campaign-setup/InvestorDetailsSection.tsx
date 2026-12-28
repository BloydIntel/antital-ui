import { useState, type ComponentProps, type ReactNode } from "react"
import Image from "next/image"
import { ChevronUp, Plus, Trash2 } from "lucide-react"
import { CampaignSetupCurrencyInput as BaseCurrencyInput, CampaignSetupSelect as BaseSelect, CampaignSetupTextArea as BaseTextArea, CampaignSetupTextInput as BaseTextInput } from "@/components/campaign-setup/CampaignSetupField"
import type { FundraiserInvestorFacingDetails } from "@/types/fundraiser-campaign-api"

type HistoricalRow = { year: string; revenue: string; grossProfit: string; netProfit: string }
type MetricRow = { label: string; value: string; caption: string }
type ProjectionRow = { year: string; revenue: string; netProfit: string }
type RiskRow = { category: string; risk: string; likelihood: string; mitigation: string }
type TeamRow = { name: string; role: string; bio: string; linkedin: string }

const emptyHistorical = (): HistoricalRow => ({ year: "", revenue: "", grossProfit: "", netProfit: "" })
const emptyMetric = (): MetricRow => ({ label: "", value: "", caption: "" })
const emptyProjection = (): ProjectionRow => ({ year: "", revenue: "", netProfit: "" })
const emptyRisk = (): RiskRow => ({ category: "", risk: "", likelihood: "", mitigation: "" })
const emptyTeam = (): TeamRow => ({ name: "", role: "", bio: "", linkedin: "" })
const teamAvatarPaths = ["/avatars/tm1.png", "/avatars/tm2.png", "/avatars/tm3.png"]

function CampaignSetupTextInput(props: ComponentProps<typeof BaseTextInput>) {
    const { className, ...rest } = props
    return <BaseTextInput {...rest} className={`${className ?? ""} !h-10 !px-3 !text-[14px]`} />
}

function CampaignSetupCurrencyInput(props: ComponentProps<typeof BaseCurrencyInput>) {
    const { className, ...rest } = props
    return <BaseCurrencyInput {...rest} className={`${className ?? ""} !h-10 !pl-8 !text-[14px]`} />
}

function CampaignSetupSelect(props: ComponentProps<typeof BaseSelect>) {
    const { className, ...rest } = props
    return <BaseSelect {...rest} className={`${className ?? ""} !h-10 !px-3 !pr-10 !text-[14px]`} />
}

function CampaignSetupTextArea(props: ComponentProps<typeof BaseTextArea>) {
    const { className, ...rest } = props
    return <BaseTextArea {...rest} className={`${className ?? ""} !px-3 !py-3 !text-[14px]`} />
}
const cleanNumber = (value: string) => value.replace(/[^0-9.-]/g, "")
const formatNumber = (value: string) => {
    const numeric = Number(value)
    return value && Number.isFinite(numeric) ? numeric.toLocaleString("en-NG") : value
}

function updateRow<T>(setRows: React.Dispatch<React.SetStateAction<T[]>>, index: number, patch: Partial<T>) {
    setRows((rows) => rows.map((row, rowIndex) => rowIndex === index ? { ...row, ...patch } : row))
}

function DeleteButton({ label, onClick, compact = false }: { label: string; onClick: () => void; compact?: boolean }) {
    return <button type="button" aria-label={label} onClick={onClick} className={`${compact ? "h-8 w-8 rounded" : "h-10 w-10 rounded-lg"} inline-flex shrink-0 cursor-pointer items-center justify-center border border-[#EAEAEA] bg-white text-[#D4001A] transition-colors hover:bg-[#FFF7F7]`}><Trash2 className={compact ? "h-4 w-4" : "h-4 w-4"} /></button>
}

function AddButton({ children, onClick }: { children: string; onClick: () => void }) {
    return <button type="button" onClick={onClick} className="mt-4 inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#EAEAEA] bg-white px-3 text-[14px] font-medium transition-colors hover:bg-[#FAFAFA]"><Plus className="h-4 w-4" />{children}</button>
}

function SectionHeading({ children, helper }: { children: ReactNode; helper?: string }) {
    return <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h3 className="text-[16px] font-medium leading-[21px]">{children}</h3>{helper && <span className="text-[12px] text-[#858585]">{helper}</span>}</div>
}

export function InvestorDetailsSection({ initialValue }: { initialValue?: FundraiserInvestorFacingDetails | null }) {
    const inputValue = (value: string | number | null | undefined) => value == null ? "" : String(value)
    const [historical, setHistorical] = useState<HistoricalRow[]>(() => initialValue?.historicalFinancialPerformance?.length ? initialValue.historicalFinancialPerformance.map((row) => ({ year: inputValue(row.year), revenue: inputValue(row.revenue), grossProfit: inputValue(row.grossProfit), netProfit: inputValue(row.netProfit) })) : [emptyHistorical(), emptyHistorical(), emptyHistorical()])
    const [metrics, setMetrics] = useState<MetricRow[]>(() => initialValue ? initialValue.keyMetrics.map((row) => ({ label: inputValue(row.label), value: inputValue(row.value), caption: inputValue(row.caption) })) : [emptyMetric(), emptyMetric()])
    const [projections, setProjections] = useState<ProjectionRow[]>(() => initialValue?.financialProjections?.length ? initialValue.financialProjections.map((row) => ({ year: inputValue(row.year), revenue: inputValue(row.revenue), netProfit: inputValue(row.netProfit) })) : [emptyProjection(), emptyProjection(), emptyProjection()])
    const [assumptions, setAssumptions] = useState<string[]>(() => initialValue ? initialValue.keyAssumptions : ["", "", ""])
    const [cash, setCash] = useState(() => ({ amountNeeded: inputValue(initialValue?.cashRequirements?.amountNeeded), monthlyBurn: inputValue(initialValue?.cashRequirements?.monthlyBurn), runway: inputValue(initialValue?.cashRequirements?.runway), note: inputValue(initialValue?.cashRequirements?.note) }))
    const [risks, setRisks] = useState<RiskRow[]>(() => initialValue?.risks?.length ? initialValue.risks.map((row) => ({ category: inputValue(row.category), risk: inputValue(row.risk), likelihood: inputValue(row.likelihood), mitigation: inputValue(row.mitigation) })) : [emptyRisk(), emptyRisk(), emptyRisk()])
    const [team, setTeam] = useState<TeamRow[]>(() => initialValue?.managementTeam?.length ? initialValue.managementTeam.map((member) => ({ name: inputValue(member.name), role: inputValue(member.role), bio: inputValue(member.bio), linkedin: inputValue(member.linkedIn) })) : [emptyTeam(), emptyTeam(), emptyTeam()])
    const [disclosures, setDisclosures] = useState(() => inputValue(initialValue?.investorAccessibleDisclosures))
    const [isOpen, setIsOpen] = useState(true)

    return <div className="rounded-lg border border-[#EAEAEA] bg-white p-4">
        <div className="mb-4 flex items-center justify-between"><h2 className="text-[16px] font-medium leading-[21px]">C. Details</h2><button type="button" aria-label={`${isOpen ? "Collapse" : "Expand"} Details section`} aria-expanded={isOpen} onClick={() => setIsOpen((value) => !value)} className="inline-flex h-6 w-6 items-center justify-center rounded border border-[#EAEAEA] text-[#505050] transition-colors hover:bg-[#FAFAFA]"><ChevronUp className={`h-4 w-4 transition-transform duration-200 ${isOpen ? "" : "rotate-180"}`} /></button></div>
        {isOpen && <div>

        <section className="border-b border-[#EAEAEA] pb-8">
            <SectionHeading helper="At least 2 years · shown as a table">Historical Financial Performance <span className="text-[#D11313]">*</span></SectionHeading>
            <div className="grid grid-cols-[146px_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_48px] gap-3 text-[14px] text-[#858585]"><span>Year</span><span>Revenue</span><span>Gross Profit</span><span>Net Profit</span><span /></div>
            <div className="mt-3 space-y-3">{historical.map((row, index) => <div className="grid grid-cols-[146px_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_48px] gap-3" key={index}><CampaignSetupTextInput aria-label={`Historical year ${index + 1}`} value={row.year} onChange={(event) => updateRow(setHistorical, index, { year: event.target.value })} /><CampaignSetupCurrencyInput aria-label={`Historical revenue ${index + 1}`} value={formatNumber(row.revenue)} onChange={(event) => updateRow(setHistorical, index, { revenue: cleanNumber(event.target.value) })} /><CampaignSetupCurrencyInput aria-label={`Historical gross profit ${index + 1}`} value={formatNumber(row.grossProfit)} onChange={(event) => updateRow(setHistorical, index, { grossProfit: cleanNumber(event.target.value) })} /><CampaignSetupCurrencyInput aria-label={`Historical net profit ${index + 1}`} value={formatNumber(row.netProfit)} onChange={(event) => updateRow(setHistorical, index, { netProfit: cleanNumber(event.target.value) })} /><DeleteButton label={`Delete historical year ${index + 1}`} onClick={() => setHistorical((rows) => rows.filter((_, rowIndex) => rowIndex !== index))} /></div>)}</div>
            <AddButton onClick={() => setHistorical((rows) => [...rows, emptyHistorical()])}>Add Year</AddButton>
            <div className="mt-8"><SectionHeading helper="optional, up to 4 · shown as highlight cards">Key metrics</SectionHeading><div className="grid grid-cols-[minmax(0,1fr)_200px_minmax(0,1fr)_48px] gap-3 text-[14px] text-[#858585]"><span>Label</span><span>Value</span><span>Caption</span><span /></div><div className="mt-3 space-y-3">{metrics.map((row, index) => <div className="grid grid-cols-[minmax(0,1fr)_200px_minmax(0,1fr)_48px] gap-3" key={index}><CampaignSetupTextInput aria-label={`Metric label ${index + 1}`} value={row.label} onChange={(event) => updateRow(setMetrics, index, { label: event.target.value })} /><CampaignSetupTextInput aria-label={`Metric value ${index + 1}`} value={row.value} onChange={(event) => updateRow(setMetrics, index, { value: event.target.value })} /><CampaignSetupTextInput aria-label={`Metric caption ${index + 1}`} value={row.caption} onChange={(event) => updateRow(setMetrics, index, { caption: event.target.value })} /><DeleteButton label={`Delete metric ${index + 1}`} onClick={() => setMetrics((rows) => rows.filter((_, rowIndex) => rowIndex !== index))} /></div>)}</div><AddButton onClick={() => setMetrics((rows) => rows.length < 4 ? [...rows, emptyMetric()] : rows)}>Add Metric</AddButton></div>
        </section>

        <section className="border-b border-[#EAEAEA] py-8">
            <SectionHeading helper="3–5 years · table + bullet list">Financial Projections and Assumptions <span className="text-[#D11313]">*</span></SectionHeading>
            <div className="grid grid-cols-[146px_minmax(0,1fr)_minmax(0,1fr)_48px] gap-3 text-[14px] text-[#858585]"><span>Year</span><span>Project Revenue</span><span>Project Net Profit</span><span /></div>
            <div className="mt-3 space-y-3">{projections.map((row, index) => <div className="grid grid-cols-[146px_minmax(0,1fr)_minmax(0,1fr)_48px] gap-3" key={index}><CampaignSetupTextInput aria-label={`Projection year ${index + 1}`} value={row.year} onChange={(event) => updateRow(setProjections, index, { year: event.target.value })} /><CampaignSetupCurrencyInput aria-label={`Projected revenue ${index + 1}`} value={formatNumber(row.revenue)} onChange={(event) => updateRow(setProjections, index, { revenue: cleanNumber(event.target.value) })} /><CampaignSetupCurrencyInput aria-label={`Projected net profit ${index + 1}`} value={formatNumber(row.netProfit)} onChange={(event) => updateRow(setProjections, index, { netProfit: cleanNumber(event.target.value) })} /><DeleteButton label={`Delete projection year ${index + 1}`} onClick={() => setProjections((rows) => rows.filter((_, rowIndex) => rowIndex !== index))} /></div>)}</div><AddButton onClick={() => setProjections((rows) => [...rows, emptyProjection()])}>Add Year</AddButton>
            <div className="mt-8"><SectionHeading helper="one per line">Key assumptions</SectionHeading><div className="space-y-3">{assumptions.map((assumption, index) => <div className="flex gap-3" key={index}><CampaignSetupTextInput aria-label={`Key assumption ${index + 1}`} value={assumption} onChange={(event) => setAssumptions((rows) => rows.map((row, rowIndex) => rowIndex === index ? event.target.value : row))} /><DeleteButton label={`Delete assumption ${index + 1}`} onClick={() => setAssumptions((rows) => rows.filter((_, rowIndex) => rowIndex !== index))} /></div>)}</div><AddButton onClick={() => setAssumptions((rows) => [...rows, ""])}>Add Assumption</AddButton></div>
        </section>

        <section className="border-b border-[#EAEAEA] py-8"><SectionHeading>Cash Requirements <span className="text-[#D11313]">*</span></SectionHeading><div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_48px] gap-3"><CampaignSetupCurrencyInput aria-label="Amount needed" value={formatNumber(cash.amountNeeded)} onChange={(event) => setCash((value) => ({ ...value, amountNeeded: cleanNumber(event.target.value) }))} /><CampaignSetupCurrencyInput aria-label="Monthly burn" value={formatNumber(cash.monthlyBurn)} onChange={(event) => setCash((value) => ({ ...value, monthlyBurn: cleanNumber(event.target.value) }))} /><CampaignSetupTextInput aria-label="Current runway in months" value={cash.runway} onChange={(event) => setCash((value) => ({ ...value, runway: event.target.value }))} /><DeleteButton label="Delete cash requirements" onClick={() => setCash({ amountNeeded: "", monthlyBurn: "", runway: "", note: "" })} /></div><div className="mt-4"><label className="mb-2 block text-[14px] font-medium">Note <span className="text-[#858585]">(optional, 200 characters)</span></label><CampaignSetupTextInput aria-label="Cash requirements note" value={cash.note} maxLength={200} onChange={(event) => setCash((value) => ({ ...value, note: event.target.value }))} /></div></section>

        <section className="border-b border-[#EAEAEA] py-8"><SectionHeading helper="At least 2 · shown as risk cards">Risks and Mitigation <span className="text-[#D11313]">*</span></SectionHeading><div className="space-y-3">{risks.map((row, index) => <div className="rounded-lg border border-[#EAEAEA] p-4" key={index}><div className="mb-3 flex items-center justify-between"><h4 className="text-[14px] font-medium">Risk {index + 1}</h4><DeleteButton label={`Delete risk ${index + 1}`} onClick={() => setRisks((rows) => rows.filter((_, rowIndex) => rowIndex !== index))} /></div><div className="grid grid-cols-1 gap-2 xl:grid-cols-[248px_minmax(0,1fr)_248px]"><CampaignSetupSelect aria-label={`Risk category ${index + 1}`} value={row.category} onChange={(event) => updateRow(setRisks, index, { category: event.target.value })}><option value="">Category</option><option>Currency</option><option>Competition</option><option>Key Person</option><option>Regulatory</option></CampaignSetupSelect><CampaignSetupTextInput aria-label={`Risk description ${index + 1}`} value={row.risk} onChange={(event) => updateRow(setRisks, index, { risk: event.target.value })} placeholder="Risk" /><CampaignSetupSelect aria-label={`Risk likelihood ${index + 1}`} value={row.likelihood} onChange={(event) => updateRow(setRisks, index, { likelihood: event.target.value })}><option value="">Likelihood</option><option>Low</option><option>Medium</option><option>High</option></CampaignSetupSelect></div><label className="mb-2 mt-3 block text-[14px] font-medium">How you manage it <span className="text-[#858585]">(300 characters)</span></label><CampaignSetupTextArea aria-label={`Risk mitigation ${index + 1}`} maxLength={300} value={row.mitigation} onChange={(event) => updateRow(setRisks, index, { mitigation: event.target.value })} className="h-24" /></div>)}</div><AddButton onClick={() => setRisks((rows) => [...rows, emptyRisk()])}>Add Risk</AddButton></section>

        <section className="pt-8"><SectionHeading helper="At least 1 · shown as profile cards">Management Team <span className="text-[#D11313]">*</span></SectionHeading><div className="space-y-3">{team.map((member, index) => <div className="rounded-2xl border border-[#EAEAEA] p-4" key={index}><div className="grid grid-cols-[72px_minmax(0,1fr)] gap-4"><div className="flex h-[72px] w-[72px] items-center justify-center overflow-hidden rounded-full bg-[#F1F4FA]" aria-label={`Team member ${index + 1} avatar`} role="img"><Image src={teamAvatarPaths[index] ?? teamAvatarPaths[0]} alt={`Team member ${index + 1} avatar`} width={72} height={72} className="h-full w-full object-cover" /></div><div><div className="mb-3 flex items-center justify-between"><h4 className="text-[14px] font-medium leading-[17px]">Team member {index + 1}</h4><DeleteButton compact label={`Delete team member ${index + 1}`} onClick={() => setTeam((rows) => rows.filter((_, rowIndex) => rowIndex !== index))} /></div><div className="grid grid-cols-2 gap-2"><div><label className="mb-2 block text-[14px] font-medium leading-[17px]">Full name</label><CampaignSetupTextInput aria-label={`Team member ${index + 1} full name`} value={member.name} onChange={(event) => updateRow(setTeam, index, { name: event.target.value })} placeholder="Full name" /></div><div><label className="mb-2 block text-[14px] font-medium leading-[17px]">Role</label><CampaignSetupTextInput aria-label={`Team member ${index + 1} role`} value={member.role} onChange={(event) => updateRow(setTeam, index, { role: event.target.value })} placeholder="Role" /></div></div><label className="mb-2 mt-3 block text-[14px] font-medium leading-[17px]">Short Bio <span className="text-[#858585]">(300 characters)</span></label><CampaignSetupTextArea aria-label={`Team member ${index + 1} short bio`} maxLength={300} value={member.bio} onChange={(event) => updateRow(setTeam, index, { bio: event.target.value })} className="h-20" /><label className="mb-2 mt-3 block text-[14px] font-medium leading-[17px]">LinkedIn <span className="text-[#858585]">(300 characters)</span></label><CampaignSetupTextInput aria-label={`Team member ${index + 1} LinkedIn`} maxLength={300} value={member.linkedin} onChange={(event) => updateRow(setTeam, index, { linkedin: event.target.value })} placeholder="linkedin.com/in/..." /></div></div></div>)}</div><AddButton onClick={() => setTeam((rows) => [...rows, emptyTeam()])}>Add Team Member</AddButton><div className="mt-6"><label className="mb-2 block text-[14px] font-medium">Investor-Accessible Disclosures <span className="text-[#D11313]">*</span></label><CampaignSetupTextArea aria-label="Investor-Accessible Disclosures" value={disclosures} onChange={(event) => setDisclosures(event.target.value)} className="h-[80px]" /></div><p className="mt-4 text-[12px] text-[#A8A8A8]">Documents you marked investor-accessible are listed automatically under disclosures.</p></section>
        </div>}
    </div>
}
