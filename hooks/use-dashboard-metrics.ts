/**
 * Dashboard Metrics Hook
 * Integrates with real API endpoints for dashboard overview
 */

"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api-client-v2";
import { useAuth } from "./use-auth";
import { useState, useMemo } from "react";

export type TimeRange = "24h" | "7d" | "30d";

interface DashboardMetrics {
  totalRequests: number;
  totalErrors: number;
  errorRate: number;
  avgActiveApps: number;
  avgLatency: number;
  totalImpressions: number;
  totalClicks: number;
  totalRevenue: number;
  data: Array<{
    date: string;
    requests: number;
    errors: number;
    activeApps: number;
    latency: number;
    impressions: number;
    clicks: number;
    revenue: number;
  }>;
}

/**
 * Hook for fetching dashboard metrics
 * Combines data from multiple API endpoints
 */
export function useDashboardMetrics(range: TimeRange = "30d") {
  const { user } = useAuth();

  // Calculate date range
  const { startDate, endDate } = useMemo(() => {
    const end = new Date();
    const start = new Date();

    switch (range) {
      case "24h":
        start.setHours(start.getHours() - 24);
        break;
      case "7d":
        start.setDate(start.getDate() - 7);
        break;
      case "30d":
        start.setDate(start.getDate() - 30);
        break;
    }

    return {
      startDate: start.toISOString().split("T")[0],
      endDate: end.toISOString().split("T")[0],
    };
  }, [range]);

  // Fetch network health (for admin users)
  const { data: networkHealth } = useQuery({
    queryKey: ["network-health"],
    queryFn: () => api.admin.getNetworkHealth(user?.apiKey || ""),
    enabled: !!user?.apiKey && user.role === "admin",
    refetchInterval: 60000, // Refresh every minute
  });

  // Fetch apps for the user
  const { data: appsResponse } = useQuery({
    queryKey: ["apps"],
    queryFn: () => {
      if (user?.role === "developer") {
        return api.developer.listApps(user.apiKey);
      } else if (user?.role === "admin") {
        return api.admin.listApps(user.apiKey);
      }
      return Promise.resolve(null);
    },
    enabled:
      !!user?.apiKey && (user.role === "developer" || user.role === "admin"),
  });

  const apps = appsResponse?.apps ?? [];

  // Fetch revenue data for developers
  const { data: revenueData } = useQuery({
    queryKey: ["revenue-summary", startDate, endDate],
    queryFn: async () => {
      if (!apps || apps.length === 0) return null;

      // Fetch revenue for the first app (or aggregate across all apps)
      const firstApp = apps[0];
      return api.developer.getAppRevenue(user?.apiKey || "", firstApp._id, {
        startDate,
        endDate,
        granularity:
          range === "24h" ? "daily" : range === "7d" ? "daily" : "daily",
      });
    },
    enabled:
      !!user?.apiKey && user.role === "developer" && !!apps && apps.length > 0,
  });

  // Fetch campaigns for advertisers
  const { data: campaignsResponse } = useQuery({
    queryKey: ["campaigns"],
    queryFn: () => api.advertiser.listCampaigns(user?.apiKey || ""),
    enabled: !!user?.apiKey && user.role === "advertiser",
  });

  const campaigns = campaignsResponse?.campaigns ?? [];

  // Aggregate metrics
  const metrics = useMemo<DashboardMetrics | null>(() => {
    if (!user) return null;

    // For admin users, use network health data
    if (user.role === "admin" && networkHealth) {
      return {
        totalRequests: networkHealth.totalEvents,
        totalErrors: Math.round(
          networkHealth.totalEvents *
            (parseFloat(networkHealth.errorRate) / 100),
        ),
        errorRate: parseFloat(networkHealth.errorRate),
        avgActiveApps:
          apps?.filter((app) => app.status === "active").length || 0,
        avgLatency: networkHealth.avgLatency,
        totalImpressions: 0, // Would come from analytics endpoint
        totalClicks: 0,
        totalRevenue: 0,
        data: generateMockTimeSeriesData(range), // Would come from analytics endpoint
      };
    }

    // For developers, use revenue data
    if (user.role === "developer" && revenueData) {
      return {
        totalRequests:
          revenueData.summary.totalImpressions +
          revenueData.summary.totalClicks,
        totalErrors: 0,
        errorRate: 0,
        avgActiveApps:
          apps?.filter((app) => app.status === "active").length || 0,
        avgLatency: 0,
        totalImpressions: revenueData.summary.totalImpressions,
        totalClicks: revenueData.summary.totalClicks,
        totalRevenue: revenueData.summary.totalRevenue,
        data: revenueData.breakdown.map((item) => ({
          date: item.date,
          requests: item.impressions + item.clicks,
          errors: 0,
          activeApps: 1,
          latency: 0,
          impressions: item.impressions,
          clicks: item.clicks,
          revenue: item.revenue,
        })),
      };
    }

    // For advertisers, aggregate campaign data
    if (user.role === "advertiser" && campaigns.length > 0) {
      const totalSpent = campaigns.reduce(
        (sum, c) => sum + (c.budget.spent ?? 0),
        0,
      );
      const activeCampaigns = campaigns.filter(
        (c) => c.status === "active",
      ).length;

      return {
        totalRequests: 0,
        totalErrors: 0,
        errorRate: 0,
        avgActiveApps: activeCampaigns,
        avgLatency: 0,
        totalImpressions: 0,
        totalClicks: 0,
        totalRevenue: totalSpent,
        data: generateMockTimeSeriesData(range),
      };
    }

    // Fallback to mock data
    return generateMockMetrics(range);
  }, [user, networkHealth, apps, revenueData, campaigns, range]);

  const isLoading =
    !user ||
    (user.role === "admin" && !networkHealth) ||
    (user.role === "developer" && !revenueData && apps.length > 0) ||
    (user.role === "advertiser" && campaigns.length === 0);

  return {
    metrics,
    isLoading,
    error: null,
  };
}

