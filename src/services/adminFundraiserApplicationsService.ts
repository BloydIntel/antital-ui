import { request, unwrap } from "@/services/api-client";
import type {
  FundraiserApplication,
  FundraiserDocument,
  FundraiserDocumentRevision,
  StatusHistoryEntry,
} from "@/components/fundraiser-management/types";

export type IntakeStatus =
  | "All"
  | "Pending Screening"
  | "Information Requested"
  | "Pre-approved"
  | "Rejected";
export type FundraiserStatus =
  | "All Applications"
  | "Pending Review"
  | "In-Review"
  | "Information Requested"
  | "Approved"
  | "Rejected";
export type FundraiserAssignment = "all" | "assigned" | "unassigned";
export type ReviewStatus =
  | "Pending Review"
  | "Reviewed"
  | "Replacement Requested"
  | "Rejected";
export type DueDiligenceStageKey =
  | "LegalCompliance"
  | "BusinessFinancial"
  | "Management"
  | "InvestmentCommittee"
  | "RegulatoryClearance";
export type DueDiligenceStageStatus =
  | "NotStarted"
  | "InReview"
  | "Completed"
  | "Rejected"
  | "Locked";

const DUE_DILIGENCE_STAGE_PATHS: Record<DueDiligenceStageKey, string> = {
  LegalCompliance: "legal",
  BusinessFinancial: "business-financial",
  Management: "management",
  InvestmentCommittee: "investment-committee",
  RegulatoryClearance: "regulatory-clearance",
};

export function dueDiligenceStageRoute(
  applicationId: string,
  stageKey: DueDiligenceStageKey,
): string {
  return `/fundraiser-management/due-diligence/${applicationId}/${DUE_DILIGENCE_STAGE_PATHS[stageKey]}`;
}

const mockDueDiligenceTransitionKey = (applicationId: string) =>
  `mock-due-diligence-transition:${applicationId}`;

export function markMockLegalStageApproved(applicationId: string) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(
      mockDueDiligenceTransitionKey(applicationId),
      "BusinessFinancial",
    );
  }
}

export function markMockBusinessStageApproved(applicationId: string) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(
      mockDueDiligenceTransitionKey(applicationId),
      "Management",
    );
  }
}

export function hasMockBusinessStageAccess(applicationId: string) {
  return (
    typeof window !== "undefined" &&
    ["BusinessFinancial", "BusinessFinancialInReview"].includes(
      window.localStorage.getItem(
        mockDueDiligenceTransitionKey(applicationId),
      ) ?? "",
    )
  );
}

export function markMockBusinessStageInReview(applicationId: string) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(
      mockDueDiligenceTransitionKey(applicationId),
      "BusinessFinancialInReview",
    );
  }
}

export function hasMockBusinessStageInReview(applicationId: string) {
  return (
    typeof window !== "undefined" &&
    window.localStorage.getItem(
      mockDueDiligenceTransitionKey(applicationId),
    ) === "BusinessFinancialInReview"
  );
}

export function hasMockManagementStageAccess(applicationId: string) {
  return (
    typeof window !== "undefined" &&
    [
      "Management",
      "ManagementInReview",
      "InvestmentCommittee",
      "RegulatoryClearance",
      "InvestmentCommitteeRejected",
    ].includes(
      window.localStorage.getItem(
        mockDueDiligenceTransitionKey(applicationId),
      ) ?? "",
    )
  );
}

export function markMockManagementStageInReview(applicationId: string) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(
      mockDueDiligenceTransitionKey(applicationId),
      "ManagementInReview",
    );
  }
}

export function hasMockManagementStageInReview(applicationId: string) {
  return (
    typeof window !== "undefined" &&
    window.localStorage.getItem(
      mockDueDiligenceTransitionKey(applicationId),
    ) === "ManagementInReview"
  );
}

export function markMockManagementStageApproved(applicationId: string) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(
      mockDueDiligenceTransitionKey(applicationId),
      "InvestmentCommittee",
    );
  }
}

export function hasMockManagementStageApproved(applicationId: string) {
  return (
    typeof window !== "undefined" &&
    window.localStorage.getItem(
      mockDueDiligenceTransitionKey(applicationId),
    ) === "InvestmentCommittee"
  );
}

export function markMockCommitteeStageApproved(applicationId: string) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(
      mockDueDiligenceTransitionKey(applicationId),
      "RegulatoryClearance",
    );
  }
}

