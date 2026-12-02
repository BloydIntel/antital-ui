import type { FundraiserApplication, FundraiserDocument, IntakeApplication } from "@/components/fundraiser-management/types"

const documentMeta = {
  pitchDeck: {
    id: "pitch-deck",
    name: "Pitch Deck",
    fileName: "Techhub_Solutions_Pitch_Deck.pdf",
    previewUrl: "/mock-documents/techhub-solutions-pitch-deck.pdf",
    fileType: "PDF",
    size: "4.2 MB",
    uploadedAt: "Nov 01, 2026",
    kind: "pdf" as const,
    reviewStatus: "Pending Review" as const,
    required: true,
  },
  productDemo: {
    id: "product-demo",
    name: "Product Demo (optional)",
    fileName: "Techhub_Solutions_demo.mp4",
    fileType: "MP4",
    size: "38.6 MB",
    uploadedAt: "Nov 01, 2026",
    kind: "video" as const,
    reviewStatus: "Pending Review" as const,
    required: false,
  },
  cacCertificate: {
    id: "cac-certificate",
    name: "CAC Registration Certificate",
    fileName: "Techhub_Solutions_CAC.pdf",
    fileType: "PDF",
    size: "640 KB",
    uploadedAt: "Nov 01, 2026",
    kind: "pdf" as const,
    reviewStatus: "Pending Review" as const,
    required: true,
  },
  identity: {
    id: "identity-document",
    name: "Identification Document",
    fileName: "funke-adeyemi_id.pdf",
    fileType: "PDF",
    size: "820 KB",
    uploadedAt: "Nov 01, 2026",
    kind: "identity" as const,
    reviewStatus: "Pending Review" as const,
    required: true,
  },
  proofOfAddress: {
    id: "proof-of-address",
    name: "Proof of Address",
    fileName: "funke-adeyemi_utility_bill.pdf",
    fileType: "PDF",
    size: "410 KB",
    uploadedAt: "Nov 01, 2026",
    kind: "pdf" as const,
    reviewStatus: "Pending Review" as const,
    required: true,
  },
} satisfies Record<string, FundraiserDocument>

const techhubApplication: FundraiserApplication = {
  id: "techhub-solutions",
  companyName: "Techhub Solutions",
  initials: "TS",
  registrationNumber: "RC-37638",
  businessSector: "Manufacturing",
  businessSize: "Micro",
  fundingTarget: "₦120,000,000",
  instrumentType: "Equity",
  investmentRound: "Pre-seed",
  submissionDate: "Oct 30, 2026",
  status: "Pending Review",
  reviewStage: "Stage 1",
  assignee: "Unassigned",
  businessDescription:
    "We build mobile-first software to connect frontline field teams with central operations in real time, streamlining workflows and boosting operational efficiency.",
  company: {
    logoInitials: "TS",
    legalName: "Techhub Solutions",
    brandName: "Okra Threads",
    registrationNumber: "RC-37638",
    registrationType: "Private Company Limited by Shares",
    instrumentType: "Equity",
    industry: "Technology",
    dateOfRegistration: "2021",
    registeredBusinessAddress: "21 Independence Avenue, Kano, Nigeria",
    businessAddress: "21 Independence Avenue, Kano, Nigeria",
    companyEmail: "hello@techhubsolution.example",
    companyPhone: "+234 806 412 3757",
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
    identityDocument: documentMeta.identity,
    proofOfAddress: documentMeta.proofOfAddress,
    kycStatus: "KYC Pending Verification",
  },
  documents: [documentMeta.pitchDeck, documentMeta.productDemo, documentMeta.cacCertificate],
  notes: [],
  auditTrail: [
    {
      id: "submitted",
      title: "Company application submitted",
      actor: "Funke Adeyemi (Applicant)",
      timestamp: "Nov 01, 2026, 02:05 PM",
    },
    {
      id: "uploaded",
      title: "Documents uploaded",
      actor: "Funke Adeyemi (Applicant)",
      timestamp: "Nov 01, 2026, 02:05 PM",
      detail: "Pitch Deck, Product Demo, CAC Registration Certificate",
    },
  ],
  informationRequests: [],
}

