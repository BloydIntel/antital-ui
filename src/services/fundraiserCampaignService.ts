import { request, unwrap } from "@/services/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  CreateFundraiserCampaignUpdateRequest,
  FundraiserCampaignResponse,
  FundraiserCampaignUpdate,
  FundraiserCampaignUpdatesResponse,
  UpdateFundraiserCampaignUpdateRequest,
  CreateFundraiserCampaignRequest,
  FundraiserCampaignDraftResponse,
  FundraiserCampaignListResponse,
  FundraiserCampaignSetupResponse,
  FundraiserCampaignPreviewResponse,
  UpdateFundraiserCampaignSetupRequest,
  UpdateFundraiserInvestmentTermsRequest,
  UpdateFundraiserInvestorFacingPageRequest,
  FundraiserCampaignSubmissionResponse,
} from "@/types/fundraiser-campaign-api";
import { toApiError } from "@/lib/api-error";

const BASE = "/api/fundraisers/me/campaign";
const CAMPAIGNS_BASE = "/api/fundraisers/me/campaigns";

async function createCampaign(
  payload: CreateFundraiserCampaignRequest
): Promise<FundraiserCampaignDraftResponse> {
  try {
    const res = await request.post<ApiResponse<FundraiserCampaignDraftResponse>>(
      CAMPAIGNS_BASE,
      payload
    );
    return unwrap(res.data);
  } catch (error) {
    throw toApiError(error);
  }
}

async function listCampaigns(): Promise<FundraiserCampaignListResponse> {
  try {
    const res = await request.get<ApiResponse<FundraiserCampaignListResponse>>(CAMPAIGNS_BASE);
    return unwrap(res.data);
  } catch (error) {
    throw toApiError(error);
  }
}

async function getCampaignSetup(campaignId: number): Promise<FundraiserCampaignSetupResponse> {
  try {
    const res = await request.get<ApiResponse<FundraiserCampaignSetupResponse>>(
      `${CAMPAIGNS_BASE}/${campaignId}/setup`
    );
    return unwrap(res.data);
  } catch (error) {
    throw toApiError(error);
  }
}

async function getCampaignPreview(campaignId: number): Promise<FundraiserCampaignPreviewResponse> {
  try {
    const res = await request.get<ApiResponse<FundraiserCampaignPreviewResponse>>(
      `${CAMPAIGNS_BASE}/${campaignId}/preview`
    );
    return unwrap(res.data);
  } catch (error) {
    throw toApiError(error);
  }
}

async function updateCampaignSetup(
  campaignId: number,
  payload: UpdateFundraiserCampaignSetupRequest
): Promise<FundraiserCampaignSetupResponse> {
  try {
    const res = await request.patch<ApiResponse<FundraiserCampaignSetupResponse>>(
      `${CAMPAIGNS_BASE}/${campaignId}/setup`,
      payload
    );
    return unwrap(res.data);
  } catch (error) {
    throw toApiError(error);
  }
}

async function updateInvestmentTerms(
  campaignId: number,
  payload: UpdateFundraiserInvestmentTermsRequest
): Promise<FundraiserCampaignSetupResponse> {
  try {
    const res = await request.patch<ApiResponse<FundraiserCampaignSetupResponse>>(
      `${CAMPAIGNS_BASE}/${campaignId}/setup/investment-terms`,
      payload
    );
    return unwrap(res.data);
  } catch (error) {
    throw toApiError(error);
  }
}

async function updateInvestorFacingPage(
  campaignId: number,
  payload: UpdateFundraiserInvestorFacingPageRequest
): Promise<FundraiserCampaignSetupResponse> {
  try {
    const res = await request.patch<ApiResponse<FundraiserCampaignSetupResponse>>(
      `${CAMPAIGNS_BASE}/${campaignId}/setup/investor-facing-page`,
      payload
    );
    return unwrap(res.data);
  } catch (error) {
    throw toApiError(error);
  }
}

async function submitCampaign(campaignId: number): Promise<FundraiserCampaignSubmissionResponse> {
  try {
    const res = await request.post<ApiResponse<FundraiserCampaignSubmissionResponse>>(
      `${CAMPAIGNS_BASE}/${campaignId}/submit`
    );
    return unwrap(res.data);
  } catch (error) {
    throw toApiError(error);
  }
}

async function getCampaign(): Promise<FundraiserCampaignResponse> {
  try {
    const res = await request.get<ApiResponse<FundraiserCampaignResponse>>(BASE);
    return unwrap(res.data);
  } catch (error) {
    throw toApiError(error);
  }
}

async function listUpdates(params?: {
  status?: "all" | "draft" | "published";
  page?: number;
  pageSize?: number;
}): Promise<FundraiserCampaignUpdatesResponse> {
  try {
    const res = await request.get<ApiResponse<FundraiserCampaignUpdatesResponse>>(
      `${BASE}/updates`,
      {
        params: {
          status: params?.status ?? "all",
          page: params?.page ?? 1,
          pageSize: params?.pageSize ?? 20,
        },
      }
    );
    return unwrap(res.data);
  } catch (error) {
    throw toApiError(error);
  }
}

async function createUpdate(
  payload: CreateFundraiserCampaignUpdateRequest
): Promise<FundraiserCampaignUpdate> {
  try {
    const res = await request.post<ApiResponse<FundraiserCampaignUpdate>>(
      `${BASE}/updates`,
      payload
    );
    return unwrap(res.data);
  } catch (error) {
    throw toApiError(error);
  }
}

async function updateUpdate(
  updateId: number,
  payload: UpdateFundraiserCampaignUpdateRequest
): Promise<FundraiserCampaignUpdate> {
  try {
    const res = await request.patch<ApiResponse<FundraiserCampaignUpdate>>(
      `${BASE}/updates/${updateId}`,
      payload
    );
    return unwrap(res.data);
  } catch (error) {
    throw toApiError(error);
  }
}

const fundraiserCampaignService = {
  createCampaign,
  listCampaigns,
  getCampaignSetup,
  getCampaignPreview,
  updateCampaignSetup,
  updateInvestmentTerms,
  updateInvestorFacingPage,
  submitCampaign,
  getCampaign,
  listUpdates,
  createUpdate,
  updateUpdate,
};

export default fundraiserCampaignService;
