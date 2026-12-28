import { ChevronDown } from "lucide-react"

type CampaignSetupFieldProps = {
    label: string
    required?: boolean
    helperText?: string
    children: React.ReactNode
}

export function CampaignSetupField({ label, required = false, helperText, children }: CampaignSetupFieldProps) {
    return <div className="min-w-0"><label className="mb-2 block text-[14px] font-medium leading-[17px]">{label}{required && <span className="text-[#D11313]">*</span>}</label>{children}{helperText && <p className="mt-2 text-[12px] leading-4 text-[#A8A8A8]">{helperText}</p>}</div>
}

export function CampaignSetupTextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
    return <input {...props} className={`h-10 w-full rounded-lg border border-[#EAEAEA] px-3 text-[14px] text-[#505050] outline-none focus:border-[#385F57] ${props.className ?? ""}`} />
}

export function CampaignSetupCurrencyInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
    return <div className="relative"><span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[14px] text-[#505050]">₦</span><input {...props} inputMode="decimal" className={`h-10 w-full rounded-lg border border-[#EAEAEA] pl-8 pr-3 text-[14px] text-[#505050] outline-none focus:border-[#385F57] ${props.className ?? ""}`} /></div>
}

export function CampaignSetupSelect({ children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
    return <div className="relative"><select {...props} className={`h-10 w-full appearance-none rounded-lg border border-[#EAEAEA] bg-white px-3 pr-10 text-[14px] text-[#505050] outline-none focus:border-[#385F57] ${props.className ?? ""}`}>{children}</select><ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2" /></div>
}

export function CampaignSetupTextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
    return <textarea {...props} className={`w-full resize-none rounded-lg border border-[#EAEAEA] px-3 py-3 text-[14px] leading-5 text-[#505050] outline-none focus:border-[#385F57] ${props.className ?? ""}`} />
}
