import type { FundraiserScreeningStatus } from "@/types/fundraiser-application";

export type ApiOnboardingStep =
  | "InvestorCategory"
  | "InvestmentProfile"
  | "Kyc"
  | "Review"
  | "Submitted"
  | number;

/** Matches API `OnboardingStatus` (JSON camelCase + numeric enum fallback). */
export type ApiOnboardingStatus =
  | "draft"
  | "submitted"
  | "underReview"
  | "activated"
  | "Draft"
  | "Submitted"
  | "UnderReview"
  | "Activated"
  | number;

export type ApiInvestorCategory =
  | "Retail"
  | "Sophisticated"
  | "HighNetWorth"
  | "QualifiedInstitutionalInvestor"
  | "OtherCorporateInvestor"
  | number
  | null
  | undefined;

export type ApiKycIdType =
  | "NationalIdCard"
  | "InternationalPassport"
  | "DriversLicence"
  | number
  | null
  | undefined;

export interface OnboardingPersonalInfoDto {
  fullName: string;
  email: string;
  preferredName?: string | null;
  phoneNumber: string;
  dateOfBirth: string;
}

export interface OnboardingLocationInfoDto {
  nationality: string;
  countryOfResidence: string;
  stateOfResidence: string;
  residentialAddress: string;
}

export interface OnboardingInvestorProfileDto {
  investorCategory?: ApiInvestorCategory;
}

export interface OnboardingKycDto {
  idType?: ApiKycIdType;
  nin?: string | null;
  bvn?: string | null;
  governmentIdDocumentPathOrKey?: string | null;
  proofOfAddressDocumentPathOrKey?: string | null;
  selfieVerificationPathOrKey?: string | null;
  incomeVerificationPathOrKey?: string | null;
  incomeVerificationDocumentTypesCommaSeparated?: string | null;
  recentStatusReportDocumentPathOrKey?: string | null;
  qiiLicenseEvidenceDocumentPathOrKey?: string | null;
  boardResolutionDocumentPathOrKey?: string | null;
  incorporationCertificateDocumentPathOrKey?: string | null;
  governmentIdCompleted?: boolean;
  proofOfAddressCompleted?: boolean;
  selfieCompleted?: boolean;
  incomeCompleted?: boolean;
}

export interface OnboardingCorporateQiiProfileDto {
  institutionTypesCommaSeparated?: string | null;
  otherInstitutionType?: string | null;
  hasValidQiiRegistrationOrLicense?: boolean | null;
  hasApprovedAlternativeInvestmentMandate?: boolean | null;
  confirmsSecNigeriaQiiCriteria?: boolean | null;
}

export interface OnboardingCorporateOciProfileDto {
  hasBoardResolutionOrInternalMandate?: boolean | null;
  netAssetValueRange?: "Below10Million" | "Range10To50Million" | "Range50To100Million" | "Range100To500Million" | "Above500Million" | null;
  hasFinancialCapacityToWithstandLoss?: boolean | null;
  understandsCrowdfundingHighRiskLoss?: boolean | null;
  hasQualifiedInvestmentProfessionalsAccess?: boolean | null;
}

export interface OnboardingCorporateProfileDto {
  company?: {
    companyLegalName?: string | null;
    tradingBrandName?: string | null;
    registrationType?: string | null;
    registrationNumber?: string | null;
    companyLoginEmail?: string | null;
    cacVerifiedCompanyName?: string | null;
    cacVerifiedRegistrationNumber?: string | null;
    cacVerifiedCompanyType?: string | null;
    cacVerificationStatus?: string | null;
    cacVerifiedAt?: string | null;
    cacIncorporationDate?: string | null;
  } | null;
  address?: {
    dateOfRegistration?: string | null;
    companyWebsite?: string | null;
    businessAddress?: string | null;
    registeredAddress?: string | null;
    companyEmail?: string | null;
    companyPhone?: string | null;
  } | null;
  representative?: {
    representativeFullName?: string | null;
    representativeJobTitle?: string | null;
    representativePhoneNumber?: string | null;
    representativeDateOfBirth?: string | null;
    representativeEmail?: string | null;
    representativeNationality?: string | null;
    representativeCountryOfResidence?: string | null;
    representativeAddress?: string | null;
  } | null;
  qiiProfile?: OnboardingCorporateQiiProfileDto | null;
  ociProfile?: OnboardingCorporateOciProfileDto | null;
}