function createMockApplication({
  id,
  companyName,
  initials,
  registrationNumber,
  businessSector,
  fundingTarget,
  instrumentType = "Equity",
  submissionDate,
  status,
}: Pick<FundraiserApplication, "id" | "companyName" | "initials" | "registrationNumber" | "businessSector" | "fundingTarget" | "submissionDate" | "status"> & Pick<FundraiserApplication, "instrumentType">): FundraiserApplication {
  const filePrefix = companyName.replace(/\s+/g, "_")
  const representativeName = `${companyName} Founder`
  const documents = techhubApplication.documents.map((document) => ({
    ...document,
    fileName: document.kind === "video"
      ? `${filePrefix}_demo.mp4`
      : `${filePrefix}_${document.id}.pdf`,
  }))
  const identityDocument = { ...techhubApplication.representative.identityDocument, fileName: `${filePrefix}_id.pdf` }
  const proofOfAddress = { ...techhubApplication.representative.proofOfAddress, fileName: `${filePrefix}_utility_bill.pdf` }

  return {
    ...techhubApplication,
    id,
    companyName,
    initials,
    registrationNumber,
    businessSector,
    fundingTarget,
    instrumentType,
    submissionDate,
    status,
    reviewStage: status === "Pending Review" ? "Stage 1" : "Stage 2",
    assignee: status === "Pending Review" ? "Unassigned" : "Assigned to Mayowa Rita",
    company: {
      ...techhubApplication.company,
      logoInitials: initials,
      legalName: companyName,
      brandName: companyName,
      registrationNumber,
      instrumentType,
      industry: businessSector,
    },
    representative: {
      ...techhubApplication.representative,
      name: representativeName,
      email: `founder@${id}.example`,
      identityDocument,
      proofOfAddress,
    },
    documents,
    notes: [],
    auditTrail: techhubApplication.auditTrail.map((event) => ({
      ...event,
      actor: event.actor.includes("Applicant") ? `${representativeName} (Applicant)` : event.actor,
    })),
    informationRequests: [],
  }
}

const applicationRows: FundraiserApplication[] = [
  techhubApplication,
  createMockApplication({ id: "solaris-grid", companyName: "Solaris Grid", initials: "SG", registrationNumber: "RC-79493", businessSector: "Energy", fundingTarget: "₦120,000,000", submissionDate: "Aug 1, 2026", status: "Information Requested", instrumentType: "Equity" }),
  createMockApplication({ id: "medplace-diagnostics", companyName: "MedPlace Diagnostics", initials: "MD", registrationNumber: "RC-79493", businessSector: "Healthcare", fundingTarget: "₦300,000,000", submissionDate: "Apr 7, 2026", status: "Approved", instrumentType: "Equity" }),
  createMockApplication({ id: "swiftlogixtic", companyName: "SwiftLogixtic", initials: "SL", registrationNumber: "RC-79493", businessSector: "Logistics", fundingTarget: "₦200,000,000", instrumentType: "Convertible Note", submissionDate: "Apr 6, 2026", status: "Approved" }),
  createMockApplication({ id: "payflex9ja", companyName: "Payflex9ja", initials: "PF", registrationNumber: "RC-79493", businessSector: "Financial Services", fundingTarget: "₦250,000,000", submissionDate: "April 5, 2026", status: "Approved", instrumentType: "Equity" }),
  createMockApplication({ id: "brightpath-edtech", companyName: "Brightpath EdTech", initials: "BE", registrationNumber: "RC-76543", businessSector: "Education", fundingTarget: "₦220,000,000", submissionDate: "April 5, 2026", status: "Rejected", instrumentType: "Equity" }),
  createMockApplication({ id: "lumina-diagnostics", companyName: "Lumina Diagnostics", initials: "LD", registrationNumber: "RC-79494", businessSector: "HealthCare", fundingTarget: "₦115,000,000", instrumentType: "Debt (Notes)", submissionDate: "April 5, 2026", status: "In Review" }),
  createMockApplication({ id: "urban-nesting-realty", companyName: "Urban Nesting Realty", initials: "UN", registrationNumber: "RC-79493", businessSector: "Real estate", fundingTarget: "₦150,000,000", submissionDate: "April 4, 2026", status: "In Review", instrumentType: "Equity" }),
]

