/**
 * Project Polaris - Complete API Client
 * Integrates all endpoints from FULL_API_INTEGRATION.md
 */

import type {
  ApiResponse,
  User,
  RegisterRequest,
  LoginRequest,
  AuthResponse,
  ChangePasswordRequest,
  RegenerateAPIKeyRequest,
  RegenerateAPIKeyResponse,
  InitRequest,
  InitResponse,
  TrackRequest,
  TrackResponse,
  AdRequestParams,
  AdResponse,
  Campaign,
  CreateCampaignRequest,
  UpdateCampaignRequest,
  CampaignPerformance,
  App,
  CreateAppRequest,
  UpdateAppRequest,
  RevenueReport,
  HealthReport,
  Ad,
  CreateAdRequest,
  UpdateAdRequest,
  Webhook,
  CreateWebhookRequest,
  UpdateWebhookRequest,
  WebhookMetrics,
  FeatureFlag,
  CreateFlagRequest,
  UpdateFlagRequest,
  DashboardStats,
  NetworkHealth,
  Job,
  JobType,
  JobStatus,
  AuditLog,
  PaginationParams,
  Pagination,
} from "@/types/api";

// ============================================
// Configuration
// ============================================

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";

// ============================================
// Error Handling
// ============================================

export class APIError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: any,
  ) {
    super(message);
    this.name = "APIError";
  }
}

// ============================================
// Request Configuration
// ============================================

export interface RequestConfig extends RequestInit {
  token?: string;
  apiKey?: string;
  sdkKey?: string;
  params?: Record<string, string | number | boolean | undefined>;
}

// ============================================
// Core Request Function
// ============================================

async function request<T>(
  endpoint: string,
  config: RequestConfig = {},
): Promise<T> {
  const { token, apiKey, sdkKey, params, headers, ...options } = config;

  // Build URL with query params
  let url = `${API_BASE_URL}${endpoint}`;
  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }

  // Build headers
  const requestHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...(headers as Record<string, string>),
  };

  if (token) {
    requestHeaders["Authorization"] = `Bearer ${token}`;
  }
  if (apiKey) {
    requestHeaders["X-API-Key"] = apiKey;
  }
  if (sdkKey) {
    requestHeaders["X-SDK-Key"] = sdkKey;
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers: requestHeaders,
    });

    const data: ApiResponse<T> = await response.json();

    if (!response.ok || !data.success) {
      throw new APIError(
        response.status,
        data.error?.code || "UNKNOWN_ERROR",
        data.error?.message || "An error occurred",
        data.error?.details,
      );
    }

    return data.data as T;
  } catch (error) {
    if (error instanceof APIError) {
      throw error;
    }
    // Network or parsing error
    throw new APIError(
      0,
      "NETWORK_ERROR",
      error instanceof Error ? error.message : "Network request failed",
    );
  }
}

// ============================================
// Authentication API
// ============================================

export const auth = {
  register: (data: RegisterRequest) =>
    request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (data: LoginRequest) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getProfile: (token: string) => request<{ user: User }>("/auth/me", { token }),

  updateProfile: (token: string, data: { companyName?: string }) =>
    request<{ user: User }>("/auth/profile", {
      method: "PUT",
      token,
      body: JSON.stringify(data),
    }),

  changePassword: (token: string, data: ChangePasswordRequest) =>
    request<{ message: string }>("/auth/change-password", {
      method: "POST",
      token,
      body: JSON.stringify(data),
    }),

  regenerateAPIKey: (apiKey: string, data: RegenerateAPIKeyRequest) =>
    request<RegenerateAPIKeyResponse>("/auth/regenerate-api-key", {
      method: "POST",
      apiKey,
      body: JSON.stringify(data),
    }),

  logout: (token: string) =>
    request<{ message: string }>("/auth/logout", {
      method: "POST",
      token,
    }),
};

// ============================================
// SDK API
// ============================================

