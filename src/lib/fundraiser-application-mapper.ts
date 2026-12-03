import type { OnboardingResponse } from "@/types/onboarding";
import type {
    FundraiserApplicationHistoryItem,
    FundraiserApplicationViewModel,
    FundraiserScreeningStatus,
} from "@/types/fundraiser-application";
import { displayNameFromPathOrKey } from "@/lib/onboarding-file-upload";

export function mapOnboardingStatusToScreeningStatus(
    onboarding?: OnboardingResponse | null
): FundraiserScreeningStatus {
    const raw = String(onboarding?.status ?? "").trim().toLowerCase();
    if (raw === "activated" || raw === "preapproved" || raw === "pre-approved") {
        return "PreApproved";
    }
    if (raw === "informationrequested" || raw === "information-requested") {
        return "InformationRequested";
    }
    if (raw === "rejected") {
        return "Rejected";
    }
    if (raw === "underreassessment" || raw === "under-reassessment") {
        return "UnderReassessment";
    }
    return "PendingScreening";
}

export function isFundraiserPreApproved(
    onboarding?: OnboardingResponse | null
): boolean {
    return mapOnboardingStatusToScreeningStatus(onboarding) === "PreApproved";
}

export function buildFundraiserApplicationViewModel(
    onboarding: OnboardingResponse
): FundraiserApplicationViewModel {
    const profile = onboarding.fundRaiserProfile;
    const docs = profile?.businessDocuments;
    const kyc = onboarding.kyc;
    const status = mapOnboardingStatusToScreeningStatus(onboarding);

    const hasDemo = Boolean(
        docs?.productDemoDocumentPathOrKey || docs?.productDemoLink
    );

    const history: FundraiserApplicationHistoryItem[] = [];
    if (onboarding.submittedAt) {
        history.push(
            {
                id: "status-current",
                title:
                    status === "PreApproved"
                        ? "Status: Pre-Approved"
                        : "Status: Pending Screening",
                timestamp: onboarding.submittedAt,
            },
            {
                id: "application-submitted",
                title: "Application submitted",
                timestamp: onboarding.submittedAt,
            }
        );
    }

    return {
        companyName:
            profile?.company?.companyLegalName ||
            profile?.company?.tradingBrandName ||
            "—",
        applicationReference: onboarding.applicationReference || "—",
        submissionDate: onboarding.submittedAt || "",
        status,
        representativeFullName:
            profile?.representative?.representativeFullName ?? null,
        summary: {
            businessSector: docs?.businessSector || "—",
            proposedInvestmentType: docs?.instrumentType || "—",
            intendedFundingTarget: docs?.fundingTarget ?? null,
            investmentRound: docs?.investmentRound || "—",
            pitchDeckStatus: docs?.fundraisingDeckDocumentPathOrKey
                ? "Submitted"
                : "NotProvided",
            cacCertificateStatus: docs?.cacRegistrationCertificateDocumentPathOrKey
                ? "Submitted"
                : "NotProvided",
            productDemoStatus: hasDemo ? "Submitted" : "NotProvided",
            kycDocumentsStatus:
                kyc?.governmentIdDocumentPathOrKey && kyc?.proofOfAddressDocumentPathOrKey
                    ? "Submitted"
                    : "NotProvided",
        },
        actionItems: [],
        kycItems: [
            {
                key: "governmentId",
                label: "Government-Issued Photo ID",
                fileName: kyc?.governmentIdDocumentPathOrKey
                    ? displayNameFromPathOrKey(kyc.governmentIdDocumentPathOrKey)
                    : null,
                status: kyc?.governmentIdCompleted ? "Verified" : "PendingVerification",
            },
            {
                key: "proofOfAddress",
                label: "Proof of Address",
                fileName: kyc?.proofOfAddressDocumentPathOrKey
                    ? displayNameFromPathOrKey(kyc.proofOfAddressDocumentPathOrKey)
                    : null,
                status: kyc?.proofOfAddressCompleted ? "Verified" : "PendingVerification",
            },
        ],
        history,
        onboarding,
    };
}