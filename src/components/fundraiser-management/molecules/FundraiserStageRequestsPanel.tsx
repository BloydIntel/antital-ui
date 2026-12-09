import { useState, type ReactNode } from "react"
import { ChevronDown, Upload } from "lucide-react"

export function FundraiserStageRequestsPanel({
  documentRequestCount,
  changeRequestCount,
  documentContent,
  changeContent,
  onRequestMoreDocuments,
}: {
  documentRequestCount: number
  changeRequestCount: number
  documentContent?: ReactNode
  changeContent?: ReactNode
  onRequestMoreDocuments: () => void
}) {
  const [openSection, setOpenSection] = useState<"documents" | "changes">("documents")

  return (
    <>
      <div className="mt-5 space-y-3 px-4">
        <section className="overflow-hidden rounded-lg border border-[#E7E7E7]">
          <button type="button" aria-expanded={openSection === "documents"} onClick={() => setOpenSection((current) => current === "documents" ? "changes" : "documents")} className="flex h-10 w-full items-center justify-between px-3 text-left text-sm font-medium">
            <span>Document Request ({documentRequestCount})</span>
            <ChevronDown className={`h-4 w-4 transition-transform ${openSection === "documents" ? "rotate-180" : ""}`} />
          </button>
          {openSection === "documents" && (
            <div className="border-t border-[#E7E7E7] p-4">
              {documentRequestCount ? documentContent : <div className="flex items-center gap-3 rounded-lg border border-[#F3D59D] bg-[#FFF9EC] px-4 py-4 text-xs text-[#B27818]"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#B27818] text-[11px] font-semibold">!</span><span>No documents have been requested yet. Request documents from the issuer</span></div>}
            </div>
          )}
        </section>
        <section className="overflow-hidden rounded-lg border border-[#E7E7E7]">
          <button type="button" aria-expanded={openSection === "changes"} onClick={() => setOpenSection((current) => current === "changes" ? "documents" : "changes")} className="flex h-10 w-full items-center justify-between px-3 text-left text-sm font-medium">
            <span>Change Requests ({changeRequestCount})</span>
            <ChevronDown className={`h-4 w-4 transition-transform ${openSection === "changes" ? "rotate-180" : ""}`} />
          </button>
          {openSection === "changes" && (
            <div className="p-0">
              {changeRequestCount ? changeContent : <div className="border-t border-[#E7E7E7] p-4 text-xs text-[#858585]">No change requests have been made.</div>}
            </div>
          )}
        </section>
      </div>
      <div className="px-4 pb-4">
        <FundraiserRequestMoreDocumentsButton onClick={onRequestMoreDocuments} />
      </div>
    </>
  )
}

export function FundraiserRequestMoreDocumentsButton({ onClick }: { onClick: () => void }) {
  return <button type="button" onClick={onClick} className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-[#E3E3E3] text-sm font-medium hover:bg-[#F5F7F1]"><Upload className="h-4 w-4" />Request More Documents</button>
}