export const sdk = {
  init: (sdkKey: string, data: InitRequest) =>
    request<InitResponse>("/v1/init", {
      method: "POST",
      sdkKey,
      body: JSON.stringify(data),
    }),

  track: (sdkKey: string, data: TrackRequest) =>
    request<TrackResponse>("/v1/track", {
      method: "POST",
      sdkKey,
      body: JSON.stringify(data),
    }),

  requestAd: (sdkKey: string, params: AdRequestParams) =>
    request<AdResponse>("/v1/ad-request", {
      sdkKey,
      params: params as unknown as Record<string, string>,
    }),
};

// ============================================
// Admin API
// ============================================

export const admin = {
  // Dashboard
  getDashboard: (apiKey: string) =>
    request<DashboardStats>("/admin/dashboard", { apiKey }),

  // User Management
  listUsers: (
    apiKey: string,
    params?: PaginationParams & { role?: string; isActive?: boolean },
  ) =>
    request<{ users: User[]; pagination: any }>("/admin/users", {
      apiKey,
      params: params as Record<string, string>,
    }),

  createUser: (apiKey: string, data: RegisterRequest) =>
    request<{ user: User }>("/admin/users", {
      method: "POST",
      apiKey,
      body: JSON.stringify(data),
    }),

  updateUser: (apiKey: string, userId: string, data: Partial<User>) =>
    request<{ user: User }>(`/admin/users/${userId}`, {
      method: "PUT",
      apiKey,
      body: JSON.stringify(data),
    }),

  deleteUser: (apiKey: string, userId: string) =>
    request<{ message: string }>(`/admin/users/${userId}`, {
      method: "DELETE",
      apiKey,
    }),

  // App Management
  listApps: (
    apiKey: string,
    params?: PaginationParams & { platform?: string; isActive?: boolean },
  ) =>
    request<{ apps: App[]; pagination: any }>("/admin/apps", {
      apiKey,
      params: params as Record<string, string>,
    }),

  // Campaign Management
  listCampaigns: (
    apiKey: string,
    params?: PaginationParams & { status?: string },
  ) =>
    request<{ campaigns: Campaign[]; pagination: any }>("/admin/campaigns", {
      apiKey,
      params: params as Record<string, string>,
    }),

  // Fraud Reports
  getFraudReports: (
    apiKey: string,
    params?: { startDate?: string; endDate?: string },
  ) =>
    request<{ events: any[] }>("/admin/fraud-reports", {
      apiKey,
      params: params as Record<string, string>,
    }),

  // Network Health
  getNetworkHealth: (apiKey: string) =>
    request<NetworkHealth>("/admin/network-health", { apiKey }),
};

// ============================================
// Advertiser API
// ============================================

export const advertiser = {
  // Campaign Management
  listCampaigns: (apiKey: string) =>
    request<{ campaigns: Campaign[] }>("/advertiser/campaigns", { apiKey }),

  createCampaign: (apiKey: string, data: CreateCampaignRequest) =>
    request<{ campaign: Campaign }>("/advertiser/campaigns", {
      method: "POST",
      apiKey,
      body: JSON.stringify(data),
    }),

  updateCampaign: (
    apiKey: string,
    campaignId: string,
    data: UpdateCampaignRequest,
  ) =>
    request<{ campaign: Campaign }>(`/advertiser/campaigns/${campaignId}`, {
      method: "PUT",
      apiKey,
      body: JSON.stringify(data),
    }),

  getCampaignPerformance: (
    apiKey: string,
    campaignId: string,
    params: { startDate: string; endDate: string },
  ) =>
    request<CampaignPerformance>(
      `/advertiser/campaigns/${campaignId}/performance`,
      {
        apiKey,
        params: params as Record<string, string>,
      },
    ),

  // Ad Creative Management
  createAd: (apiKey: string, data: CreateAdRequest) =>
    request<{ ad: Ad }>("/advertiser/ads", {
      method: "POST",
      apiKey,
      body: JSON.stringify(data),
    }),

  listAds: (apiKey: string, campaignId: string) =>
    request<{ ads: Ad[] }>(`/advertiser/ads/${campaignId}`, { apiKey }),

  updateAd: (apiKey: string, adId: string, data: UpdateAdRequest) =>
    request<{ ad: Ad }>(`/advertiser/ads/${adId}`, {
      method: "PUT",
      apiKey,
      body: JSON.stringify(data),
    }),
};

