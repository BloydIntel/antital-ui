"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { useOnboardingStore } from "@/store/onboardingStore";
import { ReviewCard } from "@/components/onboarding/molecules/ReviewCard";
import { InvestorUserType } from "@/constants/steps";
import { hasOnboardingDocument } from "@/lib/onboarding-file-upload";
import { ApiKycIdType } from "@/types/onboarding";

type EditSection =
    | "details"
    | "address"
    | "business-profile"
    | "pitch-deck"
    | "representative-details"
    | "representative-kyc";

export interface FundraiserReviewData {
    companyName?: string;
    brandName?: string;
    registrationType?: string;
    registrationNumber?: string;
    registrationDate?: string;
    companyWebsite?: string;
    businessAddress?: string;
    registeredAddress?: string;
    companyEmail?: string;
    companyPhone?: string;
    businessDescription?: string;
    businessSector?: string;
    businessSize?: string;
    instrumentType?: string;
    fundingTarget?: string | number;
    investmentRound?: string;
    socialLinks?: string[];
    hasPitchDeck?: boolean;
    hasCacCertificate?: boolean;
    hasProductDemo?: boolean;
    repFullName?: string;
    repJobTitle?: string;
    repPhoneNumber?: string;
    repEmail?: string;
    repNationality?: string;
    repResidence?: string;
    repAddress?: string;
    govIdLabel?: ApiKycIdType;
    hasGovId?: boolean;
    hasProofOfAddress?: boolean;
}

interface FundraiserReviewProps {
    readOnly?: boolean;
    data?: FundraiserReviewData;
}

const INSTRUMENT_LABELS: Record<string, string> = {
    equity: "Equity",
    debt: "Debt",
    convertible: "Convertible",
    sic: "Convertible",
};

const ID_TYPE_LABELS: Record<string, string> = {
    nin: "National ID Card",
    national_id: "National ID Card",
    passport: "International Passport",
    drivers_licence: "Driver's Licence",
    drivers_license: "Driver's Licence",
};

const JOB_TITLE_LABELS: Record<string, string> = {
    director_partner: "Director/Partner",
    ceo_founder: "CEO/Founder",
    manager: "Manager",
};

const COUNTRY_OR_NATIONALITY_LABELS: Record<string, string> = {
    nigerian: "Nigerian",
    nigeria: "Nigeria",
    usa: "United States",
    other: "Other",
};

function formatNairaTarget(value: string | number | undefined | null): string {
    if (value === undefined || value === null || value === "") return "—";
    const numeric = Number(String(value).replace(/[^0-9.-]/g, ""));
    if (!Number.isFinite(numeric) || numeric <= 0) return String(value);
    return `₦${numeric.toLocaleString("en-NG")}`;
}

function formatInstrumentType(value: string | undefined | null): string {
    if (!value) return "—";
    return INSTRUMENT_LABELS[value.trim().toLowerCase()] ?? value;
}

function formatIdType(value: string | undefined | null): string {
    if (!value) return "Government ID";
    return ID_TYPE_LABELS[value.trim().toLowerCase()] ?? value;
}

function formatSelectLabel(
    value: string | undefined | null,
    map: Record<string, string>
): string {
    if (!value) return "—";
    return map[value.trim().toLowerCase()] ?? value;
}

