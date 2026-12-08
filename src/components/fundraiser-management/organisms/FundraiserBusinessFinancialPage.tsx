"use client"

import { useMemo, useState } from "react"
import { CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, FileText, MoreHorizontal, Save, X } from "lucide-react"

import { BUSINESS_FINANCIAL_MOCK, type BusinessFinancialMockDocument } from "@/components/fundraiser-management/data/businessFinancialMock"
import { DecisionDialog } from "@/components/fundraiser-management/molecules/DecisionDialog"
import { DocumentPreviewDialog } from "@/components/fundraiser-management/molecules/DocumentPreviewDialog"
import { InvestmentMemoDialog } from "@/components/fundraiser-management/molecules/InvestmentMemoDialog"
import { FundraiserDetailDefinition, FundraiserStatusBadge } from "@/components/fundraiser-management/molecules/FundraiserDetailPrimitives"
import type { FundraiserDocument } from "@/components/fundraiser-management/types"
import { Textarea } from "@/components/ui/textarea"

type Tab = "financial" | "supporting" | "requests"
type Action = "preview" | "approve" | "reject" | "replace" | "note"

const toDocument = (document: BusinessFinancialMockDocument): FundraiserDocument => ({
  id: document.id,
  name: document.name,
  fileName: `${document.id}.pdf`,
  fileType: "pdf",
  size: "1.2 MB",
  uploadedAt: "Nov 01, 2026",
  kind: "pdf",
  reviewStatus: document.status === "Approved" ? "Reviewed" : document.status === "Rejected" ? "Rejected" : document.status === "Changes Requested" ? "Replacement Requested" : "Pending Review",
  reviewerName: "Sarah Jenkins",
  revisions: document.status === "Approved" ? [{ id: 1, version: 1, name: document.name, fileName: `${document.id}-v1.pdf`, available: true }] : [],
})