export interface OnboardingFundRaiserProfileDto {
  company?: {
    companyLegalName?: string | null;
    tradingBrandName?: string | null;
    registrationType?: string | null;
    registrationNumber?: string | null;
    companyLoginEmail?: string | null;
    dateOfRegistration?: string | null;
    companyWebsite?: string | null;
    businessAddress?: string | null;
    registeredAddress?: string | null;
    companyEmail?: string | null;
    companyPhone?: string | null;
    cacVerifiedCompanyName?: string | null;
    cacVerifiedRegistrationNumber?: string | null;
    cacVerifiedCompanyType?: string | null;
    cacVerificationStatus?: string | null;
    cacVerifiedAt?: string | null;
    cacIncorporationDate?: string | null;
  } | null;
  representative?: {
    representativeFullName?: string | null;
    representativeJobTitle?: string | null;
    representativePhoneNumber?: string | null;
    representativeDateOfBirth?: string | null;
    representativeEmail?: string | null;
    representativeNationality?: string | null;
    representativeCountryOfResidence?: string | null;
    representativeAddress?: string | null;
  } | null;
  businessDocuments?: {
    founderAndTeamIntroductionDocumentPathOrKey?: string | null;
    fundraisingDeckDocumentPathOrKey?: string | null;
    investmentMemoDocumentPathOrKey?: string | null;
    termsOfOfferingDocumentPathOrKey?: string | null;
    productDemoDocumentPathOrKey?: string | null;
    productDemoDocumentFileName?: string | null;
    productDemoDocumentSizeBytes?: number | null;
    productDemoDocumentUploadedAtUtc?: string | null;
    productDemoDocumentContentType?: string | null;
    companyLogoPathOrKey?: string | null;
    cacRegistrationCertificateDocumentPathOrKey?: string | null;
    cacRegistrationCertificateDocumentFileName?: string | null;
    cacRegistrationCertificateDocumentSizeBytes?: number | null;
    cacRegistrationCertificateDocumentUploadedAtUtc?: string | null;
    cacRegistrationCertificateDocumentContentType?: string | null;
    productDemoLink?: string | null;
    linkedInUrl?: string | null;
    xUrl?: string | null;
    instagramUrl?: string | null;
    facebookUrl?: string | null;
    businessDescription?: string | null;
    businessSector?: string | null;
    instrumentType?: string | null;
    businessSize?: string | null;
    fundingTarget?: number | null;
    investmentRound?: string | null;
  } | null;
  payment?: {
    paymentMethod?: string | null;
    paymentReference?: string | null;
    paymentStatus?: string | null;
    applicationFeePaid?: boolean | null;
  } | null;
}


export interface OnboardingResponse {
  currentStep: ApiOnboardingStep;
  status?: ApiOnboardingStatus;
  fundraiserScreeningStatus?: FundraiserScreeningStatus | string | null;
  fundraiserApplicationId?: number | null;
  canCreateCampaign?: boolean;
  submittedAt?: string | null;
  applicationReference?: string | null;
  personalInfo?: OnboardingPersonalInfoDto | null;
  locationInfo?: OnboardingLocationInfoDto | null;
  investorProfile?: OnboardingInvestorProfileDto | null;
  kyc?: OnboardingKycDto | null;
  corporateProfile?: OnboardingCorporateProfileDto | null;
  fundRaiserProfile?: OnboardingFundRaiserProfileDto | null;
}