// ============================================
// Developer API
// ============================================

export const developer = {
  // App Management
  listApps: (
    apiKey: string,
    params?: {
      status?: string;
      platform?: string;
      page?: number;
      limit?: number;
    },
  ) =>
    request<{ apps: App[]; pagination: Pagination }>("/developer/apps", {
      apiKey,
      params: params as Record<string, string>,
    }),

  createApp: (apiKey: string, data: CreateAppRequest) =>
    request<{ app: App }>("/developer/apps", {
      method: "POST",
      apiKey,
      body: JSON.stringify(data),
    }),

  updateApp: (apiKey: string, appId: string, data: UpdateAppRequest) =>
    request<{ app: App }>(`/developer/apps/${appId}`, {
      method: "PUT",
      apiKey,
      body: JSON.stringify(data),
    }),

  getAppRevenue: (
    apiKey: string,
    appId: string,
    params?: { startDate?: string; endDate?: string; granularity?: string },
  ) =>
    request<RevenueReport>(`/developer/apps/${appId}/revenue`, {
      apiKey,
      params: params as Record<string, string>,
    }),

  getAppHealth: (apiKey: string, appId: string) =>
    request<HealthReport>(`/developer/apps/${appId}/health`, { apiKey }),

  regenerateSDKKey: (apiKey: string, appId: string, reason?: string) =>
    request<{ oldKey: string; newKey: string; regeneratedAt: string }>(
      `/developer/apps/${appId}/regenerate-key`,
      {
        method: "POST",
        apiKey,
        body: JSON.stringify({ reason }),
      },
    ),
};

// ============================================
// Webhooks API
// ============================================

export const webhooks = {
  list: (apiKey: string) => request<Webhook[]>("/webhooks", { apiKey }),

  create: (apiKey: string, data: CreateWebhookRequest) =>
    request<{ webhook: Webhook }>("/webhooks", {
      method: "POST",
      apiKey,
      body: JSON.stringify(data),
    }),

  update: (apiKey: string, webhookId: string, data: UpdateWebhookRequest) =>
    request<{ webhook: Webhook }>(`/webhooks/${webhookId}`, {
      method: "PATCH",
      apiKey,
      body: JSON.stringify(data),
    }),

  delete: (apiKey: string, webhookId: string) =>
    request<{ message: string }>(`/webhooks/${webhookId}`, {
      method: "DELETE",
      apiKey,
    }),

  getMetrics: (
    apiKey: string,
    webhookId: string,
    params?: { startDate?: string; endDate?: string },
  ) =>
    request<WebhookMetrics>(`/webhooks/${webhookId}/metrics`, {
      apiKey,
      params: params as Record<string, string>,
    }),

  // Dead Letter Queue
  getDLQ: (
    apiKey: string,
    params?: { status?: string; limit?: number; page?: number },
  ) =>
    request<any[]>("/webhooks/dead-letter-queue", {
      apiKey,
      params: params as Record<string, string>,
    }),

  retryDLQ: (apiKey: string, itemId: string) =>
    request<{ message: string }>(
      `/webhooks/dead-letter-queue/${itemId}/retry`,
      {
        method: "POST",
        apiKey,
      },
    ),

  abandonDLQ: (apiKey: string, itemId: string, notes?: string) =>
    request<{ message: string }>(
      `/webhooks/dead-letter-queue/${itemId}/abandon`,
      {
        method: "PATCH",
        apiKey,
        body: JSON.stringify({ notes }),
      },
    ),
};

