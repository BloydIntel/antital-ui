import { ArrowLeft, ArrowRight } from "lucide-react"

type CampaignSetupFooterProps = {
    onBack?: () => void
    backLabel?: string
    onContinue: () => void
    continueDisabled?: boolean
    continueLabel?: string
}

export function CampaignSetupFooter({ onBack, backLabel = "Fundraise Information", onContinue, continueDisabled = false, continueLabel = "Save & Continue" }: CampaignSetupFooterProps) {
    return <div className="flex flex-col-reverse items-stretch justify-between gap-4 sm:flex-row sm:items-center"><div>{onBack && <button type="button" onClick={onBack} className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#EAEAEA] bg-white px-4 text-[14px] font-medium transition-colors hover:bg-[#B9C65B] sm:w-auto"><ArrowLeft className="h-5 w-5" />{backLabel}</button>}</div><button type="button" onClick={onContinue} disabled={continueDisabled} className="campaign-primary-cta inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-[14px] font-medium leading-[18px] disabled:cursor-not-allowed disabled:opacity-50 sm:min-w-[180px] sm:w-auto"><span>{continueLabel}</span><ArrowRight className="h-5 w-5" /></button></div>
}
