/**
 * App Management Hook
 * React Query hooks for developer app operations
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api-client-v2";
import { useAuth } from "./use-auth";
import type { App, CreateAppRequest, UpdateAppRequest } from "@/types/api";

export function useApps(params?: { status?: string; platform?: string }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const {
    data: appsResponse,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["apps", params],
    queryFn: () => api.developer.listApps(user?.apiKey || "", params),
    enabled:
      !!user?.apiKey && (user.role === "developer" || user.role === "admin"),
  });

  const createApp = useMutation({
    mutationFn: (data: CreateAppRequest) =>
      api.developer.createApp(user?.apiKey || "", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["apps"] });
    },
  });

  const updateApp = useMutation({
    mutationFn: ({ appId, data }: { appId: string; data: UpdateAppRequest }) =>
      api.developer.updateApp(user?.apiKey || "", appId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["apps"] });
    },
  });

  const regenerateSDKKey = useMutation({
    mutationFn: ({ appId, reason }: { appId: string; reason?: string }) =>
      api.developer.regenerateSDKKey(user?.apiKey || "", appId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["apps"] });
    },
  });

  return {
    apps: appsResponse?.apps ?? [],
    pagination: appsResponse?.pagination,
    isLoading,
    error,
    createApp,
    updateApp,
    regenerateSDKKey,
  };
}

export function useAppRevenue(
  appId: string,
  params?: { startDate?: string; endDate?: string; granularity?: string },
) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["app-revenue", appId, params],
    queryFn: () =>
      api.developer.getAppRevenue(user?.apiKey || "", appId, params),
    enabled: !!user?.apiKey && !!appId,
  });
}

export function useAppHealth(appId: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["app-health", appId],
    queryFn: () => api.developer.getAppHealth(user?.apiKey || "", appId),
    enabled: !!user?.apiKey && !!appId,
    refetchInterval: 60000, // Refresh every minute
  });
}