export function FundraiserReview({ readOnly = false, data }: FundraiserReviewProps) {
    const router = useRouter();
    const params = useParams();

    const {
        formData,
        investorUserType,
        setCurrentStep,
        setFundraiserCompanySubStep,
        setBusinessProfileSubStep,
        setKycSubStep,
    } = useOnboardingStore();

    const activeType =
        (params?.investorUserType as InvestorUserType) || investorUserType || "fundraiser";

    const handleEdit = (section: EditSection) => {
        if (readOnly) return;
        const baseUrl = `/onboarding/${activeType}`;

        switch (section) {
            case "details":
                setCurrentStep("company");
                setFundraiserCompanySubStep(0);
                router.push(`${baseUrl}/company`);
                break;

            case "address":
                setCurrentStep("company");
                setFundraiserCompanySubStep(1);
                router.push(`${baseUrl}/company`);
                break;

            case "business-profile":
                setCurrentStep("business-profile");
                setBusinessProfileSubStep(0);
                router.push(`${baseUrl}/business-profile`);
                break;

            case "pitch-deck":
                setCurrentStep("business-profile");
                setBusinessProfileSubStep(1);
                router.push(`${baseUrl}/business-profile`);
                break;

            case "representative-details":
                setCurrentStep("representative-kyc");
                setKycSubStep(0);
                router.push(`${baseUrl}/representative-kyc`);
                break;

            case "representative-kyc":
                setCurrentStep("representative-kyc");
                setKycSubStep(1);
                router.push(`${baseUrl}/representative-kyc`);
                break;
        }
    };

    const storeSocialLinks = [
        formData.linkedInUrl,
        formData.xUrl,
        formData.instagramUrl,
        formData.facebookUrl,
    ]
        .filter((item) => item.trim().length > 0)
        .map((item) => item.trim());

    const socialLinks = data?.socialLinks ?? storeSocialLinks;

    const hasPitchDeck =
        data?.hasPitchDeck ??
        hasOnboardingDocument(
            formData.fundraisingDeck,
            formData.fundraisingDeckDocumentPathOrKey
        );

    const hasCacCertificate =
        data?.hasCacCertificate ??
        hasOnboardingDocument(
            formData.cacCertificate,
            formData.cacRegistrationCertificateDocumentPathOrKey
        );

    const hasProductDemo =
        data?.hasProductDemo ??
        (hasOnboardingDocument(
            formData.productDemo,
            formData.productDemoDocumentPathOrKey
        ) ||
            formData.productDemoLink.trim().length > 0);

    const hasGovId =
        data?.hasGovId ??
        hasOnboardingDocument(
            formData.kycData.idFile,
            formData.kycData.idFilePathOrKey
        );

    const hasProofOfAddress =
        data?.hasProofOfAddress ??
        hasOnboardingDocument(
            formData.kycData.addressFile,
            formData.kycData.addressFilePathOrKey
        );

    const govIdTypeLabel = data?.govIdLabel ?? formatIdType(formData.kycData.idType);

    return (
        <div className="flex flex-col gap-6 w-full font-[family-name:var(--font-dm-sans)]">
            {/* 1. Company Registration Information */}
            <ReviewCard
                title={readOnly ? "Company Registration Information" : "Company Detail"}
                sectionId="details"
                readOnly={readOnly}
                onEditClick={readOnly ? undefined : () => handleEdit("details")}
                items={[
                    { label: "Company Legal Name", value: data?.companyName ?? formData.companyName },
                    { label: "Trading/Brand Name", value: data?.brandName ?? formData.brandName },
                    { label: "Registration Type", value: data?.registrationType ?? formData.registrationType },
                    { label: "Registration Number", value: data?.registrationNumber ?? formData.registrationNumber },
                ]}
            />

            {/* 2. Company Address & Contact Information */}
            <ReviewCard
                title={readOnly ? "Company Address & Contact Information" : "Company Address"}
                sectionId="address"
                readOnly={readOnly}
                onEditClick={readOnly ? undefined : () => handleEdit("address")}
                items={[
                    { label: "Date of Registration", value: data?.registrationDate ?? formData.registrationDate },
                    { label: "Company Website", value: (data?.companyWebsite ?? formData.companyWebsite) || "—" },
                    { label: "Business Address", value: data?.businessAddress ?? formData.businessAddress },
                    { label: "Registered Business Address", value: data?.registeredAddress ?? formData.registeredAddress },
                    { label: "Company Email", value: data?.companyEmail ?? formData.companyEmail },
                    { label: "Company Phone", value: data?.companyPhone ?? formData.companyPhone },
                ]}
            />

            {/* 3. Business Profile & Funding Intentions */}
            <ReviewCard
                title="Business Profile & Funding Intentions"
                sectionId="business-profile"
                readOnly={readOnly}
                onEditClick={readOnly ? undefined : () => handleEdit("business-profile")}
                items={[
                    { label: "Business Description", value: data?.businessDescription ?? formData.businessDescription },
                    { label: "Business Sector", value: data?.businessSector ?? formData.businessSector },
                    { label: "Business Size", value: data?.businessSize ?? formData.businessSize },
                    {
                        label: "Proposed Investment Type",
                        value: formatInstrumentType(data?.instrumentType ?? formData.instrumentType),
                    },
                    {
                        label: "Intended Funding Target",
                        value: formatNairaTarget(data?.fundingTarget ?? formData.fundingTarget),
                    },
                    { label: "Investment Rounds", value: data?.investmentRound ?? formData.investmentRound },
                    {
                        label: "Social Media",
                        value: socialLinks.length > 0 ? socialLinks.join(" · ") : "—",
                    },
                ]}
            />

            {/* 4. Pitch Deck & Supporting Materials */}
            <ReviewCard
                title="Pitch Deck & Supporting Materials"
                sectionId="pitch-deck"
                isStatusType
                readOnly={readOnly}
                onEditClick={readOnly ? undefined : () => handleEdit("pitch-deck")}
                items={[
                    {
                        label: "Pitch Deck",
                        value: hasPitchDeck ? "Uploaded" : "Pending",
                    },
                    {
                        label: "CAC Registration Certificate",
                        value: hasCacCertificate ? "Uploaded" : "Pending",
                    },
                    {
                        label: "Product Demo",
                        value: hasProductDemo ? "Uploaded" : "Not provided",
                    },
                ]}
            />

            {/* 5. Account Representative Details */}
            <ReviewCard
                title="Account Representative Details"
                sectionId="representative-details"
                readOnly={readOnly}
                onEditClick={readOnly ? undefined : () => handleEdit("representative-details")}
                items={[
                    { label: "Full Name", value: data?.repFullName ?? formData.repFullName },
                    {
                        label: "Job Title/Role",
                        value: formatSelectLabel(data?.repJobTitle ?? formData.repJobTitle, JOB_TITLE_LABELS),
                    },
                    { label: "Phone Number", value: data?.repPhoneNumber ?? formData.repPhoneNumber },
                    { label: "Email Address", value: data?.repEmail ?? formData.repEmail },
                    {
                        label: "Nationality",
                        value: formatSelectLabel(
                            data?.repNationality ?? formData.repNationality,
                            COUNTRY_OR_NATIONALITY_LABELS
                        ),
                    },
                    {
                        label: "Country of Residence",
                        value: formatSelectLabel(
                            data?.repResidence ?? formData.repResidence,
                            COUNTRY_OR_NATIONALITY_LABELS
                        ),
                    },
                    { label: "Address", value: data?.repAddress ?? formData.repAddress },
                ]}
            />

            {/* 6. KYC Document Submission Status */}
            <ReviewCard
                title="KYC Document Submission Status"
                sectionId="representative-kyc"
                isStatusType
                readOnly={readOnly}
                onEditClick={readOnly ? undefined : () => handleEdit("representative-kyc")}
                items={[
                    {
                        label: "Government-Issued Photo ID",
                        value: hasGovId
                            ? readOnly
                                ? "Uploaded"
                                : `${govIdTypeLabel} · Uploaded`
                            : "Pending",
                    },
                    {
                        label: "Proof of Address",
                        value: hasProofOfAddress ? "Uploaded" : "Pending",
                    },
                ]}
            />
        </div>
    );
}