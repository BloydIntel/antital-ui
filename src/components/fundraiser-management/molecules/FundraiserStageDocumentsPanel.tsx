import type { ReactNode } from "react"

export interface FundraiserStageDocumentTab<TKey extends string = string> {
  key: TKey
  label: string
}

export function FundraiserStageDocumentsPanel<TKey extends string>({
  tabs,
  activeTab,
  onTabChange,
  summary,
  children,
}: {
  tabs: FundraiserStageDocumentTab<TKey>[]
  activeTab: TKey
  onTabChange: (tab: TKey) => void
  summary: ReactNode
  children: ReactNode
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-[#E0E7ED] bg-white">
      <div className="flex items-center justify-between border-b border-[#E7E7E7] px-4 pt-4">
        <div className="flex items-center gap-6">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              aria-current={activeTab === tab.key ? "page" : undefined}
              onClick={() => onTabChange(tab.key)}
              className={`border-b-2 px-1 pb-3 text-sm font-medium ${activeTab === tab.key ? "border-[#A4B923] text-[#063C34]" : "border-transparent text-[#858585]"}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <span className="pb-3 text-xs text-[#858585]">{summary}</span>
      </div>
      {children}
    </section>
  )
}

export function FundraiserStageDocumentTableHeader({ requestedByLabel = "Requested by" }: { requestedByLabel?: string }) {
  return (
    <div className="mt-4 grid grid-cols-[minmax(0,1fr)_110px_110px_90px] gap-3 px-4 text-xs text-[#252525]">
      <span>Document</span>
      <span>Status</span>
      <span>{requestedByLabel}</span>
      <span className="text-center">Action</span>
    </div>
  )
}
