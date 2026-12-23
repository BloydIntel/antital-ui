export type ApplicationStatus =
  | "Pending Review"
  | "In Review"
  | "Information Requested"
  | "Approved"
  | "Rejected"
  | "Pre-approved"
  | "Under Reassessment"

export type ScreeningStatus = "Pending Screening" | "Information Requested" | "Pre-approved" | "Rejected"

export type DocumentKind = "identity" | "image" | "pdf" | "video"
export type DocumentReviewStatus = "Pending Review" | "Reviewed" | "Replacement Requested" | "Rejected"

export interface FundraiserDocumentRevision {
  id: number
  version: number
  name: string
  fileName?: string
  contentType?: string
  size?: string
  uploadedAt?: string
  available: boolean
  previewUrl?: string
}

export interface FundraiserDocument {
  id: string
  name: string
  fileName?: string
  previewUrl?: string
  fileType: string
  size?: string
  uploadedAt?: string
  reviewedAt?: string
  reviewerName?: string
  reviewerRole?: string
  internalNotes?: string
  kind: DocumentKind
  reviewStatus: DocumentReviewStatus
  available?: boolean
  required?: boolean
  revisions?: FundraiserDocumentRevision[]
}

export interface CompanyDetails {
  logoUrl?: string
  legalName: string
  brandName: string
  registrationNumber: string
  registrationType: string
  instrumentType: string
  industry: string
  dateOfRegistration: string
  registeredBusinessAddress: string
  businessAddress: string
  companyEmail: string
  companyPhone: string
  website: string
  linkedin: string
  xHandle: string
  instagram: string
}

export interface RepresentativeDetails {
  name: string
  role: string
  email: string
  phone: string
  identificationType: string
  identificationNumber: string
  identityDocument: FundraiserDocument
  proofOfAddress: FundraiserDocument
  kycStatus?: string
}

export interface ReviewNote {
  id: string
  author: string
  role: string
  createdAt: string
  content: string
}

export interface AuditEvent {
  id: string
  title: string
  actor: string
  timestamp: string
  detail?: string
}

export interface StatusHistoryEntry {
  id: string
  fromStatus?: string
  toStatus: string
  changedAt: string
  changedByName: string
  changedByRole: string
  applicantMessage?: string
  internalNotes?: string
}

export interface FundraiserApplication {
  id: string
  companyName: string
  registrationNumber: string
  businessSector: string
  businessSize: string
  fundingTarget: string
  instrumentType: string
  investmentRound: string
  submissionDate: string
  statusChangedAt?: string
  canCreateFundraise?: boolean
  status: ApplicationStatus
  businessDescription: string
  company: CompanyDetails
  representative: RepresentativeDetails
  documents: FundraiserDocument[]
  notes: ReviewNote[]
  auditTrail: AuditEvent[]
  statusHistory: StatusHistoryEntry[]
  informationRequests: string[]
  hasSubmittedFundraise?: boolean
}

export interface IntakeApplication {
  id: string
  companyName: string
  initials: string
  registrationNumber: string
  businessSector: string
  fundingTarget: string
  instrumentType: string
  submissionDate: string
  status: ScreeningStatus
}