export interface SaveInvestorCategoryPayload {
  investorCategory: Exclude<ApiInvestorCategory, number | null | undefined>;
}

export type ApiNetInvestmentAssetsRange =
  | "Range100_250M"
  | "Range250_500M"
  | "Above500M";

export interface SaveInvestmentProfilePayload {
  investorCategory: Exclude<ApiInvestorCategory, number | null | undefined>;
  // Individual – Retail fields
  highRiskAllocationPast12MonthsPercent: number | null;
  highRiskAllocationNext12MonthsPercent: number | null;
  annualIncomeRange: string | null;
  netInvestmentAssetsValue: number | null;
  canAffordToLoseWithoutAffectingStability: boolean | null;
  understandsCrowdfundingIsHighRisk: boolean | null;
  readRiskDisclosureAndSecRules: boolean | null;
  understandsPastPerformanceNoGuarantee: boolean | null;
  awareOfLimitedLiquidity: boolean | null;
  // Individual – Sophisticated fields
  yearsActivelyInvesting: number | null;
  investmentTypesCommaSeparated: string | null;
  investedInPrivateMarketsBefore: boolean | null;
  awareOfLimitedLiquiditySophisticated: boolean | null;
  confirmCrowdfundingAssessment: boolean | null;
  sourceOfWealthCommaSeparated: string | null;
  sourceOfWealthOther: string | null;
  confirmSecSophisticatedCriteria: boolean | null;
  // Individual – High Net Worth fields
  netAssetsExceed100m: boolean | null;
  netInvestmentAssetsRange: ApiNetInvestmentAssetsRange | null;
  adequateLiquidityForLosses: boolean | null;
  awareOfLimitedLiquidityHni: boolean | null;
  confirmSecHniCriteria: boolean | null;
  // Corporate – QII fields (optional)
  entityType?: string | null;
  entityTypeOther?: string | null;
  hasQiiLicense?: boolean | null;
  hasInvestmentMandate?: boolean | null;
  confirmSecQiiCriteria?: boolean | null;
  // Corporate – OCI fields (optional)
  hasBoardResolutionForInvestment?: boolean | null;
  companyNetAssetValueRange?: string | null;
  canWithstandLoss?: boolean | null;
  corporateUnderstandsCrowdfundingRisk?: boolean | null;
  hasQualifiedInvestmentProfessionals?: boolean | null;
}

export type SaveKycIdType = "NationalIdCard" | "InternationalPassport" | "DriversLicence";

export interface SaveKycPayload {
  idType: SaveKycIdType;
  nin: string | null;
  bvn: string | null;
  governmentIdDocumentPathOrKey: string | null;
  proofOfAddressDocumentPathOrKey: string | null;
  selfieVerificationPathOrKey: string | null;
  incomeVerificationPathOrKey: string | null;
  incomeVerificationDocumentTypesCommaSeparated: string | null;
}

