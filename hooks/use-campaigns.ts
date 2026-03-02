/**
 * Campaign Management Hook
 * React Query hooks for campaign operations
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client-v2";
import { useAuth } from "./use-auth";
import type {
  Campaign,
  CreateCampaignRequest,
  UpdateCampaignRequest,
} from "@/types/api";

export function useCampaigns() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const {
    data: campaignsResponse,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["campaigns"],
    queryFn: () => api.advertiser.listCampaigns(user?.apiKey || ""),
    enabled:
      !!user?.apiKey && (user.role === "advertiser" || user.role === "admin"),
  });

  const createCampaign = useMutation({
    mutationFn: (data: CreateCampaignRequest) =>
      api.advertiser.createCampaign(user?.apiKey || "", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
    },
  });

  const updateCampaign = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCampaignRequest }) =>
      api.advertiser.updateCampaign(user?.apiKey || "", id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
    },
  });

  return {
    campaigns: campaignsResponse?.campaigns ?? [],
    isLoading,
    error,
    createCampaign,
    updateCampaign,
  };
}

export function useCampaignPerformance(
  campaignId: string,
  startDate: string,
  endDate: string,
) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["campaign-performance", campaignId, startDate, endDate],
    queryFn: () =>
      api.advertiser.getCampaignPerformance(user?.apiKey || "", campaignId, {
        startDate,
        endDate,
      }),
    enabled: !!user?.apiKey && !!campaignId && !!startDate && !!endDate,
  });
}
