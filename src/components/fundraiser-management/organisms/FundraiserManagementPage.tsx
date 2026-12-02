"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { ChevronDown, MoreVertical, Search, SlidersHorizontal } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { fundraiserListApplications, intakeApplications } from "@/data/fundraiserManagementMock"
import type { ApplicationStatus, FundraiserApplication, IntakeApplication, ScreeningStatus } from "@/components/fundraiser-management/types"

/* The status strip intentionally uses button semantics so keyboard users can switch filters. */
/* eslint-disable jsx-a11y/role-supports-aria-props */

type TopTab = "Intake Review" | "Fundraisers"
type ListStatus = "All" | ApplicationStatus | ScreeningStatus
const PAGE_SIZE = 7

const intakeStatusTabs: Array<{ label: string; value: "All" | ScreeningStatus }> = [
  { label: "All", value: "All" },
  { label: "Pending Screening", value: "Pending Screening" },
  { label: "Information Requested", value: "Information Requested" },
  { label: "Pre-Approved", value: "Pre-approved" },
  { label: "Rejected", value: "Rejected" },
]

const fundraiserStatusTabs: Array<{ label: string; value: "All" | ApplicationStatus }> = [
  { label: "All Applications", value: "All" },
  { label: "Pending Review", value: "Pending Review" },
  { label: "In-Review", value: "In Review" },
  { label: "Information Requested", value: "Information Requested" },
  { label: "Approved", value: "Approved" },
  { label: "Rejected", value: "Rejected" },
]

function statusClass(status: ApplicationStatus | ScreeningStatus) {
  if (status === "Approved" || status === "Pre-approved") return "border-[#BCE8B7] bg-[#F6FFF4] text-[#36A72E]"
  if (status === "Rejected") return "border-[#F1C6C6] bg-[#FFF9F9] text-[#D11313]"
  if (status === "Information Requested") return "border-[#DDCFF4] bg-[#FBF9FF] text-[#A790CE]"
  if (status === "In Review") return "border-[#C8DDF4] bg-[#F7FBFF] text-[#4282D5]"
  return "border-[#F3DFB3] bg-[#FFFDF5] text-[#E9AA31]"
}

function StatusBadge({ status }: { status: ApplicationStatus | ScreeningStatus }) {
  return <Badge variant="outline" className={`rounded-md px-2 py-1 text-[11px] font-normal ${statusClass(status)}`}>{status}</Badge>
}

function CompanyCell({ application }: { application: Pick<FundraiserApplication | IntakeApplication, "initials" | "companyName" | "registrationNumber"> }) {
  return <div className="flex min-w-[190px] items-center gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EEEEEE] text-sm font-medium text-[#252525]">{application.initials}</span><div><p className="font-medium text-[#1B1B1B]">{application.companyName}</p><p className="mt-1 text-xs text-[#858585]">{application.registrationNumber}</p></div></div>
}

function matchesSearch(application: FundraiserApplication | IntakeApplication, normalizedSearch: string) {
  return !normalizedSearch || [application.companyName, application.registrationNumber, application.businessSector].some((value) => value.toLowerCase().includes(normalizedSearch))
}

function getFundraiserStatusRows(status: ListStatus) {
  if (status === "All") return fundraiserListApplications

  return fundraiserListApplications.filter((application) => application.status === status)
}

