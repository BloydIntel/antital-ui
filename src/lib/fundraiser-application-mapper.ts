import type { OnboardingResponse } from "@/types/onboarding";
import type {
    FundraiserApplicationHistoryItem,
    FundraiserApplicationViewModel,
    FundraiserScreeningStatus,
} from "@/types/fundraiser-application";
import type { FundraiserReviewData } from "@/components/onboarding/organisms/fundraiser/FundraiserReview";
import { displayNameFromPathOrKey } from "@/lib/onboarding-file-upload";

export function mapOnboardingStatusToScreeningStatus(
    onboarding?: OnboardingResponse | null
): FundraiserScreeningStatus {
    const raw = String(onboarding?.fundraiserScreeningStatus ?? onboarding?.status ?? "")
        .trim()
        .toLowerCase()
        .replace(/[\s_-]/g, "");
    if (raw === "activated" || raw === "preapproved") {
        return "PreApproved";
    }
    if (raw === "informationrequested") {
        return "InformationRequested";
    }
    if (raw === "rejected") {
        return "Rejected";
    }
    if (raw === "underreassessment") {
        return "UnderReassessment";
    }
    return "PendingScreening";
}

export function isFundraiserPreApproved(
    onboarding?: OnboardingResponse | null
): boolean {
    if (onboarding?.canCreateCampaign === true) return true;
    return mapOnboardingStatusToScreeningStatus(onboarding) === "PreApproved";
}

export function buildFundraiserApplicationViewModel(
    onboarding: OnboardingResponse
): FundraiserApplicationViewModel {
    const profile = onboarding.fundRaiserProfile;
    const company = profile?.company;
    const docs = profile?.businessDocuments;
    const rep = profile?.representative;
    const kyc = onboarding.kyc;
    const status = mapOnboardingStatusToScreeningStatus(onboarding);

    const hasDemo = Boolean(
        docs?.productDemoDocumentPathOrKey || docs?.productDemoLink
    );

    const socialLinks = [
        docs?.linkedInUrl,
        docs?.xUrl,
        docs?.instagramUrl,
        docs?.facebookUrl,
    ].filter((url): url is string => Boolean(url && url.trim().length > 0));

    const reviewData: FundraiserReviewData = {
        companyName: company?.companyLegalName ?? undefined,
        brandName: company?.tradingBrandName ?? undefined,
        registrationType: company?.registrationType ?? undefined,
        registrationNumber: company?.registrationNumber ?? undefined,
        registrationDate: company?.dateOfRegistration ?? undefined,
        companyWebsite: company?.companyWebsite ?? undefined,
        businessAddress: company?.businessAddress ?? undefined,
        registeredAddress: company?.registeredAddress ?? undefined,
        companyEmail: company?.companyEmail ?? undefined,
        companyPhone: company?.companyPhone ?? undefined,
        businessDescription: docs?.businessDescription ?? undefined,
        businessSector: docs?.businessSector ?? undefined,
        businessSize: docs?.businessSize ?? undefined,
        instrumentType: docs?.instrumentType ?? undefined,
        fundingTarget: docs?.fundingTarget ?? undefined,
        investmentRound: docs?.investmentRound ?? undefined,
        socialLinks,
        hasPitchDeck: Boolean(docs?.fundraisingDeckDocumentPathOrKey),
        hasCacCertificate: Boolean(docs?.cacRegistrationCertificateDocumentPathOrKey),
        hasProductDemo: hasDemo,
        repFullName: rep?.representativeFullName ?? undefined,
        repJobTitle: rep?.representativeJobTitle ?? undefined,
        repPhoneNumber: rep?.representativePhoneNumber ?? undefined,
        repEmail: rep?.representativeEmail ?? undefined,
        repNationality: rep?.representativeNationality ?? undefined,
        repResidence: rep?.representativeCountryOfResidence ?? undefined,
        repAddress: rep?.representativeAddress ?? undefined,
        govIdLabel: kyc?.idType ?? undefined,
        hasGovId: Boolean(kyc?.governmentIdDocumentPathOrKey),
        hasProofOfAddress: Boolean(kyc?.proofOfAddressDocumentPathOrKey),
    };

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
            company?.companyLegalName ||
            company?.tradingBrandName ||
            "—",
        applicationReference: onboarding.applicationReference || "—",
        submissionDate: onboarding.submittedAt || "",
        status,
        representativeFullName: rep?.representativeFullName ?? null,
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
        reviewData,
        onboarding,
    };
}