// ============================================
// Feature Flags API
// ============================================

export const featureFlags = {
  list: (apiKey: string, params?: { enabled?: boolean }) =>
    request<FeatureFlag[]>("/admin/feature-flags", {
      apiKey,
      params: params as Record<string, string>,
    }),

  create: (apiKey: string, data: CreateFlagRequest) =>
    request<FeatureFlag>("/admin/feature-flags", {
      method: "POST",
      apiKey,
      body: JSON.stringify(data),
    }),

  update: (apiKey: string, key: string, data: UpdateFlagRequest) =>
    request<FeatureFlag>(`/admin/feature-flags/${key}`, {
      method: "PUT",
      apiKey,
      body: JSON.stringify(data),
    }),

  delete: (apiKey: string, key: string) =>
    request<{ message: string }>(`/admin/feature-flags/${key}`, {
      method: "DELETE",
      apiKey,
    }),

  setOverride: (
    apiKey: string,
    key: string,
    appId: string,
    enabled: boolean,
    reason?: string,
  ) =>
    request<{ message: string }>(
      `/admin/feature-flags/${key}/overrides/${appId}`,
      {
        method: "PUT",
        apiKey,
        body: JSON.stringify({ enabled, reason }),
      },
    ),

  removeOverride: (apiKey: string, key: string, appId: string) =>
    request<{ message: string }>(
      `/admin/feature-flags/${key}/overrides/${appId}`,
      {
        method: "DELETE",
        apiKey,
      },
    ),

  getAuditHistory: (
    apiKey: string,
    key: string,
    params?: PaginationParams & { startDate?: string; endDate?: string },
  ) =>
    request<any[]>(`/admin/feature-flags/${key}/audit`, {
      apiKey,
      params: params as Record<string, string>,
    }),

  getRecentChanges: (
    apiKey: string,
    params?: { limit?: number; userId?: string; action?: string },
  ) =>
    request<any[]>("/admin/feature-flags/audit/recent", {
      apiKey,
      params: params as Record<string, string>,
    }),
};

// ============================================
// Health Monitoring API
// ============================================

export const health = {
  getThresholds: (token: string, params?: { appId?: string }) =>
    request<any[]>("/health/thresholds", {
      token,
      params: params as Record<string, string>,
    }),

  setThreshold: (token: string, data: any) =>
    request<any>("/health/thresholds", {
      method: "POST",
      token,
      body: JSON.stringify(data),
    }),

  deleteThreshold: (
    token: string,
    metricType: string,
    params?: { appId?: string },
  ) =>
    request<{ message: string }>(`/health/thresholds/${metricType}`, {
      method: "DELETE",
      token,
      params: params as Record<string, string>,
    }),

  getAlerts: (token: string, params?: any) =>
    request<any[]>("/health/alerts", {
      token,
      params: params as Record<string, string>,
    }),

  resolveAlert: (token: string, alertId: string, resolutionNotes?: string) =>
    request<{ message: string }>(`/health/alerts/${alertId}/resolve`, {
      method: "PATCH",
      token,
      body: JSON.stringify({ resolutionNotes }),
    }),

  runHealthCheck: (token: string, params?: { appId?: string }) =>
    request<{ alertsTriggered: number; alerts: any[] }>("/health/check", {
      method: "POST",
      token,
      params: params as Record<string, string>,
    }),

  getBaselines: (token: string, params?: { appId?: string }) =>
    request<any[]>("/health/baselines", {
      token,
      params: params as Record<string, string>,
    }),

  updateBaseline: (
    token: string,
    data: { metricType: string; appId?: string },
  ) =>
    request<{ message: string }>("/health/baselines/update", {
      method: "POST",
      token,
      body: JSON.stringify(data),
    }),
};

// ============================================
// Fraud Management API
// ============================================