export function FundraiserManagementPage() {
  const router = useRouter()
  const [activeTopTab, setActiveTopTab] = useState<TopTab>("Intake Review")
  const [activeStatus, setActiveStatus] = useState<ListStatus>("All")
  const [search, setSearch] = useState("")
  const [filterOpen, setFilterOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [page, setPage] = useState(1)

  const isIntakeReview = activeTopTab === "Intake Review"
  const normalizedSearch = search.trim().toLowerCase()

  const intakeRows = useMemo(() => intakeApplications.filter((application) => {
    const matchesStatus = activeStatus === "All" || application.status === activeStatus
    return matchesStatus && matchesSearch(application, normalizedSearch)
  }), [activeStatus, normalizedSearch])

  const fundraiserRows = useMemo(() => getFundraiserStatusRows(activeStatus).filter((application) => matchesSearch(application, normalizedSearch)), [activeStatus, normalizedSearch])
  const visibleIntakeRows = intakeRows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const visibleFundraiserRows = fundraiserRows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const totalRows = isIntakeReview ? intakeRows.length : fundraiserRows.length
  const totalPages = Math.max(1, Math.ceil(totalRows / PAGE_SIZE))
  const firstVisibleRow = totalRows === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const lastVisibleRow = Math.min(page * PAGE_SIZE, totalRows)

  const setTopTab = (tab: TopTab) => {
    setActiveTopTab(tab)
    setActiveStatus("All")
    setPage(1)
  }

  const setStatus = (status: ListStatus) => {
    setActiveStatus(status)
    setPage(1)
    setFilterOpen(false)
  }

  return <main className="mx-auto w-full max-w-[1440px] space-y-5 text-[#11110F]">
    <div>
      <h1 className="text-3xl font-semibold tracking-tight text-[#1B1B1B]">Fundraiser Management</h1>
      <p className="mt-2 max-w-4xl text-sm leading-6 text-[#5D5D5D]">Screen company onboarding applications. Pre-approval only lets a company prepare a fundraising application. It does not approve a fundraise or publish a campaign.</p>
    </div>
    {feedback && <div role="status" className="flex items-center justify-between rounded-lg border border-[#CDE8C5] bg-[#F3FFF0] px-4 py-3 text-sm text-[#388B2E]"><span>{feedback}</span><button type="button" aria-label="Dismiss message" onClick={() => setFeedback(null)}>Dismiss</button></div>}
    <section className="overflow-hidden rounded-xl border border-[#DCE5F0] bg-white shadow-sm" aria-label="Fundraiser applications">
      <div className="flex flex-col gap-4 border-b border-[#EBEEF2] px-4 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex w-fit rounded-lg border border-[#E5E5E5] p-1">
          {(["Intake Review", "Fundraisers"] as const).map((tab) => <button key={tab} type="button" aria-pressed={activeTopTab === tab} onClick={() => setTopTab(tab)} className={`rounded-md px-4 py-2 text-sm transition ${activeTopTab === tab ? "bg-[#A7B832] text-white" : "text-[#858585] hover:bg-[#F5F7F1]"}`}>{tab}</button>)}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-0 sm:w-[370px]"><Input aria-label="Search applications" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} placeholder="Search" className="h-10 bg-white pr-10 text-sm" /><Search className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#252525]" /></div>
          <div className="relative">
            <button type="button" aria-expanded={filterOpen} onClick={() => setFilterOpen((value) => !value)} className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#D0D0D0] px-4 text-sm hover:bg-[#FAFAFA]"><SlidersHorizontal className="h-4 w-4" />Filter<ChevronDown className={`h-4 w-4 transition ${filterOpen ? "rotate-180" : ""}`} /></button>
            {filterOpen && <div className="absolute right-0 top-12 z-20 w-52 rounded-lg border border-[#E3E3E3] bg-white p-2 shadow-lg"><p className="px-2 py-1 text-xs text-[#858585]">Quick filters</p>{(isIntakeReview ? intakeStatusTabs : fundraiserStatusTabs).map((option) => <button type="button" key={option.value} onClick={() => setStatus(option.value)} className="block w-full rounded px-2 py-2 text-left text-sm hover:bg-[#F5F7F1]">{option.label}</button>)}</div>}
          </div>
          <div className="relative">
            <button type="button" aria-label="More fundraiser management actions" aria-expanded={moreOpen} onClick={() => setMoreOpen((value) => !value)} className="rounded p-2 text-[#303030] hover:bg-[#F4F4F4]"><MoreVertical className="h-5 w-5" /></button>
            {moreOpen && <div className="absolute right-0 top-12 z-20 w-52 rounded-lg border border-[#E3E3E3] bg-white p-2 shadow-lg" role="menu"><button type="button" role="menuitem" className="block w-full rounded px-2 py-2 text-left text-sm hover:bg-[#F5F7F1]" onClick={() => { setFeedback("Export prepared in this mock."); setMoreOpen(false) }}>Export applications</button><button type="button" role="menuitem" className="block w-full rounded px-2 py-2 text-left text-sm hover:bg-[#F5F7F1]" onClick={() => { setActiveStatus("All"); setSearch(""); setPage(1); setFeedback("Filters reset."); setMoreOpen(false) }}>Reset filters</button></div>}
          </div>
        </div>
      </div>
      <div className="overflow-x-auto">
        <div className="min-w-[1060px]">
          <div className="flex gap-8 border-b border-[#EBEEF2] px-4 pt-1">{(isIntakeReview ? intakeStatusTabs : fundraiserStatusTabs).map((tab) => <button key={tab.value} type="button" aria-selected={activeStatus === tab.value} onClick={() => setStatus(tab.value)} className={`relative whitespace-nowrap px-2 py-4 text-sm ${activeStatus === tab.value ? "font-medium text-[#064338]" : "text-[#858585] hover:text-[#064338]"}`}>{tab.label}{activeStatus === tab.value && <span className="absolute inset-x-0 bottom-0 h-0.5 bg-[#A7B832]" />}</button>)}</div>
          {isIntakeReview ? <table className="w-full border-collapse text-sm"><thead><tr className="border-b border-[#E9E9E9] text-left text-xs text-[#272727]"><th className="px-4 py-4 font-medium">Company Name</th><th className="px-4 py-4 font-medium">Business Sector</th><th className="px-4 py-4 font-medium">Funding Target</th><th className="px-4 py-4 font-medium">Investment Type</th><th className="px-4 py-4 text-center font-medium">Submission Date</th><th className="px-4 py-4 text-center font-medium">Screening Status</th><th className="px-4 py-4 text-right font-medium">Action</th></tr></thead><tbody>{visibleIntakeRows.map((application) => <tr key={application.id} className="border-b border-[#EAEAEA] last:border-b-0"><td className="px-4 py-4"><CompanyCell application={application} /></td><td className="px-4 py-4">{application.businessSector}</td><td className="px-4 py-4">{application.fundingTarget}</td><td className="px-4 py-4">{application.instrumentType}</td><td className="px-4 py-4 text-center">{application.submissionDate}</td><td className="px-4 py-4 text-center"><StatusBadge status={application.status} /></td><td className="px-4 py-4 text-right"><button type="button" onClick={() => router.push(`/fundraiser-management/applications/${application.id}`)} className="rounded-lg border border-[#E5E5E5] px-4 py-2 text-sm hover:border-[#35645C] hover:text-[#35645C] hover:bg-[#F4F7F6]">View Application</button></td></tr>)}{intakeRows.length === 0 && <tr><td colSpan={7} className="px-4 py-12 text-center text-sm text-[#858585]">No applications match this filter.</td></tr>}</tbody></table> : <table className="w-full border-collapse text-sm"><thead><tr className="border-b border-[#E9E9E9] text-left text-xs text-[#272727]"><th className="px-4 py-4 font-medium">Company Name</th><th className="px-4 py-4 font-medium">Investment Type</th><th className="px-4 py-4 font-medium">Funding Target</th><th className="px-4 py-4 text-center font-medium">Submission Date</th><th className="px-4 py-4 font-medium">Review Stage</th><th className="px-4 py-4 text-center font-medium">Application Status</th><th className="px-4 py-4 text-right font-medium">Action</th></tr></thead><tbody>{visibleFundraiserRows.map((application) => <tr key={application.id} className="border-b border-[#EAEAEA] last:border-b-0"><td className="px-4 py-4"><CompanyCell application={application} /></td><td className="px-4 py-4">{application.instrumentType}</td><td className="px-4 py-4">{application.fundingTarget}</td><td className="px-4 py-4 text-center">{application.submissionDate}</td><td className="px-4 py-4"><p>{application.reviewStage}</p><p className="mt-1 text-xs text-[#858585]">{application.assignee}</p></td><td className="px-4 py-4 text-center"><StatusBadge status={application.status} /></td><td className="px-4 py-4 text-right"><button type="button" onClick={() => router.push(`/fundraiser-management/applications/${application.id}`)} className="rounded-lg border border-[#E5E5E5] px-4 py-2 text-sm hover:border-[#35645C] hover:text-[#35645C] hover:bg-[#F4F7F6]">Review</button></td></tr>)}{fundraiserRows.length === 0 && <tr><td colSpan={7} className="px-4 py-12 text-center text-sm text-[#858585]">No applications match this filter.</td></tr>}</tbody></table>}
        </div>
      </div>
      <div className="flex flex-col gap-3 border-t border-[#EBEEF2] px-4 py-4 text-sm text-[#858585] sm:flex-row sm:items-center sm:justify-between"><span>{totalRows === 0 ? "Showing 0 of 0 records" : `Showing ${firstVisibleRow}-${lastVisibleRow} of ${totalRows} records`}</span><div className="flex items-center gap-2"><button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="rounded-lg border border-[#E6E6E6] px-4 py-2 text-[#064338] disabled:opacity-40">Previous</button>{Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => <button key={pageNumber} type="button" aria-current={page === pageNumber ? "page" : undefined} onClick={() => setPage(pageNumber)} className={`rounded-lg border px-4 py-2 ${page === pageNumber ? "border-[#064338] bg-[#064338] text-white" : "border-[#E6E6E6] text-[#064338]"}`}>{pageNumber}</button>)}<button type="button" aria-label="Next page" disabled={page >= totalPages} onClick={() => setPage((value) => Math.min(totalPages, value + 1))} className="rounded-lg border border-[#E6E6E6] px-4 py-2 text-[#064338] disabled:opacity-40">Next</button></div></div>
    </section>
  </main>
}
