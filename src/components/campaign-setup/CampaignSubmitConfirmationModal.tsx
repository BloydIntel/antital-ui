import { ArrowRight } from "lucide-react"
import { CampaignDialog } from "@/components/campaign-setup/CampaignDialog"

type CampaignSubmitConfirmationModalProps = {
    open: boolean
    campaignName: string
    fundingTarget: string
    investmentType: string
    onClose: () => void
    onConfirm: () => void
    isSubmitting?: boolean
}

export function CampaignSubmitConfirmationModal({ open, campaignName, fundingTarget, investmentType, onClose, onConfirm, isSubmitting = false }: CampaignSubmitConfirmationModalProps) {
    return <CampaignDialog open={open} onClose={onClose} ariaLabelledby="submit-campaign-title" closeLabel="Close submit campaign dialog" header={<h2 id="submit-campaign-title" className="font-dm-sans text-[16px] font-medium leading-[21px] tracking-[-0.01em] text-[#1B1B1B]">Submit Campaign</h2>} footer={<div className="flex items-center justify-end gap-3">
        <button type="button" onClick={onClose} className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-[#EAEAEA] bg-white px-5 text-[14px] font-medium transition-colors hover:bg-[#B9C65B]">Cancel</button>
        <button type="button" onClick={onConfirm} disabled={isSubmitting} className="campaign-primary-cta inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg px-5 text-[14px] font-medium leading-[18px] disabled:cursor-not-allowed disabled:opacity-60">{isSubmitting ? "Submitting…" : "Confirm Submission"} {!isSubmitting && <ArrowRight className="h-5 w-5" />}</button>
    </div>}>
            <div className="space-y-5">
                <p className="font-dm-sans text-[14px] font-normal leading-5 tracking-[0.01em] text-[#1F1F1F]">{campaignName} will be locked as version 1 and sent to Antital’s due diligence team. You can’t edit it unless Antital asks for changes.</p>
                <dl className="space-y-4">
                    <div className="flex items-start justify-between gap-4 text-[14px] leading-5"><dt className="text-[#858585]">Funding target</dt><dd className="text-[14px] leading-5 tracking-[0.01em] text-[#1F1F1F]">{fundingTarget}</dd></div>
                    <div className="flex items-start justify-between gap-4 text-[14px] leading-5"><dt className="text-[#858585]">Investment type</dt><dd className="text-[14px] leading-5 tracking-[0.01em] text-[#1F1F1F]">{investmentType}</dd></div>
                </dl>
            </div>
    </CampaignDialog>
}