export interface SaveOnboardingRequest {
  step: "InvestorCategory" | "InvestmentProfile" | "Kyc" | "Review";
  investorCategoryPayload: SaveInvestorCategoryPayload | null;
  investmentProfilePayload: SaveInvestmentProfilePayload | null;
  kycPayload: SaveKycPayload | null;
  corporateQiiProfilePayload?: {
    institutionTypes: (
      | "Bank"
      | "AssetManagementCompany"
      | "PensionFundAdministrator"
      | "InsuranceCompany"
      | "VentureCapitalOrPrivateEquityFund"
      | "CorporateFinanceInstitution"
      | "OtherRegulatedInstitution"
    )[];
    otherInstitutionType: string | null;
    hasValidQiiRegistrationOrLicense: boolean | null;
    hasApprovedAlternativeInvestmentMandate: boolean | null;
    confirmsSecNigeriaQiiCriteria: boolean | null;
  } | null;
  corporateCompanyPayload?: {
    companyLegalName: string;
    tradingBrandName: string;
    registrationType: string;
    registrationNumber: string;
    companyLoginEmail: string;
  } | null;
  corporateAddressPayload?: {
    dateOfRegistration: string | null;
    companyWebsite: string | null;
    businessAddress: string | null;
    registeredAddress: string | null;
    companyEmail: string | null;
    companyPhone: string | null;
  } | null;
  corporateRepresentativePayload?: {
    representativeFullName: string;
    representativeJobTitle: string;
    representativePhoneNumber: string;
    representativeDateOfBirth: string | null;
    representativeEmail: string;
    representativeNationality: string;
    representativeCountryOfResidence: string;
    representativeAddress: string;
  } | null;
  fundRaiserCompanyPayload?: {
    companyLegalName: string;
    tradingBrandName: string | null;
    registrationType: string;
    registrationNumber: string;
    companyLoginEmail: string;
    dateOfRegistration: string | null;
    companyWebsite: string | null;
    businessAddress: string;
    registeredAddress: string;
    companyEmail: string;
    companyPhone: string;
  } | null;
  fundRaiserRepresentativePayload?: {
    representativeFullName: string;
    representativeJobTitle: string;
    representativePhoneNumber: string;
    representativeDateOfBirth: string | null;
    representativeEmail: string;
    representativeNationality: string;
    representativeCountryOfResidence: string;
    representativeAddress: string;
  } | null;
  corporateOciProfilePayload?: {
    hasBoardResolutionOrInternalMandate: boolean | null;
    netAssetValueRange: "Below10Million" | "Range10To50Million" | "Range50To100Million" | "Range100To500Million" | "Above500Million" | null;
    hasFinancialCapacityToWithstandLoss: boolean | null;
    understandsCrowdfundingHighRiskLoss: boolean | null;
    hasQualifiedInvestmentProfessionalsAccess: boolean | null;
  } | null;
  corporateQiiDocumentsPayload?: {
    recentStatusReportDocumentPathOrKey: string | null;
    qiiLicenseEvidenceDocumentPathOrKey: string | null;
    boardResolutionDocumentPathOrKey: string | null;
  } | null;
  corporateOciDocumentsPayload?: {
    incorporationCertificateDocumentPathOrKey: string | null;
    recentStatusReportDocumentPathOrKey: string | null;
    boardResolutionDocumentPathOrKey: string | null;
  } | null;
  fundRaiserBusinessDocumentsPayload?: {
    founderAndTeamIntroductionDocumentPathOrKey?: string | null;
    fundraisingDeckDocumentPathOrKey: string | null;
    investmentMemoDocumentPathOrKey?: string | null;
    termsOfOfferingDocumentPathOrKey?: string | null;
    productDemoDocumentPathOrKey: string | null;
    productDemoDocumentFileName?: string | null;
    productDemoDocumentSizeBytes?: number | null;
    productDemoDocumentUploadedAtUtc?: string | null;
    productDemoDocumentContentType?: string | null;
    companyLogoPathOrKey: string | null;
    cacRegistrationCertificateDocumentPathOrKey: string | null;
    cacRegistrationCertificateDocumentFileName?: string | null;
    cacRegistrationCertificateDocumentSizeBytes?: number | null;
    cacRegistrationCertificateDocumentUploadedAtUtc?: string | null;
    cacRegistrationCertificateDocumentContentType?: string | null;
    productDemoLink: string | null;
    linkedInUrl: string | null;
    xUrl: string | null;
    instagramUrl?: string | null;
    facebookUrl?: string | null;
    businessDescription: string | null;
    businessSector: string | null;
    instrumentType: string | null;
    businessSize: string | null;
    fundingTarget: number | null;
    investmentRound: string | null;
  } | null;
  fundRaiserPaymentPayload?: {
    paymentMethod: string;
    paymentReference: string;
    paymentStatus: string;
    applicationFeePaid: boolean;
  } | null;
}
