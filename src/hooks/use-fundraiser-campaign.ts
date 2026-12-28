import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CACHE_KEY_FUNDRAISER_CAMPAIGN,
  CACHE_KEY_FUNDRAISER_CAMPAIGN_UPDATES,
} from "@/constants";
import fundraiserCampaignService from "@/services/fundraiserCampaignService";
import type { CreateFundraiserCampaignUpdateRequest } from "@/types/fundraiser-campaign-api";
import { showApiErrorToast } from "@/lib/error-feedback";
import { toast } from "sonner";
import type { CreateFundraiserCampaignRequest } from "@/types/fundraiser-campaign-api";
import type { UpdateFundraiserCampaignSetupRequest } from "@/types/fundraiser-campaign-api";
import type { UpdateFundraiserInvestmentTermsRequest } from "@/types/fundraiser-campaign-api";
import type { UpdateFundraiserInvestorFacingPageRequest } from "@/types/fundraiser-campaign-api";

export function useFundraiserCampaigns() {
  return useQuery({
    queryKey: ["fundraiser-campaigns"],
    queryFn: () => fundraiserCampaignService.listCampaigns(),
  });
}

export function useCreateFundraiserCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateFundraiserCampaignRequest) =>
      fundraiserCampaignService.createCampaign(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fundraiser-campaigns"] });
    },
  });
}

export function useFundraiserCampaignSetup(campaignId: number) {
  return useQuery({
    queryKey: ["fundraiser-campaign-setup", campaignId],
    queryFn: () => fundraiserCampaignService.getCampaignSetup(campaignId),
    enabled: campaignId > 0,
  });
}

export function useFundraiserCampaignPreview(campaignId: number) {
  return useQuery({
    queryKey: ["fundraiser-campaign-preview", campaignId],
    queryFn: () => fundraiserCampaignService.getCampaignPreview(campaignId),
    enabled: campaignId > 0,
  });
}

export function useUpdateFundraiserCampaignSetup(campaignId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateFundraiserCampaignSetupRequest) =>
      fundraiserCampaignService.updateCampaignSetup(campaignId, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(["fundraiser-campaign-setup", campaignId], data);
    },
    onError: (error) => {
      showApiErrorToast(error, "Unable to save campaign setup.");
    },
  });
}

export function useUpdateFundraiserInvestmentTerms(campaignId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateFundraiserInvestmentTermsRequest) =>
      fundraiserCampaignService.updateInvestmentTerms(campaignId, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(["fundraiser-campaign-setup", campaignId], data);
    },
    onError: (error) => {
      showApiErrorToast(error, "Unable to save investment terms.");
    },
  });
}

export function useUpdateFundraiserInvestorFacingPage(campaignId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateFundraiserInvestorFacingPageRequest) =>
      fundraiserCampaignService.updateInvestorFacingPage(campaignId, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(["fundraiser-campaign-setup", campaignId], data);
    },
    onError: (error) => {
      showApiErrorToast(error, "Unable to save the Investor-Facing Page.");
    },
  });
}

export function useSubmitFundraiserCampaign(campaignId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => fundraiserCampaignService.submitCampaign(campaignId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fundraiser-campaign-setup", campaignId] });
      queryClient.invalidateQueries({ queryKey: ["fundraiser-campaigns"] });
    },
  });
}

export function useFundraiserCampaign(enabled = true) {
  return useQuery({
    queryKey: CACHE_KEY_FUNDRAISER_CAMPAIGN,
    queryFn: () => fundraiserCampaignService.getCampaign(),
    enabled,
  });
}

export function useFundraiserCampaignUpdates(
  status: "all" | "draft" | "published" = "all",
  enabled = true
) {
  return useQuery({
    queryKey: [...CACHE_KEY_FUNDRAISER_CAMPAIGN_UPDATES, status],
    queryFn: () => fundraiserCampaignService.listUpdates({ status }),
    enabled,
  });
}

export function useCreateFundraiserCampaignUpdate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateFundraiserCampaignUpdateRequest) =>
      fundraiserCampaignService.createUpdate(payload),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: CACHE_KEY_FUNDRAISER_CAMPAIGN_UPDATES });
      toast.success(data.status === "published" ? "Update published" : "Draft saved");
    },
    onError: (error) => {
      showApiErrorToast(error, "Unable to save campaign update.");
    },
  });
}
