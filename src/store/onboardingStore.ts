import { create } from 'zustand'
import { StepKey, InvestorUserType } from '@/constants/steps'

export type AllowedStepBeforeVerify = "personal" | "email" | "company";

export type QuestionValue = string | number | string[] | { selections: string[]; amount: string } | undefined;

export interface KYCData {
    idType: string;
    idNumber: string;
    idFile: File | null;
    idFilePathOrKey: string | null;
    bvn: string;
    address: string;
    addressFile: File | null;
    addressFilePathOrKey: string | null;
    selfie: File | null;
    selfiePathOrKey: string | null;
    /** True after Dojah widget confirm-selfie succeeds (or hydrated from API). */
    selfieCompleted: boolean;
    incomeDocuments: string[];
    incomeFile: File | null;
    incomeFilePathOrKey: string | null;

    // Corporate Fields
    incorporationCertificate: File | null;
    incorporationCertificatePathOrKey: string | null;
    qiiLicense: File | null;
    qiiLicensePathOrKey: string | null;
    statusReport: File | null;
    statusReportPathOrKey: string | null;
    boardResolution: File | null;
    boardResolutionPathOrKey: string | null;
}

export interface OnboardingFormData {
    // Shared / Personal Details
    firstName: string;
    lastName: string;
    email: string;
    alias: string;
    phone: string;
    dob: string;
    password: string;
    confirmPassword: string;

    // Location Details
    nationality: string;
    residence: string;
    state: string;
    address: string;
    agreed: boolean;

    // Corporate Specific Details
    companyName: string;
    brandName: string;
    registrationType: string;
    registrationNumber: string;
    loginEmail: string;

    // Company Address Fields
    registrationDate: string;
    companyWebsite: string;
    businessAddress: string;
    registeredAddress: string;
    companyPhone: string;
    companyEmail: string;

    // Account Representative Details Fields
    repFullName: string;
    repJobTitle: string;
    repPhoneNumber: string;
    repDob: string;
    repEmail: string;
    repNationality: string;
    repResidence: string;
    repAddress: string;

    // Questionnaire Data
    selectedCategoryId: string | null;
    questionnaireAnswers: Record<string, QuestionValue>;

    // Kyc Data
    kycData: KYCData;

    // Fundraiser Business Profile & Screening Documents (aligned with backend response)
    companyLogo: File | null;
    companyLogoPathOrKey: string | null;
    cacCertificate: File | null;
    cacRegistrationCertificateDocumentPathOrKey: string | null;
    cacRegistrationCertificateDocumentFileName: string | null;
    cacRegistrationCertificateDocumentSizeBytes: number | null;
    cacRegistrationCertificateDocumentUploadedAtUtc: string | null;
    cacRegistrationCertificateDocumentContentType: string | null;
    fundraisingDeck: File | null;
    fundraisingDeckDocumentPathOrKey: string | null;
    productDemo: File | null;
    productDemoDocumentPathOrKey: string | null;
    productDemoDocumentFileName: string | null;
    productDemoDocumentSizeBytes: number | null;
    productDemoDocumentUploadedAtUtc: string | null;
    productDemoDocumentContentType: string | null;
    productDemoLink: string;
    linkedInUrl: string;
    xUrl: string;
    instagramUrl: string;
    facebookUrl: string;
    businessDescription: string;
    businessSector: string;
    instrumentType: string;
    businessSize: string;
    fundingTarget: string;
    investmentRound: string;
}

export interface SubmissionMeta {
    applicationReference?: string | null;
    submittedAt?: string | null;
}

export interface OnboardingState {
    investorUserType: InvestorUserType | null;
    setInvestorUserType: (type: InvestorUserType) => void;
    currentStep: StepKey
    personalSubStep: number
    companySubStep: number
    fundraiserCompanySubStep: number
    businessProfileSubStep: number
    kycSubStep: number
    emailVerified: boolean
    lastAllowedStep: AllowedStepBeforeVerify
    applicationReference: string | null
    submittedAt: string | null
    formData: OnboardingFormData

    setCurrentStep: (step: StepKey) => void
    setPersonalSubStep: (subStep: number) => void
    setCompanySubStep: (subStep: number) => void
    setFundraiserCompanySubStep: (subStep: number) => void
    setBusinessProfileSubStep: (subStep: number) => void
    setKycSubStep: (subStep: number) => void
    setEmailVerified: (verified: boolean) => void
    setLastAllowedStep: (step: AllowedStepBeforeVerify) => void
    setSubmissionMeta: (meta: SubmissionMeta) => void
    updateFormData: (data: Partial<Omit<OnboardingFormData, 'kycData'>> & { kycData?: Partial<KYCData> }) => void
    resetOnboarding: () => void
}

