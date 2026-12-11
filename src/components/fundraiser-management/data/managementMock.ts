import { MOCK_FINANCIAL_DOCUMENT_PREVIEW } from "./businessFinancialMock"

export interface ManagementMockDocument {
  id: string
  name: string
  status: "Pending" | "Approved" | "Rejected" | "Changes Requested"
  requestedBy?: string
  previewUrl?: string
}

export const MANAGEMENT_REVIEW_MOCK = {
  stageName: "Management Review",
  reviewer: "Olise Pietro",
  managementDocuments: [
    { id: "directors-and-founders", name: "Directors and Founders", status: "Pending", previewUrl: MOCK_FINANCIAL_DOCUMENT_PREVIEW },
    { id: "beneficial-ownership", name: "Beneficial Ownership", status: "Pending", previewUrl: MOCK_FINANCIAL_DOCUMENT_PREVIEW },
    { id: "management-experience", name: "Management Experience", status: "Pending", previewUrl: MOCK_FINANCIAL_DOCUMENT_PREVIEW },
    { id: "governance-structure", name: "Governance Structure", status: "Pending", previewUrl: MOCK_FINANCIAL_DOCUMENT_PREVIEW },
    { id: "key-personnel", name: "Key Personnel", status: "Pending", previewUrl: MOCK_FINANCIAL_DOCUMENT_PREVIEW },
    { id: "interests-and-conflicts", name: "Interests and Conflicts", status: "Pending", previewUrl: MOCK_FINANCIAL_DOCUMENT_PREVIEW },
    { id: "business-model", name: "Business Model", status: "Pending", previewUrl: MOCK_FINANCIAL_DOCUMENT_PREVIEW },
    { id: "operational-information", name: "Operational Information", status: "Pending", previewUrl: MOCK_FINANCIAL_DOCUMENT_PREVIEW },
  ] satisfies ManagementMockDocument[],
  supportingDocuments: [
    { id: "pitch-deck", name: "Pitch Deck", status: "Approved", requestedBy: "Olise Pietro" },
    { id: "product-demo", name: "Product Demo (optional)", status: "Approved", requestedBy: "Olise Pietro" },
    { id: "business-plan-summary", name: "Business Plan Summary", status: "Approved", requestedBy: "Olise Pietro" },
    { id: "cac-certificate", name: "CAC Registration Certificate", status: "Approved", requestedBy: "Olise Pietro" },
  ] satisfies ManagementMockDocument[],
  auditTrail: [
    {
      id: "management-review-started",
      title: "Management Review started",
      actor: "Olise Pietro (Super Admin)",
      timestamp: "Nov 01, 2026, 02:05 PM",
    },
  ],
}
