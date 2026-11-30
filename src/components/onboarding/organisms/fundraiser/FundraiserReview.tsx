"use client"

import React from "react"
import { useParams, useRouter } from "next/navigation"
import { useOnboardingStore } from "@/store/onboardingStore"
import { ReviewCard } from "@/components/onboarding/molecules/ReviewCard"
import { InvestorUserType } from "@/constants/steps"
import { hasOnboardingDocument } from "@/lib/onboarding-file-upload"

type EditSection =
    | "details"
    | "address"
    | "business-profile"
    | "pitch-deck"
    | "representative-details"
    | "representative-kyc";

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

export function FundraiserReview() {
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

    const activeType = (params?.investorUserType as InvestorUserType) || investorUserType || "fundraiser";

    const handleEdit = (section: EditSection) => {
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

    const socialLinks = [
        formData.linkedInUrl,
        formData.xUrl,
        formData.instagramUrl,
        formData.facebookUrl,
    ]
        .filter((item) => item.trim().length > 0)
        .map((item) => item.trim());

    const hasPitchDeck = hasOnboardingDocument(
        formData.fundraisingDeck,
        formData.fundraisingDeckDocumentPathOrKey
    );

    const hasCacCertificate = hasOnboardingDocument(
        formData.cacCertificate,
        formData.cacRegistrationCertificateDocumentPathOrKey
    );

    const hasProductDemo = hasOnboardingDocument(
        formData.productDemo,
        formData.productDemoDocumentPathOrKey
    );

    const hasDemoLink = formData.productDemoLink.trim().length > 0;

    const hasGovId = hasOnboardingDocument(
        formData.kycData.idFile,
        formData.kycData.idFilePathOrKey
    );

    const hasProofOfAddress = hasOnboardingDocument(
        formData.kycData.addressFile,
        formData.kycData.addressFilePathOrKey
    );

    return (
        <div className="flex flex-col gap-6 w-full font-[family-name:var(--font-dm-sans)]">
            {/* 1. Company Detail */}
            <ReviewCard
                title="Company Detail"
                sectionId="details"
                onEditClick={() => handleEdit("details")}
                items={[
                    { label: "Company Legal Name", value: formData.companyName },
                    { label: "Trading/Brand Name", value: formData.brandName },
                    { label: "Registration Type", value: formData.registrationType },
                    { label: "Registration Number", value: formData.registrationNumber },
                ]}
            />

            {/* 2. Company Address */}
            <ReviewCard
                title="Company Address"
                sectionId="address"
                onEditClick={() => handleEdit("address")}
                items={[
                    { label: "Date of Registration", value: formData.registrationDate },
                    { label: "Company Website", value: formData.companyWebsite || "—" },
                    { label: "Business Address", value: formData.businessAddress },
                    { label: "Registered Business Address", value: formData.registeredAddress },
                    { label: "Company email", value: formData.companyEmail },
                    { label: "Company Phone", value: formData.companyPhone },
                ]}
            />

            {/* 3. Business Profile & Funding Intentions */}
            <ReviewCard
                title="Business Profile & Funding Intentions"
                sectionId="business-profile"
                onEditClick={() => handleEdit("business-profile")}
                items={[
                    { label: "Business Description", value: formData.businessDescription },
                    { label: "Business Sector", value: formData.businessSector },
                    { label: "Business Size", value: formData.businessSize },
                    {
                        label: "Proposed Investment Type",
                        value: formatInstrumentType(formData.instrumentType),
                    },
                    {
                        label: "Intended Funding Target",
                        value: formatNairaTarget(formData.fundingTarget),
                    },
                    { label: "Investment Rounds", value: formData.investmentRound },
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
                onEditClick={() => handleEdit("pitch-deck")}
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
                        value: hasProductDemo || hasDemoLink ? "Uploaded" : "Not provided",
                    },
                ]}
            />

            {/* 5. Account Representative Details */}
            <ReviewCard
                title="Account Representative Details"
                sectionId="representative-details"
                onEditClick={() => handleEdit("representative-details")}
                items={[
                    { label: "Full Name", value: formData.repFullName },
                    {
                        label: "Job Title/Role",
                        value: formatSelectLabel(formData.repJobTitle, JOB_TITLE_LABELS),
                    },
                    { label: "Phone Number", value: formData.repPhoneNumber },
                    { label: "Email Address", value: formData.repEmail },
                    {
                        label: "Nationality",
                        value: formatSelectLabel(
                            formData.repNationality,
                            COUNTRY_OR_NATIONALITY_LABELS
                        ),
                    },
                    {
                        label: "Country of Residence",
                        value: formatSelectLabel(
                            formData.repResidence,
                            COUNTRY_OR_NATIONALITY_LABELS
                        ),
                    },
                    { label: "Address", value: formData.repAddress },
                ]}
            />

            {/* 6. KYC Document Submission Status */}
            <ReviewCard
                title="KYC Document Submission Status"
                sectionId="representative-kyc"
                isStatusType
                onEditClick={() => handleEdit("representative-kyc")}
                items={[
                    {
                        label: "Government-Issued Photo ID",
                        value: hasGovId
                            ? `${formatIdType(formData.kycData.idType)} · Uploaded`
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