const initialFormData: OnboardingFormData = {
    firstName: "",
    lastName: "",
    email: "",
    alias: "",
    phone: "",
    dob: "",
    agreed: false,
    // Corporate Defaults
    companyName: "",
    brandName: "",
    registrationType: "",
    registrationNumber: "",
    loginEmail: "",
    password: "",
    confirmPassword: "",
    // Company Address Fields
    registrationDate: "",
    companyWebsite: "",
    businessAddress: "",
    registeredAddress: "",
    companyPhone: "",
    companyEmail: "",
    // Account Representative Details Fields
    repFullName: "",
    repJobTitle: "",
    repPhoneNumber: "",
    repDob: "",
    repEmail: "",
    repNationality: "",
    repResidence: "",
    repAddress: "",
    // Location Defaults
    nationality: "",
    residence: "",
    state: "",
    address: "",

    selectedCategoryId: null,
    questionnaireAnswers: {},

    kycData: {
        idType: "",
        idNumber: "",
        idFile: null,
        idFilePathOrKey: null,
        bvn: "",
        address: "",
        addressFile: null,
        addressFilePathOrKey: null,
        selfie: null,
        selfiePathOrKey: null,
        selfieCompleted: false,
        incomeDocuments: [],
        incomeFile: null,
        incomeFilePathOrKey: null,

        incorporationCertificate: null,
        incorporationCertificatePathOrKey: null,
        statusReport: null,
        statusReportPathOrKey: null,
        boardResolution: null,
        boardResolutionPathOrKey: null,
        qiiLicense: null,
        qiiLicensePathOrKey: null,
    },

    // Fundraiser Business Profile & Screening Documents
    companyLogo: null,
    companyLogoPathOrKey: null,
    cacCertificate: null,
    cacRegistrationCertificateDocumentPathOrKey: null,
    cacRegistrationCertificateDocumentFileName: null,
    cacRegistrationCertificateDocumentSizeBytes: null,
    cacRegistrationCertificateDocumentUploadedAtUtc: null,
    cacRegistrationCertificateDocumentContentType: null,
    fundraisingDeck: null,
    fundraisingDeckDocumentPathOrKey: null,
    productDemo: null,
    productDemoDocumentPathOrKey: null,
    productDemoDocumentFileName: null,
    productDemoDocumentSizeBytes: null,
    productDemoDocumentUploadedAtUtc: null,
    productDemoDocumentContentType: null,
    productDemoLink: "",
    linkedInUrl: "",
    xUrl: "",
    instagramUrl: "",
    facebookUrl: "",
    businessDescription: "",
    businessSector: "",
    instrumentType: "",
    businessSize: "",
    fundingTarget: "",
    investmentRound: "",
};

export const useOnboardingStore = create<OnboardingState>((set) => ({
    investorUserType: null,
    setInvestorUserType: (type) => set({ investorUserType: type }),
    currentStep: "personal",
    personalSubStep: 0,
    companySubStep: 0,
    fundraiserCompanySubStep: 0,
    businessProfileSubStep: 0,
    kycSubStep: 0,
    emailVerified: false,
    lastAllowedStep: "personal",
    applicationReference: null,
    submittedAt: null,
    formData: initialFormData,

    setCurrentStep: (step) => set({ currentStep: step }),
    setPersonalSubStep: (subStep) => set({ personalSubStep: subStep }),
    setCompanySubStep: (subStep) => set({ companySubStep: subStep }),
    setFundraiserCompanySubStep: (subStep) => set({ fundraiserCompanySubStep: subStep }),
    setBusinessProfileSubStep: (subStep) => set({ businessProfileSubStep: subStep }),
    setKycSubStep: (subStep) => set({ kycSubStep: subStep }),
    setEmailVerified: (verified) => set({ emailVerified: verified }),
    setLastAllowedStep: (step) => set({ lastAllowedStep: step }),
    setSubmissionMeta: ({ applicationReference, submittedAt }) =>
        set((state) => ({
            applicationReference:
                applicationReference !== undefined ? applicationReference : state.applicationReference,
            submittedAt:
                submittedAt !== undefined ? submittedAt : state.submittedAt,
        })),

    updateFormData: (data) =>
        set((state) => {
            const updatedKycData = data.kycData
                ? { ...state.formData.kycData, ...data.kycData }
                : state.formData.kycData;

            return {
                formData: {
                    ...state.formData,
                    ...data,
                    kycData: updatedKycData
                }
            };
        }),

    resetOnboarding: () =>
        set({
            investorUserType: null,
            currentStep: "personal",
            personalSubStep: 0,
            companySubStep: 0,
            fundraiserCompanySubStep: 0,
            businessProfileSubStep: 0,
            kycSubStep: 0,
            emailVerified: false,
            lastAllowedStep: "personal",
            applicationReference: null,
            submittedAt: null,
            formData: initialFormData,
        }),
}))
