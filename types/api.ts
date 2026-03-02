// ============================================
// Core / Shared
// ============================================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    message: string;
    code: string;
    statusCode: number;
    details?: any;
  };
}

export interface Pagination {
  total: number;
  page: number;
  pages: number;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

// ============================================
// Auth Types
// ============================================

export interface User {
  id: string;
  _id?: string;
  email: string;
  role: "developer" | "advertiser" | "admin";
  companyName?: string;
  apiKey: string;
  isActive?: boolean;
  createdAt?: string;
  lastLogin?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  role: "developer" | "advertiser" | "admin";
  companyName?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface RegenerateAPIKeyRequest {
  currentPassword: string;
  reason?: string;
}

export interface RegenerateAPIKeyResponse {
  oldKey: string;
  newKey: string;
  regeneratedAt: string;
  message?: string;
}

// ============================================
// App Types (Developer)
// ============================================

export type Platform = "android" | "ios" | "web";
export type AppStatus = "active" | "paused" | "archived";

export interface App {
  _id: string;
  id?: string;
  developerId: string;
  name: string;
  packageName?: string;
  platform: Platform;
  sdkKey: string;
  category?: string;
  status: AppStatus;
  attribution?: {
    enabled: boolean;
    windows: { d1: number; d7: number; d30: number };
  };
  fraud?: {
    enabled: boolean;
    nonceExpirySeconds: number;
  };
  createdAt: string;
  updatedAt?: string;
}

export interface CreateAppRequest {
  name: string;
  platform: Platform;
  packageName?: string;
  category?: string;
}

export interface UpdateAppRequest {
  name?: string;
  status?: AppStatus;
  attribution?: {
    enabled?: boolean;
    windows?: { d1?: number; d7?: number; d30?: number };
  };
}

// ============================================
// Revenue / Health
// ============================================

export interface RevenueBreakdownItem {
  date: string;
  revenue: number;
  impressions: number;
  clicks: number;
  installs: number;
}

export interface RevenueReport {
  appId: string;
  appName: string;
  period: { startDate: string; endDate: string };
  summary: {
    totalRevenue: number;
    totalImpressions: number;
    totalClicks: number;
    totalInstalls: number;
    ctr: number;
    cvr: number;
    ecpm: number;
  };
  breakdown: RevenueBreakdownItem[];
  topCampaigns?: Array<{
    campaignId: string;
    campaignName: string;
    revenue: number;
    installs: number;
  }>;
}

export interface HealthReport {
  appId: string;
  sdkVersion: string;
  status: "healthy" | "warning" | "critical";
  lastSeen: string;
  metrics: {
    requestsLast24h: number;
    errorRate: number;
    avgResponseTime: number;
    activeDevices: number;
  };
  issues?: Array<{
    type: string;
    message: string;
    timestamp: string;
  }>;
}

// ============================================
// Campaign Types (Advertiser)
// ============================================

export type CampaignStatus = "draft" | "active" | "paused" | "completed";
export type PricingModel = "cpm" | "cpc" | "cpi" | "cpa";

export interface Campaign {
  _id: string;
  id?: string;
  advertiserId?: string;
  name: string;
  status: CampaignStatus;
  budget: {
    total: number;
    spent?: number;
    daily?: number;
  };
  pricing: {
    model: PricingModel;
    bid: number;
  };
  targeting?: {
    platforms?: Platform[];
    countries?: string[];
    categories?: string[];
    ageRange?: { min: number; max: number };
  };
  schedule?: {
    startDate: string;
    endDate?: string;
    timezone?: string;
  };
  createdAt?: string;
}

export interface CreateCampaignRequest {
  name: string;
  status?: CampaignStatus;
  budget: { total: number; daily?: number };
  pricing: { model: PricingModel; bid: number };
  targeting?: {
    platforms?: Platform[];
    countries?: string[];
    categories?: string[];
    ageRange?: { min: number; max: number };
  };
  schedule: { startDate: string; endDate?: string; timezone?: string };
}

export interface UpdateCampaignRequest {
  name?: string;
  status?: CampaignStatus;
  budget?: { total?: number; daily?: number };
  pricing?: { model?: PricingModel; bid?: number };
  targeting?: {
    platforms?: Platform[];
    countries?: string[];
    categories?: string[];
    ageRange?: { min?: number; max?: number };
  };
}

export interface CampaignPerformance {
  impressions: number;
  clicks: number;
  installs: number;
  ctr: string;
  cvr: string;
  revenue: number;
  spend: number;
}

// ============================================
// Ad Types
// ============================================

export type AdType =
  | "banner"
  | "interstitial"
  | "rewarded"
  | "native"
  | "video";

export interface Ad {
  _id: string;
  id?: string;
  campaignId: string;
  name: string;
  type: AdType;
  isActive: boolean;
  creative?: {
    title?: string;
    description?: string;
    imageUrl?: string;
    videoUrl?: string;
    ctaText?: string;
    iconUrl?: string;
  };
  clickUrl?: string;
  impressionTrackingUrls?: string[];
  clickTrackingUrls?: string[];
  dimensions?: { width: number; height: number };
  stats?: {
    impressions: number;
    clicks: number;
    conversions: number;
    ctr: number;
  };
}

export interface CreateAdRequest {
  campaignId: string;
  name: string;
  type: AdType;
  clickUrl: string;
  creative?: {
    title?: string;
    description?: string;
    imageUrl?: string;
    videoUrl?: string;
    ctaText?: string;
    iconUrl?: string;
  };
  impressionTrackingUrls?: string[];
  clickTrackingUrls?: string[];
  dimensions?: { width: number; height: number };
  isActive?: boolean;
}

export interface UpdateAdRequest {
  name?: string;
  isActive?: boolean;
  clickUrl?: string;
  creative?: {
    title?: string;
    description?: string;
    ctaText?: string;
  };
}

// ============================================
// Webhook Types
// ============================================

export type WebhookEventType =
  | "impression"
  | "click"
  | "install"
  | "reward"
  | "fraud"
  | "campaign_started"
  | "campaign_ended";

export interface Webhook {
  _id: string;
  id?: string;
  url: string;
  events: WebhookEventType[];
  isActive?: boolean;
  secret?: string;
  createdAt?: string;
}

export interface CreateWebhookRequest {
  url: string;
  events: WebhookEventType[];
  secret?: string;
}

export interface UpdateWebhookRequest {
  url?: string;
  events?: WebhookEventType[];
  isActive?: boolean;
  secret?: string;
}

export interface WebhookMetrics {
  webhookId: string;
  totalDeliveries: number;
  successfulDeliveries: number;
  failedDeliveries: number;
  averageResponseTime: number;
}

// ============================================
// Feature Flags
// ============================================

export interface FeatureFlag {
  _id?: string;
  name: string;
  description?: string;
  enabled: boolean;
  rolloutPercentage?: number;
  conditions?: Record<string, any>;
  createdAt?: string;
}

export interface CreateFlagRequest {
  name: string;
  description?: string;
  enabled?: boolean;
  rolloutPercentage?: number;
  conditions?: Record<string, any>;
}

export interface UpdateFlagRequest {
  description?: string;
  enabled?: boolean;
  rolloutPercentage?: number;
  conditions?: Record<string, any>;
}

// ============================================
// Admin Types
// ============================================

export interface DashboardStats {
  users?: { total: number };
  apps?: { total: number; active: number };
  campaigns?: { total: number; active: number };
  events?: { today: number };
  totalUsers?: number;
  totalApps?: number;
  totalCampaigns?: number;
  totalEvents?: number;
}

export interface NetworkHealth {
  status: string;
  totalEvents: number;
  errorRate: string;
  avgLatency: number;
  metrics?: Record<string, any>;
}

// ============================================
// SDK Types
// ============================================

export interface InitRequest {
  deviceId: string;
  platform: "android" | "ios" | "web";
  osVersion: string;
  deviceModel: string;
  appVersion: string;
  sdkVersion: string;
  advertisingId?: string;
  country?: string;
}

export interface InitResponse {
  sessionId: string;
  config?: { validationNonce?: string };
}

export interface TrackRequest {
  eventType: "impression" | "click" | "install" | "reward";
  deviceId: string;
  sessionId?: string;
  campaignId?: string;
  adId?: string;
  isFirstSession?: boolean;
  rewardType?: string;
  rewardAmount?: number;
  validationNonce?: string;
}

export interface TrackResponse {
  tracked: boolean;
  eventId?: string;
}

export interface AdRequestParams {
  deviceId: string;
  adType: "rewarded" | "interstitial" | "banner";
  platform: "android" | "ios" | "web";
  country: string;
  appId?: string;
}

export interface AdResponse {
  adId: string;
  campaignId: string;
  content?: {
    title?: string;
    description?: string;
    imageUrl?: string;
  };
}

// ============================================
// Job Types
// ============================================

export type JobType =
  | "process_impression"
  | "process_click"
  | "process_install"
  | "generate_report"
  | "send_webhook"
  | "fraud_check";

export type JobStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed"
  | "cancelled";

export interface Job {
  _id: string;
  type: JobType;
  status: JobStatus;
  payload?: any;
  result?: any;
  error?: string;
  createdAt: string;
  updatedAt?: string;
  completedAt?: string;
}

// ============================================
// Audit Logs
// ============================================

export interface AuditLog {
  _id: string;
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  changes?: Record<string, any>;
  ipAddress?: string;
  timestamp: string;
}
