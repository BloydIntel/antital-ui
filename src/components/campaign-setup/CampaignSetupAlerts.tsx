import { Check, Info, TriangleAlert } from "lucide-react"

export function CampaignSetupWarning({ items, compact = false }: { items: string[]; compact?: boolean }) {
    if (items.length === 0) return null
    const visibleItems = items.slice(0, 6)
    return <div className={`flex items-start gap-2 rounded border border-[#FCE9C4] bg-[#FEF8EC] px-2 py-2 text-[14px] leading-5 text-[#C39435] ${compact ? "h-[75px] overflow-hidden" : "min-h-9"}`} role="alert"><TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" /><span className={compact ? "max-h-[59px] overflow-hidden" : ""}><strong>{items.length} {items.length === 1 ? "item" : "items"} to complete:</strong> {visibleItems.join(" · ")}{items.length > visibleItems.length ? " …" : ""}</span></div>
}

export function CampaignSetupSuccess() {
    return <div className="flex h-9 items-center gap-2 rounded border border-[#2D7A1F] bg-[#F4FBEF] px-2 text-[14px] leading-5 text-[#28651F]" role="status"><Check className="h-4 w-4 shrink-0" /><span>This section is complete.</span></div>
}

export function CampaignSetupInfo({ children, compact = false }: { children: React.ReactNode; compact?: boolean }) {
    return <div className={`flex items-start gap-2 rounded border border-[#C7DDF6] bg-[#EDF4FC] px-2 py-2 text-[14px] leading-5 text-[#3B73B5] ${compact ? "h-[75px] overflow-hidden" : "min-h-9"}`} role="note"><Info className="mt-0.5 h-4 w-4 shrink-0" /><span className={compact ? "max-h-[59px] overflow-hidden" : ""}>{children}</span></div>
}