export const fundraiserApplications = applicationRows

export const fundraiserListApplications = applicationRows.map((application) => application.id === "techhub-solutions"
  ? { ...application, fundingTarget: "₦450,000,000", submissionDate: "Jun 12, 2026" }
  : application)

export const intakeApplications: IntakeApplication[] = [
  {
    id: "techhub-solutions",
    companyName: "Techhub Solutions",
    initials: "TS",
    registrationNumber: "RC-37638",
    businessSector: "Technology",
    fundingTarget: "₦450,000,000",
    instrumentType: "Equity",
    submissionDate: "Jun 12, 2026",
    status: "Pending Screening",
  },
  {
    id: "solaris-grid",
    companyName: "Solaris Grid",
    initials: "SG",
    registrationNumber: "RC-79493",
    businessSector: "Energy",
    fundingTarget: "₦120,000,000",
    instrumentType: "Equity",
    submissionDate: "Aug 1, 2026",
    status: "Pending Screening",
  },
  {
    id: "medplace-diagnostics",
    companyName: "MedPlace Diagnostics",
    initials: "MD",
    registrationNumber: "RC-79493",
    businessSector: "Healthcare",
    fundingTarget: "₦300,000,000",
    instrumentType: "Equity",
    submissionDate: "Apr 7, 2026",
    status: "Pending Screening",
  },
  {
    id: "swiftlogixtic",
    companyName: "SwiftLogixtic",
    initials: "SL",
    registrationNumber: "RC-79493",
    businessSector: "Logistics",
    fundingTarget: "₦200,000,000",
    instrumentType: "Convertible Note",
    submissionDate: "Apr 6, 2026",
    status: "Information Requested",
  },
  {
    id: "payflex9ja",
    companyName: "Payflex9ja",
    initials: "PF",
    registrationNumber: "RC-79493",
    businessSector: "Financial Services",
    fundingTarget: "₦250,000,000",
    instrumentType: "Equity",
    submissionDate: "April 5, 2026",
    status: "Rejected",
  },
  {
    id: "brightpath-edtech",
    companyName: "Brightpath EdTech",
    initials: "BE",
    registrationNumber: "RC-76543",
    businessSector: "Education",
    fundingTarget: "₦220,000,000",
    instrumentType: "Equity",
    submissionDate: "April 5, 2026",
    status: "Pre-approved",
  },
  {
    id: "lumina-diagnostics",
    companyName: "Lumina Diagnostics",
    initials: "LD",
    registrationNumber: "RC-79494",
    businessSector: "HealthCare",
    fundingTarget: "₦115,000,000",
    instrumentType: "Debt (Notes)",
    submissionDate: "April 5, 2026",
    status: "Pre-approved",
  },
  {
    id: "urban-nesting-realty",
    companyName: "Urban Nesting Realty",
    initials: "UN",
    registrationNumber: "RC-79493",
    businessSector: "Real estate",
    fundingTarget: "₦150,000,000",
    instrumentType: "Equity",
    submissionDate: "April 4, 2026",
    status: "Pre-approved",
  },
]

export function getFundraiserApplication(applicationId: string): FundraiserApplication | undefined {
  return fundraiserApplications.find((application) => application.id === applicationId)
}
