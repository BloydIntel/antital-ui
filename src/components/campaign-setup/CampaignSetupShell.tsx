import { ArrowLeft, Check, Eye, FileText, Trash2 } from "lucide-react"
import Link from "next/link"
import { CampaignSetupStepRail, type CampaignSetupStep } from "@/components/campaign-setup/CampaignSetupStepRail"

type CampaignSetupShellProps = {
    campaign: { id?: number; name: string; fundingTarget: number; instrumentType: string; investmentRound: string | null }
    savedAt: Date | null
    activeStep: number
    completedSteps: number
    progress: number
    steps: CampaignSetupStep[]
    panelTitle: string
    panelBadge?: string
    panelAction?: React.ReactNode
    topContent?: React.ReactNode
    onBack: () => void
    onSaveExit?: () => void
    previewHref?: string
    isReadOnly?: boolean
    onStepClick?: (step: number) => void
    children: React.ReactNode
}

export function CampaignSetupShell({ campaign, savedAt, activeStep, completedSteps, progress, steps, panelTitle, panelBadge, panelAction, topContent, onBack, onSaveExit, previewHref, isReadOnly = false, onStepClick, children }: CampaignSetupShellProps) {
    const fundingTarget = `₦${campaign.fundingTarget.toLocaleString("en-NG")}`
    const resolvedPreviewHref = previewHref ?? (campaign.id ? `/campaigns/${campaign.id}/preview` : undefined)
    return <div className="min-w-0 pb-10 text-[#1B1B1B]">
        <button type="button" onClick={onBack} className="mb-7 inline-flex cursor-pointer items-center gap-3 text-[16px] text-[#858585] transition-colors hover:text-[#1B1B1B]"><ArrowLeft className="h-6 w-6 text-[#1B1B1B]" />Back to Campaign Setup</button>
        <div className="mb-6 flex w-full max-w-[1120px] flex-col gap-5 min-[1400px]:flex-row min-[1400px]:items-center min-[1400px]:justify-between">
            <div className="min-w-0"><h1 className="truncate font-rethink-sans text-[24px] font-medium leading-[29px] tracking-[-0.01em] text-[#1B1B1B]">{campaign.name}</h1><div className="mt-2 flex flex-wrap items-center gap-3 text-[14px] leading-[18px] text-[#505050]"><span className="rounded border border-[#EAEAEA] px-2 py-1 text-[11px] leading-4 text-[#505050]">Draft</span><span>{campaign.instrumentType} · {fundingTarget} · {campaign.investmentRound ?? "Seed Round"}</span><span className="inline-flex items-center gap-2 text-[#858585]"><Check className="h-4 w-4 rounded-full text-[#4CBF32]" />{savedAt ? `Saved ${savedAt.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}` : "Draft saved automatically"}</span></div></div>
            <div className="flex flex-wrap items-center gap-3">{resolvedPreviewHref ? <Link href={resolvedPreviewHref} target="_blank" rel="noopener noreferrer" className="campaign-secondary-cta inline-flex h-10 w-[220px] cursor-pointer items-center justify-center gap-2 rounded-lg px-3 text-[14px] font-medium"><Eye className="h-5 w-5" />Preview Campaign Page</Link> : <button type="button" disabled={isReadOnly} className="campaign-secondary-cta inline-flex h-10 w-[220px] cursor-pointer items-center justify-center gap-2 rounded-lg px-3 text-[14px] font-medium disabled:cursor-not-allowed disabled:opacity-50"><Eye className="h-5 w-5" />Preview Campaign Page</button>}<button type="button" onClick={onSaveExit ?? onBack} disabled={isReadOnly} className="campaign-secondary-cta inline-flex h-10 w-[136px] cursor-pointer items-center justify-center gap-2 rounded-lg px-3 text-[14px] font-medium disabled:cursor-not-allowed disabled:opacity-50"><FileText className="h-5 w-5" />Save &amp; Exit</button><button type="button" aria-label="Delete campaign draft is unavailable" title="Delete campaign draft is unavailable" disabled className="inline-flex h-10 w-12 cursor-not-allowed items-center justify-center rounded-lg border border-[#D11313] bg-white text-[#D11313] opacity-50"><Trash2 className="h-5 w-5" /></button></div>
        </div>
        <div className="grid w-full max-w-[1120px] grid-cols-1 gap-4 min-[1400px]:grid-cols-[285px_819px]"><CampaignSetupStepRail steps={steps} activeStep={activeStep} completedSteps={completedSteps} progress={progress} onStepClick={onStepClick} /><div className={topContent ? "space-y-4" : ""}><section className="w-full overflow-hidden rounded-lg border border-[#EAEAEA] bg-white"><div className="flex min-h-[53px] items-center justify-between gap-4 border-b border-[#EAEAEA] px-6 py-2"><div className="flex items-center gap-2"><h2 className="font-dm-sans text-[16px] font-medium leading-[21px] text-[#040C17]">{panelTitle}</h2>{panelBadge && <span className="rounded border border-[#EAEAEA] px-2 py-1 text-[12px] leading-4 text-[#505050]">{panelBadge}</span>}</div>{panelAction}</div>{topContent ? <div className="space-y-4 p-6">{topContent}</div> : <div className="space-y-6 p-6">{children}</div>}</section>{topContent && <div className="space-y-4">{children}</div>}</div></div>
    </div>
}