export const fraud = {
  getHistory: (
    apiKey: string,
    deviceId: string,
    params: {
      appId: string;
      limit?: number;
      startDate?: string;
      endDate?: string;
    },
  ) =>
    request<any[]>(`/admin/fraud/history/${deviceId}`, {
      apiKey,
      params: params as unknown as Record<string, string>,
    }),

  getBannedDevices: (
    apiKey: string,
    params: { appId: string; page?: number; limit?: number },
  ) =>
    request<any[]>("/admin/fraud/banned", {
      apiKey,
      params: params as unknown as Record<string, string>,
    }),

  banDevice: (
    apiKey: string,
    deviceId: string,
    data: { appId: string; reason: string; durationDays?: number },
  ) =>
    request<{ message: string }>(`/admin/fraud/ban/${deviceId}`, {
      method: "PUT",
      apiKey,
      body: JSON.stringify(data),
    }),

  unbanDevice: (
    apiKey: string,
    deviceId: string,
    data: { appId: string; reason?: string },
  ) =>
    request<{ message: string }>(`/admin/fraud/ban/${deviceId}`, {
      method: "DELETE",
      apiKey,
      body: JSON.stringify(data),
    }),

  getStatistics: (
    apiKey: string,
    params: { appId: string; startDate?: string; endDate?: string },
  ) =>
    request<any>("/admin/fraud/statistics", {
      apiKey,
      params: params as Record<string, string>,
    }),

  checkBanStatus: (
    apiKey: string,
    deviceId: string,
    params: { appId: string },
  ) =>
    request<any>(`/admin/fraud/check/${deviceId}`, {
      apiKey,
      params: params as Record<string, string>,
    }),
};

// ============================================
// Spend Velocity API
// ============================================

export const velocity = {
  get: (
    apiKey: string,
    campaignId: string,
    params?: { windowType?: string; limit?: number },
  ) =>
    request<any>(`/admin/velocity/${campaignId}`, {
      apiKey,
      params: params as Record<string, string>,
    }),

  getAbnormal: (
    apiKey: string,
    params?: { advertiserId?: string; page?: number; limit?: number },
  ) =>
    request<any[]>("/admin/velocity/abnormal", {
      apiKey,
      params: params as Record<string, string>,
    }),

  getThrottled: (apiKey: string, params?: { advertiserId?: string }) =>
    request<any[]>("/admin/velocity/throttled", {
      apiKey,
      params: params as Record<string, string>,
    }),

  getThrottleStatus: (apiKey: string, campaignId: string) =>
    request<any>(`/admin/velocity/${campaignId}/throttle-status`, { apiKey }),

  throttle: (
    apiKey: string,
    campaignId: string,
    data: { throttleLevel: number; reason: string; durationHours?: number },
  ) =>
    request<{ message: string }>(`/admin/velocity/${campaignId}/throttle`, {
      method: "PUT",
      apiKey,
      body: JSON.stringify(data),
    }),

  unthrottle: (apiKey: string, campaignId: string, reason: string) =>
    request<{ message: string }>(`/admin/velocity/${campaignId}/throttle`, {
      method: "DELETE",
      apiKey,
      body: JSON.stringify({ reason }),
    }),

  getStatistics: (
    apiKey: string,
    campaignId: string,
    params?: { startDate?: string; endDate?: string },
  ) =>
    request<any>(`/admin/velocity/${campaignId}/statistics`, {
      apiKey,
      params: params as Record<string, string>,
    }),

  configure: (apiKey: string, campaignId: string, data: any) =>
    request<{ message: string }>(`/admin/velocity/${campaignId}/configure`, {
      method: "PUT",
      apiKey,
      body: JSON.stringify(data),
    }),
};

// ============================================
// Config Versioning API
// ============================================

