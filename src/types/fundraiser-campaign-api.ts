export type FundraiserCampaignUpdateStatus = "draft" | "published";

export interface FundraiserCampaignResponse {
  offeringId: number | null;
  offeringSlug: string | null;
  offeringName: string | null;
  status: string | null;
  publicPath: string | null;
}

export type FundraiserCampaignStatus =
  | "Draft"
  | "Submitted"
  | "UnderDueDiligence"
  | "InformationRequested"
  | "Approved"
  | "Live"
  | "Completed"
  | "Rejected";

export interface FundraiserCampaignDraftResponse {
  id: number;
  name: string;
  fundingTarget: number;
  instrumentType: string;
  investmentRound: string | null;
  status: FundraiserCampaignStatus | string;
  createdAt: string;
  nextRoute: string;
  createdNow: boolean;
}

export interface FundraiserCampaignSubmissionResponse {
  id: number;
  name: string;
  status: FundraiserCampaignStatus | string;
  submittedAtUtc: string;
  submissionVersion: number;
}

export interface FundraiserCampaignListItem {
  id: number;
  source: "campaign" | "legacy-offering";
  name: string;
  fundingTarget: number | null;
  instrumentType: string | null;
  investmentRound: string | null;
  status: FundraiserCampaignStatus | string;
  createdAt: string;
  submittedAtUtc: string | null;
  isActive: boolean;
  action: string;
  actionRoute: string;
}

export interface FundraiserCampaignListResponse {
  items: FundraiserCampaignListItem[];
  canCreateCampaign: boolean;
}

export interface FundraiserCampaignSetupResponse {
  campaign: FundraiserCampaignDraftResponse;
  companyName: string | null;
  onboardingFundingTarget: number | null;
  onboardingInstrumentType: string | null;
  onboardingInvestmentRound: string | null;
  fundraiseSummary: string | null;
  campaignDuration: string | null;
  useOfFunds: FundraiserUseOfFundsItem[];
  isComplete: boolean;
  savedAt: string | null;
  nextRoute: string;
  investmentTerms: FundraiserInvestmentTerms;
  investmentTermsComplete: boolean;
  investmentTermsSavedAt: string | null;
  investmentTermsNextRoute: string;
  investorFacingPage: FundraiserInvestorFacingPage | null;
  investorFacingPageComplete: boolean;
  investorFacingPageSavedAt: string | null;
}

export interface FundraiserCampaignPreviewResponse {
  setup: FundraiserCampaignSetupResponse;
  isPrivatePreview: boolean;
  canInvest: boolean;
  missingSections: string[];
}

export interface FundraiserInvestorFacingOverview { companyOfferingHeadline: string | null; problemAndProposedSolution: string | null; evidenceOfDemand: string | null; fundingObjectiveAndProposition: string | null }
export interface FundraiserInvestorFacingHighlights { marketOpportunity: string | null; targetCustomers: string | null; marketSizeAndGrowthPotential: string | null; tractionAndValidation: string | null; existingDebt: string | null; businessModel: string | null; competitiveAdvantage: string | null; proprietaryTechnology: string | null; goToMarketStrategy: string | null }
export interface FundraiserHistoricalFinancialRow { year: string | null; revenue: number | null; grossProfit: number | null; netProfit: number | null }
export interface FundraiserKeyMetric { label: string | null; value: string | null; caption: string | null }
export interface FundraiserFinancialProjection { year: string | null; revenue: number | null; netProfit: number | null }
export interface FundraiserCashRequirements { amountNeeded: number | null; monthlyBurn: number | null; runway: number | null; note: string | null }
export interface FundraiserInvestorFacingRisk { category: string | null; risk: string | null; likelihood: string | null; mitigation: string | null }
export interface FundraiserInvestorFacingTeamMember { name: string | null; role: string | null; bio: string | null; linkedIn: string | null; avatarPath: string | null }
export interface FundraiserInvestorFacingDetails { historicalFinancialPerformance: FundraiserHistoricalFinancialRow[]; keyMetrics: FundraiserKeyMetric[]; financialProjections: FundraiserFinancialProjection[]; keyAssumptions: string[]; cashRequirements: FundraiserCashRequirements | null; risks: FundraiserInvestorFacingRisk[]; managementTeam: FundraiserInvestorFacingTeamMember[]; investorAccessibleDisclosures: string | null }
export interface FundraiserInvestorFacingMedia { pitchVideoReference: string | null; companyPhotoReferences: string[] }
export interface FundraiserInvestorFacingPage { overview: FundraiserInvestorFacingOverview | null; highlights: FundraiserInvestorFacingHighlights | null; details: FundraiserInvestorFacingDetails | null; supportingMedia: FundraiserInvestorFacingMedia | null }
export interface UpdateFundraiserInvestorFacingPageRequest { page: FundraiserInvestorFacingPage }

export interface FundraiserUseOfFundsItem {
  label: string;
  percentage: number;
}

export interface UpdateFundraiserCampaignSetupRequest {
  fundraiseSummary: string;
  campaignDuration: string;
  useOfFunds: FundraiserUseOfFundsItem[];
}

export interface FundraiserInvestmentTerms {
  minimumInvestmentAmount: number | null;
  unitPrice: number | null;
  minimumNomineeInvestment: number | null;
  minimumDirectInvestment: number | null;
  preMoneyValuation: number | null;
  shareClass: string | null;
  totalEquityOffered: number | null;
  percentageEquityOffered: number | null;
  exitStrategy: string | null;
}

export type UpdateFundraiserInvestmentTermsRequest = FundraiserInvestmentTerms;

export interface CreateFundraiserCampaignRequest {
  campaignName: string;
  fundingTarget?: number | null;
  instrumentType?: string | null;
  investmentRound?: string | null;
}

export interface FundraiserCampaignUpdate {
  id: number;
  title: string;
  body: string;
  status: FundraiserCampaignUpdateStatus;
  publishedAt: string | null;
  likeCount: number;
}

export interface FundraiserCampaignUpdatesResponse {
  items: FundraiserCampaignUpdate[];
  page: number;
  pageSize: number;
  totalCount: number;
}

export interface CreateFundraiserCampaignUpdateRequest {
  title: string;
  body: string;
  publish: boolean;
}

export interface UpdateFundraiserCampaignUpdateRequest {
  title?: string;
  body?: string;
  publish?: boolean;
}