function Section({ title, children, action }: { title?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return <section className="overflow-hidden rounded-xl border border-[#E0E7ED] bg-white">
    {title && <div className="flex items-center justify-between border-b border-[#E7E7E7] px-4 py-4"><h2 className="text-base font-medium text-[#063C34]">{title}</h2>{action}</div>}
    <div className={title ? "p-4" : ""}>{children}</div>
  </section>
}

function DocumentRow({ document, menuOpen, onMenu, onAction }: { document: BusinessFinancialMockDocument; menuOpen: boolean; onMenu: () => void; onAction: (action: Action) => void }) {
  const actions: Array<[Action, string]> = [["preview", "Preview"], ["approve", "Approve Document"], ["reject", "Reject Document"], ["replace", "Request Changes"], ["note", "Add Internal Note"]]
  return <div className="relative flex items-center gap-3 border-b border-[#E7E7E7] px-4 py-4 last:border-b-0">
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E7E7E7] text-[#858585]"><FileText className="h-5 w-5" /></span>
    <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{document.name}</p><p className="mt-1 text-xs text-[#858585]">PDF <span aria-hidden="true">•</span> v1 <span aria-hidden="true">•</span> Uploaded Nov 01, 2026</p></div>
    <FundraiserStatusBadge status={document.status} />
    <span className="hidden w-28 text-xs text-[#858585] md:block">{document.requestedBy ?? "—"}</span>
    <button type="button" aria-label={`Actions for ${document.name}`} onClick={onMenu} className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E7E7E7] text-[#666]"><MoreHorizontal className="h-4 w-4" /></button>
    {menuOpen && <div className="absolute right-4 top-14 z-20 w-52 rounded-lg border border-[#E7E7E7] bg-white p-1 shadow-xl">{actions.map(([action, label]) => <button key={action} type="button" onClick={(event) => { event.stopPropagation(); onAction(action) }} className="block w-full rounded px-3 py-2 text-left text-sm hover:bg-[#F5F8F6]">{label}</button>)}</div>}
  </div>
}

export function FundraiserBusinessFinancialPage({ applicationId }: { applicationId: string }) {
  const [documents, setDocuments] = useState<BusinessFinancialMockDocument[]>(BUSINESS_FINANCIAL_MOCK.financialDocuments)
  const [tab, setTab] = useState<Tab>("financial")
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [selectedDocument, setSelectedDocument] = useState<FundraiserDocument | null>(null)
  const [previewMode, setPreviewMode] = useState<"preview" | "review">("preview")
  const [initialDecision, setInitialDecision] = useState<"approve" | "reject" | undefined>()
  const [initialStep, setInitialStep] = useState<1 | 2 | 3>(1)
  const [decisionType, setDecisionType] = useState<"replacement" | "information" | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [notes, setNotes] = useState("")
  const [memoOpen, setMemoOpen] = useState(false)
  const allDocuments = useMemo(() => [...documents, ...BUSINESS_FINANCIAL_MOCK.supportingDocuments], [documents])
  const visibleDocuments = tab === "financial" ? documents : BUSINESS_FINANCIAL_MOCK.supportingDocuments

  const updateStatus = (id: string, status: BusinessFinancialMockDocument["status"], message: string) => {
    setDocuments((current) => current.map((document) => document.id === id ? { ...document, status } : document))
    setFeedback(message)
    setSelectedDocument(null)
  }

  const openAction = (document: BusinessFinancialMockDocument, action: Action) => {
    setOpenMenuId(null)
    const reviewDocument = toDocument(document)
    if (action === "preview" || action === "approve" || action === "reject") {
      setSelectedDocument(reviewDocument)
      setPreviewMode(action === "preview" ? "preview" : "review")
      setInitialDecision(action === "approve" ? "approve" : action === "reject" ? "reject" : undefined)
      setInitialStep(action === "reject" ? 2 : 1)
    } else if (action === "replace") {
      setSelectedDocument(reviewDocument)
      setDecisionType("replacement")
    } else setFeedback(`Internal note opened for ${document.name}.`)
  }

  return <main className="min-h-screen bg-[#F8F9F9] px-4 py-6 text-[#171717] md:px-8">
    <div className="mx-auto max-w-[1440px]">
      <a href={`/fundraiser-management/due-diligence/${applicationId}`} className="mb-5 inline-flex items-center gap-2 text-sm text-[#858585]"><ChevronLeft className="h-4 w-4" />Back to Applications</a>
      <section className="overflow-hidden rounded-xl border border-[#E0E7ED] bg-white">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E7E7E7] px-6 py-6"><div><p className="text-sm text-[#858585]">Stage 2 of 5</p><div className="mt-2 flex items-center gap-3"><h1 className="text-2xl font-semibold">Business &amp; Financial Review</h1><FundraiserStatusBadge status="In Review" /></div></div><button type="button" disabled className="flex items-center gap-2 rounded-lg bg-[#DDE3E1] px-5 py-3 text-sm font-medium text-white"><CheckCircle2 className="h-4 w-4" />Approve</button></div>
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4"><div className="flex items-center gap-3 text-sm"><span>Stage Reviewer</span><button type="button" className="flex items-center gap-6 rounded border border-[#B8B8B8] px-4 py-3">Sarah Jenkins<ChevronDown className="h-4 w-4" /></button><button type="button" className="rounded border border-[#E7E7E7] px-4 py-3">Change Reviewer</button></div><div className="flex gap-3"><button type="button" className="flex items-center gap-2 rounded border border-[#E7E7E7] px-4 py-3 text-sm">View Previous Stage <ChevronLeft className="h-4 w-4" /></button><button type="button" disabled className="flex items-center gap-2 rounded border border-[#E7E7E7] px-4 py-3 text-sm text-[#C7C7C7]">View Next Stage <ChevronRight className="h-4 w-4" /></button></div></div>
      </section>
      {feedback && <div role="status" className="mt-4 flex items-center justify-between rounded-lg border border-[#BCE8B7] bg-[#F5FFF3] px-4 py-3 text-sm text-[#2F8A29]">{feedback}<button type="button" aria-label="Dismiss message" onClick={() => setFeedback(null)}><X className="h-4 w-4" /></button></div>}
      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(350px,0.78fr)_minmax(600px,1.22fr)]">
        <div className="space-y-5">
          <Section title="Application Overview"><dl className="grid grid-cols-2 gap-x-6 gap-y-5"><FundraiserDetailDefinition label="Company Name" value={BUSINESS_FINANCIAL_MOCK.companyName} /><FundraiserDetailDefinition label="Registration Number" value={BUSINESS_FINANCIAL_MOCK.registrationNumber} /><FundraiserDetailDefinition label="Business Sector" value={BUSINESS_FINANCIAL_MOCK.businessSector} /><FundraiserDetailDefinition label="Business Size" value={BUSINESS_FINANCIAL_MOCK.businessSize} /><FundraiserDetailDefinition label="Intended Funding Target" value={BUSINESS_FINANCIAL_MOCK.fundingTarget} /><FundraiserDetailDefinition label="Proposed Investment Type" value={BUSINESS_FINANCIAL_MOCK.investmentType} /><FundraiserDetailDefinition label="Investment Round" value={BUSINESS_FINANCIAL_MOCK.investmentRound} /><FundraiserDetailDefinition label="Submission Date" value={BUSINESS_FINANCIAL_MOCK.submissionDate} /><FundraiserDetailDefinition label="Business Description" value={BUSINESS_FINANCIAL_MOCK.businessDescription} className="col-span-2" /></dl></Section>
          <Section title="Company’s Details"><dl className="space-y-4"><FundraiserDetailDefinition label="Legal Name" value={BUSINESS_FINANCIAL_MOCK.company.legalName} /><FundraiserDetailDefinition label="Brand Name" value={BUSINESS_FINANCIAL_MOCK.company.brandName} /><FundraiserDetailDefinition label="Industry" value={BUSINESS_FINANCIAL_MOCK.company.industry} /><FundraiserDetailDefinition label="Date of Registration" value={BUSINESS_FINANCIAL_MOCK.company.dateOfRegistration} /><FundraiserDetailDefinition label="Registered Business Address" value={BUSINESS_FINANCIAL_MOCK.company.registeredAddress} /><FundraiserDetailDefinition label="Company Email" value={BUSINESS_FINANCIAL_MOCK.company.email} /><FundraiserDetailDefinition label="Company Phone" value={BUSINESS_FINANCIAL_MOCK.company.phone} /><FundraiserDetailDefinition label="Website" value={BUSINESS_FINANCIAL_MOCK.company.website} /><FundraiserDetailDefinition label="Social Media" value={<span className="space-y-1"><span className="block">in {BUSINESS_FINANCIAL_MOCK.company.linkedin}</span><span className="block">𝕏 {BUSINESS_FINANCIAL_MOCK.company.xHandle}</span><span className="block">◎ {BUSINESS_FINANCIAL_MOCK.company.instagram}</span></span>} /></dl></Section>
          <Section title="Account Representative KYC" action={<FundraiserStatusBadge status="Approved" />}><dl className="grid grid-cols-2 gap-5"><FundraiserDetailDefinition label="Representative Name" value={BUSINESS_FINANCIAL_MOCK.representative.name} /><FundraiserDetailDefinition label="Role" value={BUSINESS_FINANCIAL_MOCK.representative.role} /><FundraiserDetailDefinition label="Email Address" value={BUSINESS_FINANCIAL_MOCK.representative.email} /><FundraiserDetailDefinition label="Phone Number" value={BUSINESS_FINANCIAL_MOCK.representative.phone} /><FundraiserDetailDefinition label="Identification Type" value={BUSINESS_FINANCIAL_MOCK.representative.identificationType} /><FundraiserDetailDefinition label="Identification Number" value={BUSINESS_FINANCIAL_MOCK.representative.identificationNumber} /></dl><div className="mt-5 space-y-3 border-t border-[#E7E7E7] pt-4"><div className="flex items-center justify-between text-sm"><span>Identification Document</span><button type="button" className="rounded border border-[#E7E7E7] px-3 py-1 text-xs">View</button></div><div className="flex items-center justify-between text-sm"><span>Proof of Address</span><button type="button" className="rounded border border-[#E7E7E7] px-3 py-1 text-xs">View</button></div></div></Section>
        </div>
        <div className="space-y-5">
          <Section><div className="flex items-center justify-between border-b border-[#E7E7E7] px-4 pt-4"><div className="flex items-center gap-6"><button type="button" onClick={() => setTab("financial")} className={`border-b-2 px-1 pb-3 text-sm font-medium ${tab === "financial" ? "border-[#A4B923] text-[#063C34]" : "border-transparent text-[#858585]"}`}>Financial Documents</button><button type="button" onClick={() => setTab("supporting")} className={`border-b-2 px-1 pb-3 text-sm font-medium ${tab === "supporting" ? "border-[#A4B923] text-[#063C34]" : "border-transparent text-[#858585]"}`}>Supporting Documents</button><button type="button" onClick={() => setTab("requests")} className={`border-b-2 px-1 pb-3 text-sm font-medium ${tab === "requests" ? "border-[#A4B923] text-[#063C34]" : "border-transparent text-[#858585]"}`}>Requests</button></div><span className="pb-3 text-xs text-[#858585]">{documents.filter((document) => document.status === "Approved").length} of {documents.length} reviewed</span></div>{tab !== "requests" ? <><div className="flex items-center gap-3 border-b border-[#E7E7E7] px-4 py-3 text-xs text-[#858585]"><span className="flex-1">Document</span><span>Status</span><span className="hidden w-28 md:block">Requested by</span><span className="w-8">Action</span></div>{visibleDocuments.map((document) => <DocumentRow key={document.id} document={document} menuOpen={openMenuId === document.id} onMenu={() => setOpenMenuId(openMenuId === document.id ? null : document.id)} onAction={(action) => openAction(document, action)} />)}<div className="p-4"><button type="button" onClick={() => setDecisionType("information")} className="w-full rounded-lg border border-[#E7E7E7] px-4 py-3 text-sm font-medium">Request More Documents</button></div></> : <div className="p-6 text-sm text-[#858585]">No outstanding information requests.</div>}</Section>
          <Section title="Investment Memo" action={<span className="rounded border border-[#D9C9F8] px-2 py-1 text-xs text-[#8A5CD1]">Internal</span>}><div className="flex items-center border-b border-[#E7E7E7] pb-3 text-xs text-[#858585]"><span className="flex-1">Document</span><span className="w-24">Status</span><span className="w-28">Reviewer</span><span className="w-20">Action</span></div><div className="flex items-center pt-4 text-sm"><span className="flex-1">Techhub Solutions — business &amp; financial review memo</span><span className="w-24"><FundraiserStatusBadge status="Not Started" /></span><span className="w-28 text-xs text-[#858585]">—</span><button type="button" onClick={() => setMemoOpen(true)} className="w-20 rounded border border-[#E7E7E7] px-3 py-2 text-sm">Start</button></div></Section>
          <Section title="Review Notes"><Textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Add notes for this screening..." className="min-h-[110px] resize-none bg-[#FBFBFB]" /><div className="mt-3 flex justify-end"><button type="button" onClick={() => setFeedback("Review note saved.")} className="flex items-center gap-2 rounded border border-[#E7E7E7] px-4 py-2 text-sm"><Save className="h-4 w-4" />Save Note</button></div></Section>
          <Section title="Audit Trail"><div className="max-h-[360px] space-y-5 overflow-y-auto pr-2">{BUSINESS_FINANCIAL_MOCK.auditTrail.map((event) => <div key={event.id} className="relative border-l border-[#DDE7E4] pl-5"><span className="absolute -left-[7px] top-1 h-3 w-3 rounded-full border-2 border-white bg-[#DDE7E4]" /><div className="flex justify-between gap-4"><p className="text-sm font-medium">{event.title}</p><time className="shrink-0 text-xs text-[#858585]">{event.timestamp}</time></div><p className="mt-1 text-xs text-[#858585]">By {event.actor}</p></div>)}</div></Section>
        </div>
      </div>
    </div>
    <DocumentPreviewDialog document={selectedDocument} mode={previewMode} workflow="legal" initialDecision={initialDecision} initialStep={initialStep} companyName={BUSINESS_FINANCIAL_MOCK.companyName} registrationNumber={BUSINESS_FINANCIAL_MOCK.registrationNumber} reviewerName="Sarah Jenkins" onClose={() => { setSelectedDocument(null); setInitialDecision(undefined) }} onReviewed={async (document) => updateStatus(document.id, "Approved", `${document.name} approved.`)} onRejected={async (document) => updateStatus(document.id, "Rejected", `${document.name} rejected.`)} onRequestReplacement={() => { setSelectedDocument(null); setDecisionType("replacement") }} />
    <DecisionDialog type={decisionType} companyName={BUSINESS_FINANCIAL_MOCK.companyName} registrationNumber={BUSINESS_FINANCIAL_MOCK.registrationNumber} documents={allDocuments.map(toDocument)} onClose={() => setDecisionType(null)} onConfirm={async (note) => { const target = selectedDocument; if (decisionType === "replacement" && target) updateStatus(target.id, "Changes Requested", `Changes requested for ${target.name}.`); else setFeedback("Additional information request sent."); setDecisionType(null); void note }} />
    <InvestmentMemoDialog open={memoOpen} defaultTitle="Techhub Solutions — business & financial review memo" reviewers={["Sarah Jenkins", "Daniel Okafor"]} onClose={() => setMemoOpen(false)} onSaveDraft={() => { setMemoOpen(false); setFeedback("Investment memo saved as draft.") }} onSubmit={(reviewer) => { setMemoOpen(false); setFeedback(`Investment memo submitted to ${reviewer}.`) }} />
  </main>
}