export const config = {
  getVersionHistory: (
    apiKey: string,
    entityType: string,
    entityId: string,
    params?: { limit?: number; includeRolledBack?: boolean },
  ) =>
    request<any[]>(`/admin/config/${entityType}/${entityId}/versions`, {
      apiKey,
      params: params as Record<string, string>,
    }),

  getVersion: (apiKey: string, versionId: string) =>
    request<any>(`/admin/config/version/${versionId}`, { apiKey }),

  rollback: (
    apiKey: string,
    entityType: string,
    entityId: string,
    versionId: string,
    reason: string,
  ) =>
    request<{ message: string }>(
      `/admin/config/${entityType}/${entityId}/rollback/${versionId}`,
      {
        method: "POST",
        apiKey,
        body: JSON.stringify({ reason }),
      },
    ),

  compare: (
    apiKey: string,
    params: { versionId1: string; versionId2: string },
  ) =>
    request<any>("/admin/config/compare", {
      apiKey,
      params: params as Record<string, string>,
    }),

  getMyChanges: (
    apiKey: string,
    params?: { limit?: number; entityType?: string },
  ) =>
    request<any[]>("/admin/config/my-changes", {
      apiKey,
      params: params as Record<string, string>,
    }),

  getStatistics: (
    apiKey: string,
    params?: { entityType?: string; startDate?: string; endDate?: string },
  ) =>
    request<any>("/admin/config/statistics", {
      apiKey,
      params: params as Record<string, string>,
    }),
};

// ============================================
// Job Processing API
// ============================================

export const jobs = {
  create: (
    token: string,
    data: {
      type: JobType;
      payload: any;
      priority?: number;
      maxAttempts?: number;
      scheduledAt?: string;
    },
  ) =>
    request<Job>("/jobs", {
      method: "POST",
      token,
      body: JSON.stringify(data),
    }),

  list: (
    token: string,
    params?: {
      type?: JobType;
      status?: JobStatus;
      queueName?: string;
      page?: number;
      limit?: number;
      sort?: string;
    },
  ) =>
    request<{ jobs: Job[]; pagination: any }>("/jobs", {
      token,
      params: params as Record<string, string>,
    }),

  getStatistics: (
    token: string,
    params?: { type?: JobType; queueName?: string },
  ) =>
    request<any>("/jobs/statistics", {
      token,
      params: params as Record<string, string>,
    }),

  getById: (token: string, jobId: string) =>
    request<Job>(`/jobs/${jobId}`, { token }),

  retry: (token: string, jobId: string) =>
    request<{ message: string }>(`/jobs/${jobId}/retry`, {
      method: "POST",
      token,
    }),

  cancel: (token: string, jobId: string) =>
    request<{ message: string }>(`/jobs/${jobId}/cancel`, {
      method: "POST",
      token,
    }),

  cleanup: (
    apiKey: string,
    data?: { daysToKeep?: number; status?: string[] },
  ) =>
    request<{ message: string; deleted: number }>("/jobs/cleanup", {
      method: "POST",
      apiKey,
      body: JSON.stringify(data),
    }),
};

// ============================================
// Audit Logs API
// ============================================