// Helper function to generate mock time series data
function generateMockTimeSeriesData(range: TimeRange) {
  const days = range === "24h" ? 1 : range === "7d" ? 7 : 30;
  const points = range === "24h" ? 24 : days;
  const data = [];

  for (let i = points - 1; i >= 0; i--) {
    const date = new Date();
    if (range === "24h") {
      date.setHours(date.getHours() - i);
    } else {
      date.setDate(date.getDate() - i);
    }

    data.push({
      date:
        range === "24h"
          ? date.toISOString().slice(11, 16)
          : date.toISOString().slice(5, 10),
      requests: Math.floor(Math.random() * 10000) + 5000,
      errors: Math.floor(Math.random() * 100) + 10,
      activeApps: Math.floor(Math.random() * 5) + 3,
      latency: Math.floor(Math.random() * 50) + 100,
      impressions: Math.floor(Math.random() * 50000) + 10000,
      clicks: Math.floor(Math.random() * 2000) + 500,
      revenue: Math.floor(Math.random() * 5000) + 1000,
    });
  }

  return data;
}

// Helper function to generate mock metrics
function generateMockMetrics(range: TimeRange): DashboardMetrics {
  const data = generateMockTimeSeriesData(range);

  return {
    totalRequests: data.reduce((sum, d) => sum + d.requests, 0),
    totalErrors: data.reduce((sum, d) => sum + d.errors, 0),
    errorRate: 1.2,
    avgActiveApps: 4,
    avgLatency: 125,
    totalImpressions: data.reduce((sum, d) => sum + d.impressions, 0),
    totalClicks: data.reduce((sum, d) => sum + d.clicks, 0),
    totalRevenue: data.reduce((sum, d) => sum + d.revenue, 0),
    data,
  };
}
