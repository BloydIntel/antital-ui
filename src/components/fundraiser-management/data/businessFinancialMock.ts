export interface BusinessFinancialMockDocument {
  id: string
  name: string
  status: "Pending" | "Approved" | "Rejected" | "Changes Requested"
  requestedBy?: string
  previewUrl?: string
}

const MOCK_FINANCIAL_DOCUMENT_PREVIEW = "data:application/pdf;base64,JVBERi0xLjQKMSAwIG9iago8PCAvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFIgPj4KZW5kb2JqCjIgMCBvYmoKPDwgL1R5cGUgL1BhZ2VzIC9LaWRzIFszIDAgUl0gL0NvdW50IDEgPj4KZW5kb2JqCjMgMCBvYmoKPDwgL1R5cGUgL1BhZ2UgL1BhcmVudCAyIDAgUiAvTWVkaWFCb3ggWzAgMCA2MTIgNzkyXSAvQ29udGVudHMgNCAwIFIgL1Jlc291cmNlcyA8PCAvRm9udCA8PCAvRjEgNSAwIFIgPj4gPj4gPj4KZW5kb2JqCjQgMCBvYmoKPDwgL0xlbmd0aCA1OCA+PgpzdHJlYW0KQlQgL0YxIDI0IFRmIDcyIDcyMCBUZCAoSGlzdG9yaWNhbCBGaW5hbmNpYWwgU3RhdGVtZW50cykgVGogRVQKZW5kc3RyZWFtCmVuZG9iago1IDAgb2JqCjw8IC9UeXBlIC9Gb250IC9TdWJ0eXBlIC9UeXBlMSAvQmFzZUZvbnQgL0hlbHZldGljYSA+PgplbmRvYmoKeHJlZgowIDYKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDA5IDAwMDAwIG4gCjAwMDAwMDA1OCAwMDAwMCBuIAowMDAwMDAwMTE1IDAwMDAwIG4gCjAwMDAwMDAyNDEgMDAwMDAwIG4gCjAwMDAwMDM1MyAwMDAwMCBuIAp0cmFpbGVyCjw8IC9TaXplIDYgL1Jvb3QgMSAwIFIgPj4Kc3RhcnR4cmVmCjQyMwoJSVJFT0YK"

export { MOCK_FINANCIAL_DOCUMENT_PREVIEW }

export const BUSINESS_FINANCIAL_MOCK = {
  companyName: "Techhub Solutions",
  registrationNumber: "RC-37638",
  businessSector: "Manufacturing",
  businessSize: "Micro",
  fundingTarget: "₦120,000,000",
  investmentType: "Equity",
  investmentRound: "Pre-seed",
  submissionDate: "Oct 30, 2026",
  businessDescription:
    "We build mobile-first software to connect frontline field teams with central operations in real time, streamlining workflows and boosting operational efficiency.",
  company: {
    legalName: "Techhub Solutions",
    brandName: "Okra Threads",
    industry: "Technology",
    dateOfRegistration: "2021",
    registeredAddress: "21 Independence Avenue, Kano, Nigeria",
    email: "hello@techhubsolution.example",
    phone: "+234 806 412 3757",
    website: "www.techhubsolution.example",
    linkedin: "linkedin.com/company/techhubsolution",
    xHandle: "@techhubsolution",
    instagram: "@techhubsolution",
  },
  representative: {
    name: "Funke Adeyemi",
    role: "Founder",
    email: "funke.adeyemi@savanna.example",
    phone: "+234 815 555 1185",
    identificationType: "National ID (NIN)",
    identificationNumber: "•••• •••• 5386",
    kycStatus: "Approved",
  },
  financialDocuments: [
    { id: "historical-financial-statements", name: "Historical Financial Statements", status: "Pending", previewUrl: MOCK_FINANCIAL_DOCUMENT_PREVIEW },
    { id: "management-accounts", name: "Management Accounts", status: "Pending" },
    { id: "financial-projections", name: "Financial Projections", status: "Pending" },
    { id: "financial-models", name: "Financial Models", status: "Pending" },
    { id: "debt-schedules", name: "Debt Schedules", status: "Pending" },
    { id: "capitalisation-indebtedness", name: "Capitalisation and Indebtedness", status: "Pending" },
    { id: "proposed-use-of-funds", name: "Proposed Use of Funds", status: "Pending" },
  ] satisfies BusinessFinancialMockDocument[],
  supportingDocuments: [
    { id: "pitch-deck", name: "Pitch Deck", status: "Approved", requestedBy: "Daniel Okafor" },
    { id: "cac-certificate", name: "CAC Registration Certificate", status: "Approved", requestedBy: "Daniel Okafor" },
    { id: "product-demo", name: "Product Demo (optional)", status: "Approved", requestedBy: "Daniel Okafor" },
  ] satisfies BusinessFinancialMockDocument[],
  auditTrail: [
    {
      id: "business-financial-started",
      title: "Business & Financial Review started",
      actor: "Sarah Jenkins (Super Admin)",
      timestamp: "Nov 01, 2026, 02:05 PM",
    },
  ],
}
