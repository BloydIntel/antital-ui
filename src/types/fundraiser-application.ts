import { FundraiserReviewData } from "@/components/onboarding/organisms/fundraiser/FundraiserReview";
import type { OnboardingResponse } from "@/types/onboarding";

export type FundraiserScreeningStatus =
    | "PendingScreening"
    | "InformationRequested"
    | "PreApproved"
    | "Rejected"
    | "UnderReassessment";

export type FundraiserKycItemStatus =
    | "PendingVerification"
    | "Rejected"
    | "Verified";

export type FundraiserSummaryDocumentStatus =
    | "Submitted"
    | "NotProvided";

export interface FundraiserActionNeededItem {
    id: string;
    title: string;
    reason: string;
    whatToDo: string;
}

export interface FundraiserKycVerificationItem {
    key: "governmentId" | "proofOfAddress";
    label: string;
    fileName: string | null;
    status: FundraiserKycItemStatus;
    reason?: string | null;
    whatToDo?: string | null;
    verifiedAt?: string | null;
}

export interface FundraiserApplicationHistoryItem {
    id: string;
    title: string;
    timestamp: string;
}

export interface FundraiserApplicationViewModel {
    companyName: string;
    applicationReference: string;
    submissionDate: string;
    status: FundraiserScreeningStatus;
    rejectionReason?: string | null;
    rejectionWhatToDo?: string | null;
    kycApprovedAt?: string | null;
    representativeFullName?: string | null;
    summary: {
        businessSector: string;
        proposedInvestmentType: string;
        intendedFundingTarget: number | null;
        investmentRound: string;
        pitchDeckStatus: FundraiserSummaryDocumentStatus;
        cacCertificateStatus: FundraiserSummaryDocumentStatus;
        productDemoStatus: FundraiserSummaryDocumentStatus;
        kycDocumentsStatus: FundraiserSummaryDocumentStatus;
    };
    actionItems: FundraiserActionNeededItem[];
    kycItems: FundraiserKycVerificationItem[];
    history: FundraiserApplicationHistoryItem[];
    onboarding: OnboardingResponse;
    reviewData: FundraiserReviewData;
}