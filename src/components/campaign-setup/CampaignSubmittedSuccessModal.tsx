import { Check } from "lucide-react"
import { CampaignDialog } from "@/components/campaign-setup/CampaignDialog"

type CampaignSubmittedSuccessModalProps = {
    open: boolean
    onClose: () => void
    onBackToDashboard: () => void
}

export function CampaignSubmittedSuccessModal({ open, onClose, onBackToDashboard }: CampaignSubmittedSuccessModalProps) {
    return <CampaignDialog open={open} onClose={onClose} ariaLabelledby="campaign-submitted-title" closeLabel="Close submission success dialog" footer={<button type="button" onClick={onBackToDashboard} className="campaign-primary-cta inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-lg px-5 text-[14px] font-medium leading-[18px]">Back to Dashboard</button>}>
            <div className="flex flex-col items-center text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#86B447] text-white"><Check className="h-12 w-12" strokeWidth={3} /></div>
                <h2 id="campaign-submitted-title" className="mt-6 font-dm-sans text-[14px] font-normal leading-5 tracking-[0.01em] text-[#1B1B1B]">Campaign Submitted Successfully</h2>
                <p className="mt-5 max-w-[520px] font-dm-sans text-[14px] font-normal leading-5 tracking-[0.01em] text-[#505050]">Your campaign has been submitted successfully and is now under review. We’ll notify you if any additional information is required or once your campaign has been approved.</p>
            </div>
    </CampaignDialog>
}
