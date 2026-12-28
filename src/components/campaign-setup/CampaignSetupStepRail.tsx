import { Check } from "lucide-react"

export type CampaignSetupStep = { title: string; status: string }

type CampaignSetupStepRailProps = {
    steps: CampaignSetupStep[]
    activeStep: number
    completedSteps: number
    progress: number
    onStepClick?: (step: number) => void
}

export function CampaignSetupStepRail({ steps, activeStep, completedSteps, progress, onStepClick }: CampaignSetupStepRailProps) {
    return (
        <aside className="h-fit w-full rounded-lg border border-[#EAEAEA] bg-white p-4">
            <div className="space-y-1">
                {steps.map((step, index) => {
                    const isActive = index === activeStep
                    const isComplete = index < completedSteps
                    return (
                        <button key={step.title} type="button" onClick={() => onStepClick?.(index)} className={`relative flex w-full h-14 items-center gap-2 rounded-lg p-2 text-left ${isActive ? "h-[57px] border border-[#A7B832] bg-[#EDF1D6]" : onStepClick ? "cursor-pointer hover:bg-[#FAFAFA]" : "cursor-default"}`}>
                            {index < steps.length - 1 && <span className="absolute left-[19px] top-[47px] z-0 h-5 w-px bg-[#E2E8F0]" />}
                            <span className={`z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[12px] leading-4 ${isActive || isComplete ? "border-[#A7B832] text-[#A7B832]" : "border-[#E2E8F0] text-[#858585]"}`}>
                                {isComplete ? <Check className="h-4 w-4" /> : index + 1}
                            </span>
                            <div className="min-w-0"><p className="truncate text-[14px] leading-5">{step.title}</p><p className="text-[12px] leading-4 text-[#858585]">{isComplete ? "Complete" : step.status}</p></div>
                        </button>
                    )
                })}
            </div>
            <div className="mt-4 text-[12px] leading-4 text-[#858585]">Setup {progress}% complete</div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-[#EDF1D6]"><div className="h-full rounded-full bg-[#A7B832] transition-[width] duration-300" style={{ width: `${progress}%` }} /></div>
        </aside>
    )
}
