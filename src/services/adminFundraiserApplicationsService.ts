import { request, unwrap } from "@/services/api-client"
import type { FundraiserApplication, FundraiserDocument } from "@/components/fundraiser-management/types"

export type IntakeStatus = "All" | "Pending Screening" | "Information Requested" | "Pre-approved" | "Rejected"
export type ReviewStatus = "Pending Review" | "Reviewed" | "Replacement Requested"

export interface AdminApplicationListItem {
  id: number
  applicationReference: string
  companyName: string
  registrationNumber: string
  businessSector?: string
  fundingTarget?: number
  instrumentType?: string
  submittedAtUtc: string
  status: string
  representativeName?: string
}

export interface AdminApplicationListResponse {
  items: AdminApplicationListItem[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export interface AdminApplicationDocument {
  key: string
  name: string
  contentType?: string
  reviewStatus: ReviewStatus
  reviewedAtUtc?: string
  available: boolean
  previewUrl?: string
}

export interface AdminApplicationDetail {
  id: number
  applicationReference: string
  status: string
  submittedAtUtc: string
  statusChangedAtUtc: string
  canCreateFundraise: boolean
  companyName: string
  brandName?: string
  registrationNumber?: string
  dateOfRegistration?: string
  businessSector?: string
  businessSize?: string
  fundingTarget?: number
  instrumentType?: string
  investmentRound?: string
  businessDescription?: string
  companyEmail?: string
  companyPhone?: string
  website?: string
  linkedInUrl?: string
  xUrl?: string
  instagramUrl?: string
  registeredAddress?: string
  businessAddress?: string
  representativeName?: string
  representativeJobTitle?: string
  representativeEmail?: string
  representativePhone?: string
  representativeNationality?: string
  documents: AdminApplicationDocument[]
  representativeKycDocuments: AdminApplicationDocument[]
  reviewNotes: { id: number; authorUserId: number; content: string; createdAtUtc: string }[]
  informationRequests: { id: number; documentKey: string; request: string; instructions: string; internalNotes?: string; requestedAtUtc: string; isResponded: boolean }[]
  statusHistory: { id: number; fromStatus?: string; toStatus: string; changedAtUtc: string; changedByUserId?: number; internalNotes?: string }[]
  auditTrail: { id: number; action: string; actorUserId: number; details?: string; occurredAtUtc: string }[]
}

const endpoint = "/api/admin/fundraiser-applications"

function statusParam(status: IntakeStatus) {
  return ({
    "Pending Screening": "PendingScreening",
    "Information Requested": "InformationRequested",
    "Pre-approved": "PreApproved",
    Rejected: "Rejected",
  } as Record<Exclude<IntakeStatus, "All">, string>)[status as Exclude<IntakeStatus, "All">]
}

export const adminFundraiserApplicationsService = {
  async list(params: { status: IntakeStatus; search: string; page: number; pageSize: number }) {
    const response = await request.get(`${endpoint}`, { params: { status: statusParam(params.status), search: params.search || undefined, page: params.page, pageSize: params.pageSize } })
    return unwrap<AdminApplicationListResponse>(response.data)
  },
  async get(id: string) {
    const response = await request.get(`${endpoint}/${id}`)
    return unwrap<AdminApplicationDetail>(response.data)
  },
  async reviewDocument(id: string, documentKey: string, internalNotes: string) {
    const response = await request.post(`${endpoint}/${id}/documents/${documentKey}/review`, { internalNotes })
    return unwrap<AdminApplicationDetail>(response.data)
  },
  async requestReplacement(id: string, documentKey: string, internalNotes: string) {
    const response = await request.post(`${endpoint}/${id}/documents/${documentKey}/replacement`, { internalNotes })
    return unwrap<AdminApplicationDetail>(response.data)
  },
  async addNote(id: string, content: string) {
    const response = await request.post(`${endpoint}/${id}/notes`, { content })
    return unwrap<AdminApplicationDetail>(response.data)
  },
  async requestInformation(id: string, payload: { documentKey: string; request: string; instructions: string; internalNotes: string }) {
    const response = await request.post(`${endpoint}/${id}/information-requests`, payload)
    return unwrap<AdminApplicationDetail>(response.data)
  },
  async decide(id: string, decision: "PreApproved" | "Rejected", internalNotes: string) {
    const response = await request.post(`${endpoint}/${id}/decision`, { decision, internalNotes })
    return unwrap<AdminApplicationDetail>(response.data)
  },
  async accessDocument(id: string, documentKey: string) {
    const response = await request.get(`${endpoint}/${id}/documents/${documentKey}/access`)
    return unwrap<{ key: string; name: string; contentType?: string; url?: string }>(response.data)
  },
}

export function formatStatus(status: string): IntakeStatus {
  return ({ PendingScreening: "Pending Screening", InformationRequested: "Information Requested", PreApproved: "Pre-approved", Rejected: "Rejected" } as Record<string, IntakeStatus>)[status] ?? "Pending Screening"
}

function formatReviewStatus(status: string): ReviewStatus {
  return ({ PendingReview: "Pending Review", Reviewed: "Reviewed", ReplacementRequested: "Replacement Requested" } as Record<string, ReviewStatus>)[status] ?? "Pending Review"
}

export function formatMoney(value?: number) {
  return value == null ? "—" : new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value)
}

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
}