export function hasMockCommitteeStageApproved(applicationId: string) {
  return (
    typeof window !== "undefined" &&
    window.localStorage.getItem(
      mockDueDiligenceTransitionKey(applicationId),
    ) === "RegulatoryClearance"
  );
}

export function markMockCommitteeStageRejected(applicationId: string) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(
      mockDueDiligenceTransitionKey(applicationId),
      "InvestmentCommitteeRejected",
    );
  }
}

export function hasMockCommitteeStageRejected(applicationId: string) {
  return (
    typeof window !== "undefined" &&
    window.localStorage.getItem(
      mockDueDiligenceTransitionKey(applicationId),
    ) === "InvestmentCommitteeRejected"
  );
}

export interface AdminApplicationListItem {
  id: number;
  applicationReference: string;
  companyName: string;
  registrationNumber: string;
  businessSector?: string;
  fundingTarget?: number;
  instrumentType?: string;
  submittedAtUtc: string;
  status: string;
  representativeName?: string;
}

export interface AdminApplicationListResponse {
  items: AdminApplicationListItem[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface AdminFundraiserListItem {
  id: number;
  applicationReference: string;
  companyName: string;
  registrationNumber: string;
  instrumentType?: string;
  fundingTarget?: number;
  submittedAtUtc: string;
  reviewStage: string;
  assignee: string;
  status: Exclude<FundraiserStatus, "All Applications">;
}

export interface AdminFundraiserListResponse {
  items: AdminFundraiserListItem[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

function isPaginatedResponse(value: unknown): value is {
  items: unknown[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
} {
  if (!value || typeof value !== "object") return false;
  const response = value as Record<string, unknown>;
  return (
    Array.isArray(response.items) &&
    typeof response.page === "number" &&
    typeof response.pageSize === "number" &&
    typeof response.totalCount === "number" &&
    typeof response.totalPages === "number"
  );
}

export interface AdminDueDiligenceCompanySummary {
  name: string;
  registrationNumber?: string;
  industry?: string;
  submittedAtUtc: string;
  status: string;
}

export interface AdminDueDiligenceStage {
  key: DueDiligenceStageKey;
  name: string;
  status: DueDiligenceStageStatus;
  assignedReviewer?: string;
  reviewStartedAtUtc?: string;
  reviewCompletedAtUtc?: string;
  reviewDate?: string;
  decision?: string;
  canStart: boolean;
}

export interface AdminDueDiligencePipeline {
  applicationId: number;
  company: AdminDueDiligenceCompanySummary;
  currentStage?: DueDiligenceStageKey;
  stages: AdminDueDiligenceStage[];
}

export interface AdminApplicationDocument {
  key: string;
  name: string;
  contentType?: string;
  reviewStatus: ReviewStatus;
  reviewedAtUtc?: string;
  available: boolean;
  previewUrl?: string;
  reviewedByUserId?: number;
  reviewerName?: string;
  reviewerRole?: string;
  internalNotes?: string;
  fileName?: string;
  sizeBytes?: number;
  uploadedAtUtc?: string;
  revisions?: AdminApplicationDocumentRevision[];
}

export interface AdminApplicationDocumentRevision {
  id: number;
  version: number;
  name: string;
  fileName?: string;
  contentType?: string;
  sizeBytes?: number;
  uploadedAtUtc?: string;
  available: boolean;
}

export interface AdminApplicationDetail {
  id: number;
  applicationReference: string;
  status: string;
  submittedAtUtc: string;
  statusChangedAtUtc: string;
  canCreateFundraise: boolean;
  companyName: string;
  brandName?: string;
  registrationNumber?: string;
  dateOfRegistration?: string;
  businessSector?: string;
  businessSize?: string;
  fundingTarget?: number;
  instrumentType?: string;
  investmentRound?: string;
  businessDescription?: string;
  companyEmail?: string;
  companyPhone?: string;
  website?: string;
  linkedInUrl?: string;
  xUrl?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  companyLogoPathOrKey?: string;
  registeredAddress?: string;
  businessAddress?: string;
  representativeName?: string;
  representativeJobTitle?: string;
  representativeEmail?: string;
  representativePhone?: string;
  representativeNationality?: string;
  identityType?: string;
  maskedIdentityNumber?: string;
  documents: AdminApplicationDocument[];
  representativeKycDocuments: AdminApplicationDocument[];
  reviewNotes: {
    id: number;
    authorUserId: number;
    content: string;
    createdAtUtc: string;
    authorName?: string;
    authorRole?: string;
  }[];
  informationRequests: {
    id: number;
    documentKey: string;
    request: string;
    instructions: string;
    internalNotes?: string;
    requestedAtUtc: string;
    isResponded: boolean;
  }[];
  statusHistory: {
    id: number;
    fromStatus?: string;
    toStatus: string;
    changedAtUtc: string;
    changedByUserId?: number;
    applicantMessage?: string;
    internalNotes?: string;
    changedByName?: string;
    changedByRole?: string;
  }[];
  auditTrail: {
    id: number;
    action: string;
    actorUserId: number;
    details?: string;
    occurredAtUtc: string;
    actorName?: string;
    actorRole?: string;
  }[];
  hasSubmittedFundraise?: boolean;
}

const AUDIT_ACTION_LABELS: Record<string, string> = {
  screening_reassessed: "Screening reassessed",
  application_rejected: "Application rejected",
  application_pre_approved: "Company pre-approved",
  application_preapproved: "Company pre-approved",
  application_approved: "Company approved",
  application_submitted: "Company application submitted",
  documents_uploaded: "Documents uploaded",
  document_accessed: "Document accessed",
  document_reviewed: "Document reviewed",
  document_rejected: "Document rejected",
  replacement_requested: "Document replacement requested",
  information_requested: "Additional information requested",
  note_added: "Review note added",
};

function resolveDocumentLabel(
  detail?: string,
  documents: FundraiserDocument[] = [],
) {
  if (!detail) return "";
  const matchedDoc = documents.find(
    (doc) =>
      doc.id.toLowerCase() === detail.trim().toLowerCase() ||
      doc.name.toLowerCase() === detail.trim().toLowerCase(),
  );
  if (matchedDoc) return matchedDoc.name;

  const spaced = detail
    .trim()
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ");
  return spaced
    .replace(/\bcac\b/i, "CAC")
    .replace(/^\w/, (c) => c.toUpperCase());
}

export function formatAuditTrailTitle(
  action: string,
  detail?: string,
  documents: FundraiserDocument[] = [],
): string {
  const normalized = action.trim().toLowerCase();
  const baseLabel =
    AUDIT_ACTION_LABELS[normalized] ??
    action
      .trim()
      .replace(/[_-]+/g, " ")
      .replace(/\s+/g, " ")
      .replace(/^\w/, (c) => c.toUpperCase());

  if (
    normalized === "document_reviewed" ||
    normalized === "document_rejected" ||
    normalized === "replacement_requested"
  ) {
    const docName = resolveDocumentLabel(detail, documents);
    return docName ? `${baseLabel}: ${docName}` : baseLabel;
  }

  return baseLabel;
}

const DOCUMENT_EVENT_ACTIONS = new Set([
  "document_accessed",
  "document_reviewed",
  "document_rejected",
  "replacement_requested",
  "documents_uploaded",
]);

function resolveSingleDocumentName(
  token: string,
  documents: FundraiserDocument[],
): string {
  const cleaned = token.trim();
  if (!cleaned) return "";

  const matchedDoc = documents.find(
    (doc) =>
      doc.id.toLowerCase() === cleaned.toLowerCase() ||
      doc.name.toLowerCase() === cleaned.toLowerCase(),
  );
  if (matchedDoc) return matchedDoc.name;

  if (cleaned.toLowerCase() === "identitydocument") {
    return "Identification Document";
  }
  if (cleaned.toLowerCase() === "proofofaddress") {
    return "Proof of Address";
  }

  const spaced = cleaned
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return spaced
    .replace(/\bcac\b/gi, "CAC")
    .replace(/\bkyc\b/gi, "KYC")
    .replace(/^\w/, (char) => char.toUpperCase());
}

export function formatAuditTrailDetail(
  action: string,
  detail: string | undefined,
  documents: FundraiserDocument[] = [],
): string | undefined {
  if (!detail?.trim()) return detail;

  const normalizedAction = action.trim().toLowerCase();
  const isDocumentAction =
    DOCUMENT_EVENT_ACTIONS.has(normalizedAction) ||
    documents.some(
      (doc) => doc.id.toLowerCase() === detail.trim().toLowerCase(),
    ) ||
    ["identitydocument", "proofofaddress"].includes(
      detail.trim().toLowerCase(),
    );

  if (!isDocumentAction) return detail;

  const resolvedParts = detail
    .split(",")
    .map((part) => resolveSingleDocumentName(part, documents))
    .filter(Boolean);

  return resolvedParts.length > 0 ? resolvedParts.join(", ") : detail;
}

const endpoint = "/api/admin/fundraiser-applications";
const fundraisersEndpoint = "/api/admin/fundraisers";

function statusParam(status: IntakeStatus) {
  return (
    {
      "Pending Screening": "PendingScreening",
      "Information Requested": "InformationRequested",
      "Pre-approved": "PreApproved",
      Rejected: "Rejected",
    } as Record<Exclude<IntakeStatus, "All">, string>
  )[status as Exclude<IntakeStatus, "All">];
}

function fundraiserStatusParam(status: FundraiserStatus) {
  return status === "All Applications" ? undefined : status;
}

export const adminFundraiserApplicationsService = {
  async list(params: {
    status: IntakeStatus;
    search: string;
    page: number;
    pageSize: number;
  }) {
    const response = await request.get(`${endpoint}`, {
      params: {
        status: statusParam(params.status),
        search: params.search || undefined,
        page: params.page,
        pageSize: params.pageSize,
      },
    });
    const data = unwrap<unknown>(response.data);
    if (!isPaginatedResponse(data))
      throw new Error("The fundraiser applications response is invalid.");
    return data as AdminApplicationListResponse;
  },
  async listFundraisers(params: {
    status: FundraiserStatus;
    search: string;
    assignment: FundraiserAssignment;
    page: number;
    pageSize: number;
  }) {
    const response = await request.get(`${fundraisersEndpoint}`, {
      params: {
        status: fundraiserStatusParam(params.status),
        search: params.search || undefined,
        assignment: params.assignment,
        page: params.page,
        pageSize: params.pageSize,
      },
    });
    const data = unwrap<unknown>(response.data);
    if (!isPaginatedResponse(data))
      throw new Error("The fundraisers response is invalid.");
    return data as AdminFundraiserListResponse;
  },
  async getDueDiligence(applicationId: string) {
    const response = await request.get(
      `${fundraisersEndpoint}/${applicationId}/due-diligence`,
    );
    return unwrap<AdminDueDiligencePipeline>(response.data);
  },
  async startDueDiligenceStage(
    applicationId: string,
    stageKey: DueDiligenceStageKey,
  ) {
    const response = await request.post(
      `${fundraisersEndpoint}/${applicationId}/due-diligence/stages/${stageKey}/start`,
    );
    return unwrap<AdminDueDiligencePipeline>(response.data);
  },
  async recordCommitteeOutcome(
    applicationId: string,
    payload: {
      outcome: "approve" | "reject";
      note: string;
      applicantReason?: string;
      attachment?: File | null;
    },
  ) {
    if (payload.outcome === "approve") {
      markMockCommitteeStageApproved(applicationId);
    } else {
      markMockCommitteeStageRejected(applicationId);
    }

    try {
      await this.addNote(
        applicationId,
        payload.outcome === "approve"
          ? `Investment Committee Approval confirmed: ${payload.note}`
          : `Investment Committee Rejection confirmed: ${payload.note}`,
      );

      if (payload.outcome === "approve") {
        return await this.startDueDiligenceStage(
          applicationId,
          "RegulatoryClearance",
        );
      }

      await this.decide(
        applicationId,
        "Rejected",
        payload.note,
        payload.applicantReason,
      );
    } catch {
      // Backend committee outcome endpoint is not wired yet; rely on local mock transition state
    }

    return this.getDueDiligence(applicationId);
  },
  async get(id: string) {
    const response = await request.get(`${endpoint}/${id}`);
    return unwrap<AdminApplicationDetail>(response.data);
  },
  async reviewDocument(id: string, documentKey: string, internalNotes: string) {
    const response = await request.post(
      `${endpoint}/${id}/documents/${documentKey}/review`,
      { internalNotes },
    );
    return unwrap<AdminApplicationDetail>(response.data);
  },
  async requestReplacement(
    id: string,
    documentKey: string,
    internalNotes: string,
  ) {
    const response = await request.post(
      `${endpoint}/${id}/documents/${documentKey}/replacement`,
      { internalNotes },
    );
    return unwrap<AdminApplicationDetail>(response.data);
  },
  async rejectDocument(id: string, documentKey: string, internalNotes: string) {
    const response = await request.post(
      `${endpoint}/${id}/documents/${documentKey}/reject`,
      { internalNotes },
    );
    return unwrap<AdminApplicationDetail>(response.data);
  },
  async addNote(id: string, content: string) {
    const response = await request.post(`${endpoint}/${id}/notes`, { content });
    return unwrap<AdminApplicationDetail>(response.data);
  },
  async requestInformation(
    id: string,
    payload: {
      documentKey: string;
      request: string;
      instructions: string;
      internalNotes: string;
    },
  ) {
    const response = await request.post(
      `${endpoint}/${id}/information-requests`,
      payload,
    );
    return unwrap<AdminApplicationDetail>(response.data);
  },
  async decide(
    id: string,
    decision: "PreApproved" | "Rejected",
    internalNotes: string,
    applicantMessage?: string,
  ) {
    const payload =
      decision === "Rejected"
        ? { decision, internalNotes, applicantMessage: applicantMessage ?? "" }
        : {
            decision,
            internalNotes,
            ...(applicantMessage ? { applicantMessage } : {}),
          };
    const response = await request.post(`${endpoint}/${id}/decision`, payload);
    return unwrap<AdminApplicationDetail>(response.data);
  },
  async reassess(id: string, reason: string) {
    const response = await request.post(`${endpoint}/${id}/reassess`, {
      reason,
    });
    return unwrap<AdminApplicationDetail>(response.data);
  },
  async accessDocument(id: string, documentKey: string) {
    const response = await request.get(
      `${endpoint}/${id}/documents/${documentKey}/access`,
    );
    return unwrap<{
      key: string;
      name: string;
      contentType?: string;
      url?: string;
    }>(response.data);
  },
  async accessDocumentRevision(
    id: string,
    documentKey: string,
    revisionId: number,
  ) {
    const response = await request.get(
      `${endpoint}/${id}/documents/${documentKey}/revisions/${revisionId}/access`,
    );
    return unwrap<{
      id: number;
      version: number;
      name: string;
      contentType?: string;
      url?: string;
      fileName?: string;
      sizeBytes?: number;
      uploadedAtUtc?: string;
    }>(response.data);
  },
};

export function formatStatus(status: string): IntakeStatus {
  return (
    (
      {
        PendingScreening: "Pending Screening",
        InformationRequested: "Information Requested",
        PreApproved: "Pre-approved",
        Rejected: "Rejected",
      } as Record<string, IntakeStatus>
    )[status] ?? "Pending Screening"
  );
}

function formatReviewStatus(status: string): ReviewStatus {
  return (
    (
      {
        PendingReview: "Pending Review",
        Reviewed: "Reviewed",
        ReplacementRequested: "Replacement Requested",
        Rejected: "Rejected",
      } as Record<string, ReviewStatus>
    )[status] ?? "Pending Review"
  );
}

export function formatMoney(value?: number) {
  return value == null
    ? "—"
    : new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        maximumFractionDigits: 0,
      }).format(value);
}

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const month = date.toLocaleString("en-US", { month: "short" });
  const day = String(date.getDate()).padStart(2, "0");
  const year = date.getFullYear();
  const time = date.toLocaleString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  return `${month} ${day}, ${year}, ${time}`;
}

function mapDocument(document: AdminApplicationDocument): FundraiserDocument {
  const kind =
    document.key === "identityDocument"
      ? "identity"
      : document.contentType?.startsWith("video")
        ? "video"
        : document.contentType?.startsWith("image")
          ? "image"
          : "pdf";
  const revisions: FundraiserDocumentRevision[] | undefined =
    document.revisions?.map((revision) => ({
      id: revision.id,
      version: revision.version,
      name: revision.name,
      fileName: revision.fileName,
      contentType: revision.contentType,
      size:
        revision.sizeBytes == null
          ? undefined
          : formatFileSize(revision.sizeBytes),
      uploadedAt: revision.uploadedAtUtc
        ? formatDate(revision.uploadedAtUtc)
        : undefined,
      available: revision.available,
    }));
  return {
    id: document.key,
    name: document.name,
    fileName: document.fileName,
    previewUrl: document.previewUrl,
    fileType: document.contentType?.split("/").pop()?.toUpperCase() ?? "",
    size:
      document.sizeBytes == null
        ? undefined
        : formatFileSize(document.sizeBytes),
    uploadedAt: document.uploadedAtUtc
      ? formatDate(document.uploadedAtUtc)
      : undefined,
    reviewedAt: document.reviewedAtUtc
      ? formatDate(document.reviewedAtUtc)
      : undefined,
    reviewerName: document.reviewerName,
    reviewerRole: document.reviewerRole,
    internalNotes: document.internalNotes,
    kind,
    reviewStatus: formatReviewStatus(document.reviewStatus),
    available: document.available,
    required: true,
    revisions,
  };
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unit = units[0];
  for (let index = 0; value >= 1024 && index < units.length - 1; index += 1) {
    value /= 1024;
    unit = units[index + 1];
  }
  return `${value.toFixed(value >= 10 ? 0 : 1)} ${unit}`;
}

export function toFundraiserApplication(
  detail: AdminApplicationDetail,
): FundraiserApplication {
  const documents = detail.documents.map(mapDocument);
  const representativeDocuments =
    detail.representativeKycDocuments.map(mapDocument);
  const statusHistory: StatusHistoryEntry[] = (detail.statusHistory ?? []).map(
    (entry) => ({
      id: String(entry.id),
      fromStatus: entry.fromStatus,
      toStatus: entry.toStatus,
      changedAt: formatDateTime(entry.changedAtUtc),
      changedByName: entry.changedByName ?? "",
      changedByRole: entry.changedByRole ?? "",
      applicantMessage: entry.applicantMessage,
      internalNotes: entry.internalNotes,
    }),
  );
  return {
    id: String(detail.id),
    companyName: detail.companyName,
    registrationNumber:
      detail.registrationNumber ?? detail.applicationReference,
    businessSector: detail.businessSector ?? "",
    businessSize: detail.businessSize ?? "",
    fundingTarget: formatMoney(detail.fundingTarget),
    instrumentType: detail.instrumentType ?? "",
    investmentRound: detail.investmentRound ?? "",
    submissionDate: formatDate(detail.submittedAtUtc),
    statusChangedAt: detail.statusChangedAtUtc
      ? formatDateTime(detail.statusChangedAtUtc)
      : undefined,
    canCreateFundraise: detail.canCreateFundraise,
    hasSubmittedFundraise: detail.hasSubmittedFundraise,
    status: formatStatus(detail.status) as FundraiserApplication["status"],
    businessDescription: detail.businessDescription ?? "",
    company: {
      logoUrl: detail.companyLogoPathOrKey,
      legalName: detail.companyName,
      brandName: detail.brandName ?? "",
      registrationNumber: detail.registrationNumber ?? "",
      registrationType: "",
      instrumentType: detail.instrumentType ?? "",
      industry: detail.businessSector ?? "",
      dateOfRegistration: detail.dateOfRegistration
        ? new Date(detail.dateOfRegistration).getUTCFullYear().toString()
        : "",
      registeredBusinessAddress: detail.registeredAddress ?? "",
      businessAddress: detail.businessAddress ?? "",
      companyEmail: detail.companyEmail ?? "",
      companyPhone: detail.companyPhone ?? "",
      website: detail.website ?? "",
      linkedin: detail.linkedInUrl ?? "",
      xHandle: detail.xUrl ?? "",
      instagram: detail.instagramUrl ?? "",
    },
    representative: {
      name: detail.representativeName ?? "",
      role: detail.representativeJobTitle ?? "",
      email: detail.representativeEmail ?? "",
      phone: detail.representativePhone ?? "",
      identificationType: detail.identityType ?? "",
      identificationNumber: detail.maskedIdentityNumber ?? "",
      identityDocument: representativeDocuments.find(
        (document) => document.id === "identityDocument",
      ) ?? {
        id: "identityDocument",
        name: "Identification Document",
        fileType: "",
        kind: "identity",
        reviewStatus: "Pending Review",
        available: false,
      },
      proofOfAddress: representativeDocuments.find(
        (document) => document.id === "proofOfAddress",
      ) ?? {
        id: "proofOfAddress",
        name: "Proof of Address",
        fileType: "",
        kind: "pdf",
        reviewStatus: "Pending Review",
        available: false,
      },
    },
    documents,
    notes: detail.reviewNotes.map((note) => ({
      id: String(note.id),
      author: note.authorName ?? "",
      role: note.authorRole ?? "",
      createdAt: formatDateTime(note.createdAtUtc),
      content: note.content,
    })),
    auditTrail: detail.auditTrail.map((event) => ({
      id: String(event.id),
      title: event.action,
      actor: event.actorName ?? "",
      timestamp: formatDateTime(event.occurredAtUtc),
      detail: event.details,
    })),
    statusHistory,
    informationRequests: detail.informationRequests.map(
      (request) =>
        `${request.documentKey}: ${request.request}\n${request.instructions}`,
    ),
  };
}