export const auditLogs = {
  search: (apiKey: string, params?: any) =>
    request<{ logs: AuditLog[]; pagination: any }>("/audit-logs", {
      apiKey,
      params: params as Record<string, string>,
    }),

  getTrail: (apiKey: string, entityType: string, entityId: string) =>
    request<AuditLog[]>(`/audit-logs/trail/${entityType}/${entityId}`, {
      apiKey,
    }),

  getUserActivity: (
    apiKey: string,
    userId: string,
    params?: { startDate?: string; endDate?: string; limit?: number },
  ) =>
    request<AuditLog[]>(`/audit-logs/user/${userId}`, {
      apiKey,
      params: params as Record<string, string>,
    }),

  getStatistics: (
    apiKey: string,
    params?: {
      startDate?: string;
      endDate?: string;
      actionType?: string;
      entityType?: string;
    },
  ) =>
    request<any>("/audit-logs/statistics", {
      apiKey,
      params: params as Record<string, string>,
    }),

  getSuspicious: (apiKey: string, params?: { lookbackHours?: number }) =>
    request<any>("/audit-logs/suspicious", {
      apiKey,
      params: params as Record<string, string>,
    }),

  export: (apiKey: string, params?: any) =>
    request<any>("/audit-logs/export", {
      apiKey,
      params: params as Record<string, string>,
    }),

  verifyIntegrity: (apiKey: string, logId: string) =>
    request<{
      auditLogId: string;
      isValid: boolean;
      hash: string;
      timestamp: string;
    }>(`/audit-logs/verify/${logId}`, { apiKey }),

  getComplianceReport: (
    apiKey: string,
    params: { startDate: string; endDate: string },
  ) =>
    request<any>("/audit-logs/compliance-report", {
      apiKey,
      params: params as Record<string, string>,
    }),
};

// ============================================
// Migrations API
// ============================================

export const migrations = {
  getStatus: (apiKey: string) =>
    request<any>("/admin/migrations/status", { apiKey }),

  list: (
    apiKey: string,
    params?: {
      status?: string;
      type?: string;
      page?: number;
      limit?: number;
      sort?: string;
    },
  ) =>
    request<any>("/admin/migrations", {
      apiKey,
      params: params as Record<string, string>,
    }),

  getDetails: (apiKey: string, migrationId: string) =>
    request<any>(`/admin/migrations/${migrationId}`, { apiKey }),

  run: (apiKey: string, dryRun?: boolean) =>
    request<any>("/admin/migrations/run", {
      method: "POST",
      apiKey,
      body: JSON.stringify({ dryRun }),
    }),

  rollback: (
    apiKey: string,
    name: string,
    data?: { reason?: string; dryRun?: boolean },
  ) =>
    request<{ message: string }>(`/admin/migrations/${name}/rollback`, {
      method: "POST",
      apiKey,
      body: JSON.stringify(data),
    }),

  rollbackLast: (
    apiKey: string,
    data?: { count?: number; reason?: string; dryRun?: boolean },
  ) =>
    request<{ message: string }>("/admin/migrations/rollback-last", {
      method: "POST",
      apiKey,
      body: JSON.stringify(data),
    }),

  create: (apiKey: string, data: { description: string; type?: string }) =>
    request<{ filename: string; path: string; version: string }>(
      "/admin/migrations/create",
      {
        method: "POST",
        apiKey,
        body: JSON.stringify(data),
      },
    ),

  verifyIntegrity: (apiKey: string, name: string) =>
    request<{
      valid: boolean;
      message: string;
      storedChecksum: string;
      currentChecksum: string;
    }>(`/admin/migrations/${name}/verify`, { apiKey }),

  getStatistics: (apiKey: string) =>
    request<any>("/admin/migrations/statistics", { apiKey }),
};

// ============================================
// Utility Functions
// ============================================

export async function requestWithRetry<T>(
  endpoint: string,
  config: RequestConfig = {},
  maxRetries = 3,
): Promise<T> {
  let lastError: APIError | null = null;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await request<T>(endpoint, config);
    } catch (error) {
      if (error instanceof APIError && error.statusCode === 429) {
        lastError = error;

        // Exponential backoff
        const retryAfter = error.details?.retryAfter || Math.pow(2, i) * 1000;

        if (i < maxRetries - 1) {
          await new Promise((resolve) => setTimeout(resolve, retryAfter));
          continue;
        }
      }
      throw error;
    }
  }

  throw lastError;
}

// ============================================
// Export Default API Client
// ============================================

export const api = {
  auth,
  sdk,
  admin,
  advertiser,
  developer,
  webhooks,
  featureFlags,
  health,
  fraud,
  velocity,
  config,
  jobs,
  auditLogs,
  migrations,
};

export default api;