function mapDocument(document: AdminApplicationDocument, submittedAtUtc: string): FundraiserDocument {
  const kind = document.key === "identityDocument" ? "identity" : document.contentType?.startsWith("video") ? "video" : document.contentType?.startsWith("image") ? "image" : "pdf"
  return { id: document.key, name: document.name, fileName: document.name, previewUrl: document.previewUrl, fileType: document.contentType?.split("/").pop()?.toUpperCase() ?? "FILE", size: "Available", uploadedAt: formatDate(submittedAtUtc), kind, reviewStatus: formatReviewStatus(document.reviewStatus), available: document.available, required: document.key !== "productDemo" }
}

export function toFundraiserApplication(detail: AdminApplicationDetail): FundraiserApplication {
  const documents = detail.documents.map((document) => mapDocument(document, detail.submittedAtUtc))
  const representativeDocuments = detail.representativeKycDocuments.map((document) => mapDocument(document, detail.submittedAtUtc))
  const initials = detail.companyName.split(/\s+/).map((word) => word[0]).join("").slice(0, 2).toUpperCase()
  return {
    id: String(detail.id), companyName: detail.companyName, initials, registrationNumber: detail.registrationNumber ?? detail.applicationReference,
    businessSector: detail.businessSector ?? "", businessSize: detail.businessSize ?? "", fundingTarget: formatMoney(detail.fundingTarget), instrumentType: detail.instrumentType ?? "", investmentRound: detail.investmentRound ?? "", submissionDate: formatDate(detail.submittedAtUtc), status: formatStatus(detail.status) as FundraiserApplication["status"], reviewStage: "Stage 1", assignee: "Unassigned", businessDescription: detail.businessDescription ?? "",
    company: { logoInitials: initials, legalName: detail.companyName, brandName: detail.brandName ?? "", registrationNumber: detail.registrationNumber ?? "", registrationType: "", instrumentType: detail.instrumentType ?? "", industry: detail.businessSector ?? "", dateOfRegistration: detail.dateOfRegistration ? new Date(detail.dateOfRegistration).getUTCFullYear().toString() : "", registeredBusinessAddress: detail.registeredAddress ?? "", businessAddress: detail.businessAddress ?? "", companyEmail: detail.companyEmail ?? "", companyPhone: detail.companyPhone ?? "", website: detail.website ?? "", linkedin: detail.linkedInUrl ?? "", xHandle: detail.xUrl ?? "", instagram: detail.instagramUrl ?? "" },
    representative: { name: detail.representativeName ?? "", role: detail.representativeJobTitle ?? "", email: detail.representativeEmail ?? "", phone: detail.representativePhone ?? "", identificationType: "", identificationNumber: "", identityDocument: representativeDocuments.find((document) => document.id === "identityDocument") ?? mapDocument({ key: "identityDocument", name: "Identification Document", available: false, reviewStatus: "Pending Review" }, detail.submittedAtUtc), proofOfAddress: representativeDocuments.find((document) => document.id === "proofOfAddress") ?? mapDocument({ key: "proofOfAddress", name: "Proof of Address", available: false, reviewStatus: "Pending Review" }, detail.submittedAtUtc), kycStatus: "KYC Pending Verification" },
    documents, notes: detail.reviewNotes.map((note) => ({ id: String(note.id), author: "Reviewer", role: "Reviewer", createdAt: new Date(note.createdAtUtc).toLocaleString(), content: note.content })), auditTrail: detail.auditTrail.map((event) => ({ id: String(event.id), title: event.action, actor: `Admin #${event.actorUserId}`, timestamp: new Date(event.occurredAtUtc).toLocaleString(), detail: event.details })), informationRequests: detail.informationRequests.map((request) => `${request.documentKey}: ${request.request}\n${request.instructions}`),
  }
}
