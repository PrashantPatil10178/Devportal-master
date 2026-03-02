# Project Polaris AdTech Platform - Complete API Integration Guide

**Version:** 1.0.0  
**Base URL:** `http://localhost:3000/api` (Development)  
**Documentation:** `/api/docs` (Swagger UI)

---

## Table of Contents

1. [Authentication](#authentication)
2. [SDK Endpoints](#sdk-endpoints)
3. [Admin Portal](#admin-portal)
4. [Advertiser Portal](#advertiser-portal)
5. [Developer Portal](#developer-portal)
6. [Webhooks](#webhooks)
7. [Feature Flags](#feature-flags)
8. [Health Monitoring](#health-monitoring)
9. [Fraud Management](#fraud-management)
10. [Spend Velocity](#spend-velocity)
11. [Config Versioning](#config-versioning)
12. [Job Processing](#job-processing)
13. [Audit Logs](#audit-logs)
14. [Migrations](#migrations)
15. [TypeScript Types](#typescript-types)
16. [Error Handling](#error-handling)
17. [Rate Limiting](#rate-limiting)

---

## Authentication

### Authentication Methods

The API supports three authentication methods:

1. **JWT Bearer Token** - For dashboard/portal access
2. **API Key** - For admin/advertiser/developer backend integration
3. **SDK Key** - For mobile/web SDK integration

### Register New User

**Endpoint:** `POST /api/auth/register`  
**Auth:** None (Public)  
**Rate Limit:** 5 requests per 15 minutes per IP

```typescript
interface RegisterRequest {
  email: string;
  password: string; // Minimum 8 characters
  role: 'developer' | 'advertiser';
  companyName?: string;
}

interface RegisterResponse {
  success: true;
  data: {
    user: {
      id: string;
      email: string;
      role: string;
      companyName?: string;
      apiKey: string; // SAVE THIS - Only shown once
    };
    token: string; // JWT token
    message: string;
  };
}
```

**Example:**

```typescript
const response = await fetch('http://localhost:3000/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'dev@example.com',
    password: 'SecurePass123!',
    role: 'developer',
    companyName: 'Gaming Studio'
  })
});

const data: RegisterResponse = await response.json();
// Store data.data.token in localStorage/cookies
// Store data.data.apiKey securely (backend only)
```

### Login

**Endpoint:** `POST /api/auth/login`  
**Auth:** None (Public)

```typescript
interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  success: true;
  data: {
    user: {
      id: string;
      email: string;
      role: string;
      companyName?: string;
      apiKey: string;
      lastLogin: string;
    };
    token: string; // JWT token
  };
}
```

**Example:**

```typescript
const response = await fetch('http://localhost:3000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'dev@example.com',
    password: 'SecurePass123!'
  })
});

const data: LoginResponse = await response.json();
```

### Get Current User Profile

**Endpoint:** `GET /api/auth/me`  
**Auth:** Bearer Token (JWT)

```typescript
interface ProfileResponse {
  success: true;
  data: {
    user: {
      id: string;
      email: string;
      role: string;
      companyName?: string;
      apiKey: string;
      isActive: boolean;
      createdAt: string;
      lastLogin: string;
    };
  };
}
```

**Example:**

```typescript
const response = await fetch('http://localhost:3000/api/auth/me', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

### Update Profile

**Endpoint:** `PUT /api/auth/profile`  
**Auth:** Bearer Token

```typescript
interface UpdateProfileRequest {
  companyName?: string;
}
```

### Change Password

**Endpoint:** `POST /api/auth/change-password`  
**Auth:** Bearer Token

```typescript
interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string; // Minimum 8 characters
}
```

### Regenerate API Key

**Endpoint:** `POST /api/auth/regenerate-api-key`  
**Auth:** Bearer Token

```typescript
interface RegenerateAPIKeyRequest {
  currentPassword: string;
  reason?: string;
}

interface RegenerateAPIKeyResponse {
  success: true;
  data: {
    oldKey: string; // Partial old key (for reference)
    newKey: string; // New API key - SAVE THIS
    regeneratedAt: string;
    message: string;
  };
}
```

### Logout

**Endpoint:** `POST /api/auth/logout`  
**Auth:** Bearer Token

```typescript
// Client should remove JWT token from storage
localStorage.removeItem('token');
```

---

## SDK Endpoints

**Base Path:** `/api/v1`  
**Auth:** SDK Key (Header: `X-SDK-Key`)  
**Rate Limit:** 1000 requests per minute per SDK key

### Initialize SDK Session

**Endpoint:** `POST /api/v1/init`  
**Auth:** SDK Key

```typescript
interface InitRequest {
  deviceId: string;
  platform: 'ios' | 'android' | 'web';
  osVersion?: string;
  deviceModel?: string;
  appVersion?: string;
  sdkVersion?: string;
  advertisingId?: string;
  country?: string; // ISO 3166-1 alpha-2
  metadata?: Record<string, any>;
}

interface InitResponse {
  success: true;
  data: {
    sessionId: string;
    config: {
      sessionId: string;
      validationNonce: string; // Use for reward validation
      attribution: {
        enabled: boolean;
        windows: {
          d1: number; // Hours
          d7: number;
          d30: number;
        };
      };
      fraud: {
        enabled: boolean;
        nonceExpirySeconds: number;
      };
      features: Record<string, any>;
      sdkSettings: Record<string, any>;
    };
    timestamp: string;
  };
}
```

**Example:**

```typescript
const response = await fetch('http://localhost:3000/api/v1/init', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-SDK-Key': sdkKey
  },
  body: JSON.stringify({
    deviceId: 'device-abc123',
    platform: 'android',
    osVersion: '13',
    deviceModel: 'Pixel 7',
    appVersion: '1.0.0',
    sdkVersion: '2.1.0',
    country: 'US'
  })
});
```

### Track Events

**Endpoint:** `POST /api/v1/track`  
**Auth:** SDK Key

```typescript
type EventType = 'impression' | 'click' | 'install' | 'session' | 'reward' | 'conversion';

interface TrackRequest {
  eventType: EventType;
  deviceId: string;
  campaignId?: string; // Required for impression/click
  adId?: string; // Required for impression/click
  sessionId?: string;
  sessionDuration?: number; // Seconds
  isFirstSession?: boolean;
  rewardType?: string; // For reward events
  rewardAmount?: number; // For reward events
  validationNonce?: string; // Required for reward events
  revenue?: number; // For conversion events
  metadata?: Record<string, any>;
}

interface TrackResponse {
  success: true;
  data: {
    eventId: string;
    timestamp: string;
    fraud?: {
      isValid: boolean;
      riskScore: number; // 0-100
    };
    attribution?: {
      campaignId: string;
      window: 'd1' | 'd7' | 'd30';
    };
    reward?: {
      validated: boolean;
      rewardType: string;
      rewardAmount: number;
    };
  };
}
```

**Examples:**

```typescript
// Track impression
await fetch('http://localhost:3000/api/v1/track', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-SDK-Key': sdkKey
  },
  body: JSON.stringify({
    eventType: 'impression',
    deviceId: 'device-abc123',
    campaignId: 'campaign-123',
    adId: 'ad-456',
    sessionId: 'session_123_abc'
  })
});

// Track reward
await fetch('http://localhost:3000/api/v1/track', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-SDK-Key': sdkKey
  },
  body: JSON.stringify({
    eventType: 'reward',
    deviceId: 'device-abc123',
    rewardType: 'coins',
    rewardAmount: 100,
    validationNonce: 'nonce-from-init'
  })
});
```

### Request Ad

**Endpoint:** `GET /api/v1/ad-request`  
**Auth:** SDK Key

```typescript
interface AdRequestParams {
  deviceId: string;
  adType?: 'banner' | 'interstitial' | 'rewarded' | 'native' | 'video';
  platform?: 'ios' | 'android' | 'web';
  country?: string; // ISO 3166-1 alpha-2
  category?: string;
}

interface AdResponse {
  success: true;
  data: {
    adAvailable: boolean;
    ad?: {
      adId: string;
      campaignId: string;
      type: 'banner' | 'interstitial' | 'rewarded' | 'native' | 'video';
      creative: {
        title?: string;
        description?: string;
        imageUrl?: string;
        videoUrl?: string;
        ctaText?: string;
        iconUrl?: string;
      };
      clickUrl: string;
      impressionId: string; // Auto-tracked
      pricing: {
        model: 'cpm' | 'cpc' | 'cpi' | 'cpa';
        value: number;
      };
      tracking: {
        impressionUrls: string[];
        clickUrls: string[];
      };
    };
    metadata?: Record<string, any>;
    message?: string; // When no ad available
  };
}
```

**Example:**

```typescript
const params = new URLSearchParams({
  deviceId: 'device-abc123',
  adType: 'rewarded',
  platform: 'android',
  country: 'US'
});

const response = await fetch(`http://localhost:3000/api/v1/ad-request?${params}`, {
  headers: {
    'X-SDK-Key': sdkKey
  }
});

const data: AdResponse = await response.json();

if (data.data.adAvailable && data.data.ad) {
  // Display ad
  console.log('Ad:', data.data.ad);
} else {
  console.log('No ad available:', data.data.message);
}
```

---

## Admin Portal

**Base Path:** `/api/admin`  
**Auth:** API Key (Header: `X-API-Key`) + Admin Role  
**Rate Limit:** 100 requests per minute

### Dashboard Statistics

**Endpoint:** `GET /api/admin/dashboard`

```typescript
interface DashboardStats {
  success: true;
  data: {
    users: { total: number };
    apps: { total: number; active: number };
    campaigns: { total: number; active: number };
    events: { today: number };
  };
}
```

### User Management

#### List Users

**Endpoint:** `GET /api/admin/users`

```typescript
interface ListUsersParams {
  role?: 'developer' | 'advertiser' | 'admin';
  isActive?: 'true' | 'false';
  page?: number; // Default: 1
  limit?: number; // Default: 20, Max: 100
}

interface User {
  _id: string;
  email: string;
  role: 'developer' | 'advertiser' | 'admin';
  companyName?: string;
  isActive: boolean;
  createdAt: string;
  lastLogin?: string;
}

interface ListUsersResponse {
  success: true;
  data: {
    users: User[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}
```

#### Create User

**Endpoint:** `POST /api/admin/users`

```typescript
interface CreateUserRequest {
  email: string;
  password: string; // Min 8 chars
  role: 'developer' | 'advertiser' | 'admin';
  companyName?: string;
}
```

#### Update User

**Endpoint:** `PUT /api/admin/users/:id`

```typescript
interface UpdateUserRequest {
  email?: string;
  companyName?: string;
  isActive?: boolean;
  role?: 'developer' | 'advertiser' | 'admin';
}
```

#### Delete User

**Endpoint:** `DELETE /api/admin/users/:id`

### App Management

**Endpoint:** `GET /api/admin/apps`

```typescript
interface ListAppsParams {
  platform?: 'ios' | 'android' | 'web';
  isActive?: 'true' | 'false';
  page?: number;
  limit?: number;
}
```

### Campaign Management

**Endpoint:** `GET /api/admin/campaigns`

```typescript
interface ListCampaignsParams {
  status?: 'draft' | 'active' | 'paused' | 'completed' | 'archived';
  page?: number;
  limit?: number;
}
```

### Fraud Reports

**Endpoint:** `GET /api/admin/fraud-reports`

```typescript
interface FraudReportsParams {
  startDate?: string; // ISO 8601
  endDate?: string;
}

interface FraudEvent {
  _id: string;
  eventType: string;
  deviceInfo: {
    deviceId: string;
    platform: string;
  };
  fraudFlags: {
    isSuspicious: boolean;
    flags: string[]; // e.g., ['rapid_clicks', 'invalid_nonce']
    riskScore: number; // 0-100
  };
  appId: {
    name: string;
  };
  timestamp: string;
}
```

### Network Health

**Endpoint:** `GET /api/admin/network-health`

```typescript
interface NetworkHealth {
  success: true;
  data: {
    totalEvents: number; // Last 24 hours
    errorRate: string; // Percentage
    avgLatency: number; // Milliseconds
    status: 'healthy' | 'degraded';
    timestamp: string;
  };
}
```

---

## Advertiser Portal

**Base Path:** `/api/advertiser`  
**Auth:** API Key + Advertiser/Admin Role

### Campaign Management

#### List Campaigns

**Endpoint:** `GET /api/advertiser/campaigns`

```typescript
interface Campaign {
  _id: string;
  advertiserId: string;
  name: string;
  status: 'draft' | 'active' | 'paused' | 'completed' | 'archived';
  budget: {
    total: number;
    spent: number;
    daily?: number;
  };
  pricing: {
    model: 'cpm' | 'cpc' | 'cpi' | 'cpa';
    bid: number;
  };
  targeting: {
    platforms?: ('ios' | 'android' | 'web')[];
    countries?: string[];
    categories?: string[];
    ageRange?: { min: number; max: number };
  };
  schedule: {
    startDate: string;
    endDate?: string;
    timezone?: string;
  };
  createdAt: string;
  updatedAt: string;
}
```

#### Create Campaign

**Endpoint:** `POST /api/advertiser/campaigns`

```typescript
interface CreateCampaignRequest {
  name: string;
  status?: 'draft' | 'active' | 'paused';
  budget: {
    total: number;
    daily?: number;
  };
  pricing: {
    model: 'cpm' | 'cpc' | 'cpi' | 'cpa';
    bid: number;
  };
  targeting?: {
    platforms?: ('ios' | 'android' | 'web')[];
    countries?: string[];
    categories?: string[];
    ageRange?: { min: number; max: number };
  };
  schedule: {
    startDate: string; // ISO 8601
    endDate?: string;
    timezone?: string;
  };
}
```

#### Update Campaign

**Endpoint:** `PUT /api/advertiser/campaigns/:id`

```typescript
interface UpdateCampaignRequest {
  name?: string;
  status?: 'draft' | 'active' | 'paused' | 'completed' | 'archived';
  budget?: {
    total?: number;
    daily?: number;
  };
  pricing?: {
    model?: 'cpm' | 'cpc' | 'cpi' | 'cpa';
    bid?: number;
  };
  targeting?: Campaign['targeting'];
  schedule?: Campaign['schedule'];
}
```

#### Get Campaign Performance

**Endpoint:** `GET /api/advertiser/campaigns/:id/performance`

```typescript
interface CampaignPerformanceParams {
  startDate: string; // Required, ISO 8601
  endDate: string; // Required
}

interface CampaignPerformance {
  success: true;
  data: {
    impressions: number;
    clicks: number;
    installs: number;
    ctr: string; // Percentage
    cvr: string; // Percentage
    revenue: number;
    spend: number;
  };
}
```

### Ad Creative Management

#### Create Ad

**Endpoint:** `POST /api/advertiser/ads`

```typescript
interface CreateAdRequest {
  campaignId: string;
  name: string;
  type: 'banner' | 'interstitial' | 'rewarded' | 'native' | 'video';
  creative: {
    title?: string;
    description?: string;
    imageUrl?: string;
    videoUrl?: string;
    ctaText?: string;
    iconUrl?: string;
  };
  clickUrl: string;
  impressionTrackingUrls?: string[];
  clickTrackingUrls?: string[];
  dimensions?: {
    width: number;
    height: number;
  };
  isActive?: boolean;
}
```

#### List Ads for Campaign

**Endpoint:** `GET /api/advertiser/ads/:campaignId`

```typescript
interface Ad {
  _id: string;
  campaignId: string;
  name: string;
  type: 'banner' | 'interstitial' | 'rewarded' | 'native' | 'video';
  creative: CreateAdRequest['creative'];
  clickUrl: string;
  impressionTrackingUrls: string[];
  clickTrackingUrls: string[];
  dimensions?: { width: number; height: number };
  isActive: boolean;
  stats: {
    impressions: number;
    clicks: number;
    conversions: number;
    ctr: number;
  };
  createdAt: string;
  updatedAt: string;
}
```

#### Update Ad

**Endpoint:** `PUT /api/advertiser/ads/:id`

```typescript
interface UpdateAdRequest {
  name?: string;
  creative?: Partial<CreateAdRequest['creative']>;
  clickUrl?: string;
  isActive?: boolean;
}
```

---

## Developer Portal

**Base Path:** `/api/developer`  
**Auth:** API Key + Developer/Admin Role

### App Management

#### List Apps

**Endpoint:** `GET /api/developer/apps`

```typescript
interface ListAppsParams {
  status?: 'active' | 'paused' | 'archived';
  platform?: 'android' | 'ios' | 'web';
  page?: number;
  limit?: number;
}

interface App {
  _id: string;
  developerId: string;
  name: string;
  packageName?: string;
  platform: 'android' | 'ios' | 'web';
  sdkKey: string;
  category?: string;
  status: 'active' | 'paused' | 'archived';
  waterfallPriority: Array<{
    campaignId: string;
    priority: number;
    floor: number;
  }>;
  attribution: {
    enabled: boolean;
    windows: {
      d1: number;
      d7: number;
      d30: number;
    };
  };
  fraud: {
    enabled: boolean;
    nonceExpirySeconds: number;
  };
  createdAt: string;
  updatedAt: string;
}
```

#### Create App

**Endpoint:** `POST /api/developer/apps`

```typescript
interface CreateAppRequest {
  name: string;
  packageName?: string;
  platform: 'android' | 'ios' | 'web';
  category?: string;
}

interface CreateAppResponse {
  success: true;
  data: {
    app: App; // Includes auto-generated sdkKey
  };
}
```

#### Update App

**Endpoint:** `PUT /api/developer/apps/:id`

```typescript
interface UpdateAppRequest {
  name?: string;
  status?: 'active' | 'paused' | 'archived';
  attribution?: {
    enabled?: boolean;
    windows?: {
      d1?: number;
      d7?: number;
      d30?: number;
    };
  };
}
```

#### Get App Revenue

**Endpoint:** `GET /api/developer/apps/:id/revenue`

```typescript
interface AppRevenueParams {
  startDate?: string; // YYYY-MM-DD
  endDate?: string;
  granularity?: 'daily' | 'weekly' | 'monthly';
}

interface RevenueReport {
  success: true;
  data: {
    appId: string;
    appName: string;
    period: {
      startDate: string;
      endDate: string;
    };
    summary: {
      totalRevenue: number;
      totalImpressions: number;
      totalClicks: number;
      totalInstalls: number;
      ctr: number; // Percentage
      cvr: number; // Percentage
      ecpm: number; // Effective CPM
    };
    breakdown: Array<{
      date: string;
      revenue: number;
      impressions: number;
      clicks: number;
      installs: number;
    }>;
    topCampaigns: Array<{
      campaignId: string;
      campaignName: string;
      revenue: number;
      installs: number;
    }>;
  };
}
```

#### Get App Health

**Endpoint:** `GET /api/developer/apps/:id/health`

```typescript
interface HealthReport {
  success: true;
  data: {
    appId: string;
    sdkVersion: string;
    status: 'healthy' | 'warning' | 'critical';
    lastSeen: string;
    metrics: {
      requestsLast24h: number;
      errorRate: number; // Percentage
      avgResponseTime: number; // Milliseconds
      activeDevices: number;
    };
    issues: Array<{
      type: 'error' | 'warning' | 'info';
      message: string;
      timestamp: string;
    }>;
  };
}
```

#### Regenerate SDK Key

**Endpoint:** `POST /api/developer/apps/:id/regenerate-key`

```typescript
interface RegenerateSDKKeyRequest {
  reason?: string;
}

interface RegenerateSDKKeyResponse {
  success: true;
  data: {
    oldKey: string;
    newKey: string; // SAVE THIS
    regeneratedAt: string;
  };
}
```

---

## Webhooks

**Base Path:** `/api/webhooks`  
**Auth:** API Key

### Available Events

- `spend.threshold` - Campaign approaching budget limit
- `campaign.paused` - Campaign automatically paused
- `campaign.created` - New campaign created
- `fraud.detected` - Fraudulent activity detected
- `revenue.milestone` - Revenue milestone reached
- `app.disabled` - App disabled
- `payout.failed` - Payout failed
- `rate.limit.hit` - Rate limit exceeded
- `budget.depleted` - Campaign budget exhausted
- `conversion.attributed` - Conversion attributed to campaign

### Create Webhook

**Endpoint:** `POST /api/webhooks`

```typescript
interface CreateWebhookRequest {
  url: string; // HTTPS URL
  events: string[]; // Array of event types
  rateLimit?: number; // Max deliveries per minute (default: 60)
}

interface CreateWebhookResponse {
  success: true;
  data: {
    webhook: {
      _id: string;
      url: string;
      events: string[];
      signingSecret: string; // SAVE THIS - Only shown once
      isActive: boolean;
      rateLimit: number;
      createdAt: string;
    };
  };
}
```

### List Webhooks

**Endpoint:** `GET /api/webhooks`

```typescript
interface Webhook {
  _id: string;
  url: string;
  events: string[];
  isActive: boolean;
  rateLimit: number;
  createdAt: string;
  updatedAt: string;
}
```

### Update Webhook

**Endpoint:** `PATCH /api/webhooks/:id`

```typescript
interface UpdateWebhookRequest {
  url?: string;
  events?: string[];
  isActive?: boolean;
  rateLimit?: number;
}
```

### Delete Webhook

**Endpoint:** `DELETE /api/webhooks/:id`

### Get Webhook Metrics

**Endpoint:** `GET /api/webhooks/:id/metrics`

```typescript
interface WebhookMetricsParams {
  startDate?: string;
  endDate?: string;
}

interface WebhookMetrics {
  success: true;
  data: {
    totalDeliveries: number;
    successfulDeliveries: number;
    failedDeliveries: number;
    avgResponseTime: number;
    successRate: number;
  };
}
```

### Dead Letter Queue

#### Get DLQ Items

**Endpoint:** `GET /api/webhooks/dead-letter-queue`

```typescript
interface DLQParams {
  status?: 'queued' | 'retrying' | 'abandoned' | 'manually_resolved';
  limit?: number; // Default: 50
  page?: number;
}
```

#### Retry DLQ Item

**Endpoint:** `POST /api/webhooks/dead-letter-queue/:id/retry`

#### Abandon DLQ Item

**Endpoint:** `PATCH /api/webhooks/dead-letter-queue/:id/abandon`

```typescript
interface AbandonDLQRequest {
  notes?: string;
}
```

### Webhook Signature Verification

```typescript
// Verify webhook signature in your endpoint
import crypto from 'crypto';

function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

// In your webhook handler
app.post('/webhook', (req, res) => {
  const signature = req.headers['x-webhook-signature'];
  const payload = JSON.stringify(req.body);
  
  if (!verifyWebhookSignature(payload, signature, signingSecret)) {
    return res.status(401).send('Invalid signature');
  }
  
  // Process webhook
  console.log('Event:', req.body.event);
  console.log('Data:', req.body.data);
  
  res.status(200).send('OK');
});
```

---

## Feature Flags

**Base Path:** `/api/admin/feature-flags`  
**Auth:** API Key + Admin Role

### List Feature Flags

**Endpoint:** `GET /api/admin/feature-flags`

```typescript
interface ListFlagsParams {
  enabled?: 'true' | 'false';
}

interface FeatureFlag {
  _id: string;
  key: string;
  description?: string;
  enabled: boolean;
  rolloutPercentage: number; // 0-100
  overrides: Array<{
    appId: string;
    enabled: boolean;
  }>;
  createdAt: string;
  updatedAt: string;
}
```

### Create Feature Flag

**Endpoint:** `POST /api/admin/feature-flags`

```typescript
interface CreateFlagRequest {
  key: string; // lowercase, underscores only
  description?: string;
  enabled?: boolean; // Default: false
  rolloutPercentage?: number; // Default: 100
  reason?: string; // Audit reason
}
```

### Update Feature Flag

**Endpoint:** `PUT /api/admin/feature-flags/:key`

```typescript
interface UpdateFlagRequest {
  enabled?: boolean;
  rolloutPercentage?: number;
  description?: string;
  reason?: string;
}
```

### Delete Feature Flag

**Endpoint:** `DELETE /api/admin/feature-flags/:key`

### Set App Override

**Endpoint:** `PUT /api/admin/feature-flags/:key/overrides/:appId`

```typescript
interface SetOverrideRequest {
  enabled: boolean;
  reason?: string;
}
```

### Remove App Override

**Endpoint:** `DELETE /api/admin/feature-flags/:key/overrides/:appId`

### Get Audit History

**Endpoint:** `GET /api/admin/feature-flags/:key/audit`

```typescript
interface AuditHistoryParams {
  page?: number;
  limit?: number; // Max: 100
  startDate?: string;
  endDate?: string;
}
```

### Get Recent Changes

**Endpoint:** `GET /api/admin/feature-flags/audit/recent`

```typescript
interface RecentChangesParams {
  limit?: number; // Max: 100
  userId?: string;
  action?: 'created' | 'updated' | 'deleted' | 'enabled' | 'disabled' | 'rollout_changed' | 'override_set' | 'override_removed';
}
```

---

## Health Monitoring

**Base Path:** `/api/health`  
**Auth:** Bearer Token + Admin Role

### Get Health Thresholds

**Endpoint:** `GET /api/health/thresholds`

```typescript
interface HealthThresholdsParams {
  appId?: string; // Filter by app
}

interface HealthThreshold {
  _id: string;
  appId?: string; // null for platform-level
  metricType: 'revenue_drop' | 'fill_rate' | 'fraud_spike' | 'latency_spike' | 'error_rate';
  warningThreshold: number;
  criticalThreshold: number;
  isActive: boolean;
  checkFrequency: '5min' | '15min' | '1hour' | '1day';
  description?: string;
  configuredBy: string;
  scope: 'app' | 'platform';
  createdAt: string;
  updatedAt: string;
}
```

### Set Health Threshold

**Endpoint:** `POST /api/health/thresholds`

```typescript
interface SetThresholdRequest {
  appId?: string; // Omit for platform-level
  metricType: 'revenue_drop' | 'fill_rate' | 'fraud_spike' | 'latency_spike' | 'error_rate';
  warningThreshold: number;
  criticalThreshold: number;
  isActive?: boolean;
  description?: string;
}
```

### Delete Health Threshold

**Endpoint:** `DELETE /api/health/thresholds/:metricType`

```typescript
interface DeleteThresholdParams {
  appId?: string; // For app-level threshold
}
```

### Get Alert History

**Endpoint:** `GET /api/health/alerts`

```typescript
interface AlertHistoryParams {
  appId?: string;
  type?: string; // e.g., 'revenue.drop', 'fill.rate.low'
  severity?: 'warning' | 'critical';
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number; // Max: 100
}

interface HealthAlert {
  _id: string;
  type: string;
  severity: 'warning' | 'critical';
  message: string;
  appId?: string;
  data: Record<string, any>;
  triggeredAt: string;
  resolvedAt?: string;
  suppressedUntil?: string;
  suppressionReason?: 'duplicate' | 'manual' | 'auto_suppression_window' | 'threshold_adjusted';
  webhookTriggered: boolean;
  notificationSent: boolean;
  resolvedBy?: string;
  resolutionNotes?: string;
  isCurrentlySuppressed: boolean;
}
```

### Resolve Alert

**Endpoint:** `PATCH /api/health/alerts/:alertId/resolve`

```typescript
interface ResolveAlertRequest {
  resolutionNotes?: string;
}
```

### Run Health Check

**Endpoint:** `POST /api/health/check`

```typescript
interface RunHealthCheckParams {
  appId?: string; // Run for specific app only
}

interface HealthCheckResponse {
  success: true;
  data: {
    alertsTriggered: number;
    alerts: HealthAlert[];
  };
  message: string;
}
```

### Get Baselines

**Endpoint:** `GET /api/health/baselines`

```typescript
interface BaselinesParams {
  appId?: string;
}

interface HealthBaseline {
  _id: string;
  appId?: string;
  metricType: 'revenue' | 'fill_rate' | 'fraud_rate' | 'latency' | 'error_rate';
  dayType: 'weekday' | 'weekend';
  mean: number;
  median: number;
  stdDev: number;
  min: number;
  max: number;
  sampleSize: number;
  periodStart: string;
  periodEnd: string;
  lastUpdated: string;
  isActive: boolean;
  isStale: boolean; // True if >7 days old
}
```

### Update Baseline

**Endpoint:** `POST /api/health/baselines/update`

```typescript
interface UpdateBaselineRequest {
  metricType: 'revenue' | 'fill_rate' | 'fraud_rate';
  appId?: string; // Omit for platform-level
}
```

---

## Fraud Management

**Base Path:** `/api/admin/fraud`  
**Auth:** API Key + Admin Role

### Get Fraud History

**Endpoint:** `GET /api/admin/fraud/history/:deviceId`

```typescript
interface FraudHistoryParams {
  appId: string; // Required
  limit?: number; // Max: 100
  startDate?: string;
  endDate?: string;
}

interface FraudScore {
  riskScore: number; // 0-100
  fraudFlags: string[];
  penaltyLevel: number;
  isBanned: boolean;
  timestamp: string;
}
```

### Get Banned Devices

**Endpoint:** `GET /api/admin/fraud/banned`

```typescript
interface BannedDevicesParams {
  appId: string; // Required
  page?: number;
  limit?: number; // Max: 100
}
```

### Ban Device

**Endpoint:** `PUT /api/admin/fraud/ban/:deviceId`

```typescript
interface BanDeviceRequest {
  appId: string;
  reason: string;
  durationDays?: number; // Default: 30, Max: 365
}
```

### Unban Device

**Endpoint:** `DELETE /api/admin/fraud/ban/:deviceId`

```typescript
interface UnbanDeviceRequest {
  appId: string;
  reason?: string;
}
```

### Get Fraud Statistics

**Endpoint:** `GET /api/admin/fraud/statistics`

```typescript
interface FraudStatisticsParams {
  appId: string; // Required
  startDate?: string;
  endDate?: string;
}

interface FraudStatistics {
  success: true;
  data: {
    totalScores: number;
    avgRiskScore: number;
    maxRiskScore: number;
    suspiciousCount: number;
    bannedCount: number;
    penaltyLevels: Record<string, number>;
  };
}
```

### Check Ban Status

**Endpoint:** `GET /api/admin/fraud/check/:deviceId`

```typescript
interface CheckBanStatusParams {
  appId: string; // Required
}

interface BanStatus {
  success: true;
  data: {
    deviceId: string;
    appId: string;
    isBanned: boolean;
    penaltyLevel: number;
    bannedUntil?: string;
    banReason?: string;
  };
}
```

---

## Spend Velocity

**Base Path:** `/api/admin/velocity`  
**Auth:** API Key + Admin/Advertiser Role

### Get Velocity

**Endpoint:** `GET /api/admin/velocity/:campaignId`

```typescript
interface VelocityParams {
  windowType?: 'hourly' | 'daily';
  limit?: number; // Max: 100
}

interface VelocityData {
  success: true;
  data: {
    current: {
      burnRate: number;
      expectedBurnRate: number;
      velocityRatio: number;
      isAbnormal: boolean;
      abnormalityScore: number;
      isThrottled: boolean;
      throttleLevel: number;
    };
    history: Array<{
      timestamp: string;
      burnRate: number;
      velocityRatio: number;
    }>;
  };
}
```

### Get Abnormal Campaigns

**Endpoint:** `GET /api/admin/velocity/abnormal`

```typescript
interface AbnormalCampaignsParams {
  advertiserId?: string;
  page?: number;
  limit?: number;
}
```

### Get Throttled Campaigns

**Endpoint:** `GET /api/admin/velocity/throttled`

```typescript
interface ThrottledCampaignsParams {
  advertiserId?: string;
}
```

### Check Throttle Status

**Endpoint:** `GET /api/admin/velocity/:campaignId/throttle-status`

### Throttle Campaign

**Endpoint:** `PUT /api/admin/velocity/:campaignId/throttle`

```typescript
interface ThrottleCampaignRequest {
  throttleLevel: number; // 0-100 (0=no throttle, 50=50% reduction, 100=pause)
  reason: string;
  durationHours?: number; // Default: 24
}
```

### Unthrottle Campaign

**Endpoint:** `DELETE /api/admin/velocity/:campaignId/throttle`

```typescript
interface UnthrottleRequest {
  reason: string;
}
```

### Get Velocity Statistics

**Endpoint:** `GET /api/admin/velocity/:campaignId/statistics`

```typescript
interface VelocityStatisticsParams {
  startDate?: string;
  endDate?: string;
}
```

### Configure Thresholds

**Endpoint:** `PUT /api/admin/velocity/:campaignId/configure`

```typescript
interface ConfigureThresholdsRequest {
  maxVelocityRatio?: number; // Default: 2.0
  minDaysUntilExhaustion?: number; // Default: 3
  autoThrottleEnabled?: boolean; // Default: true
}
```

---

## Config Versioning

**Base Path:** `/api/admin/config`  
**Auth:** API Key + Admin/Advertiser/Developer Role

### Get Version History

**Endpoint:** `GET /api/admin/config/:entityType/:entityId/versions`

```typescript
type EntityType = 'app' | 'campaign' | 'system' | 'feature_flag' | 'health_threshold';

interface VersionHistoryParams {
  limit?: number; // Max: 200
  includeRolledBack?: boolean; // Default: false
}

interface ConfigVersion {
  version: number;
  changeType: string;
  changeDescription: string;
  changedBy: {
    userId: string;
    email: string;
  };
  changedFields: string[];
  isActive: boolean;
  createdAt: string;
}
```

### Get Specific Version

**Endpoint:** `GET /api/admin/config/version/:versionId`

### Rollback to Version

**Endpoint:** `POST /api/admin/config/:entityType/:entityId/rollback/:versionId`

```typescript
interface RollbackRequest {
  reason: string; // Required
}
```

### Compare Versions

**Endpoint:** `GET /api/admin/config/compare`

```typescript
interface CompareVersionsParams {
  versionId1: string;
  versionId2: string;
}
```

### Get My Changes

**Endpoint:** `GET /api/admin/config/my-changes`

```typescript
interface MyChangesParams {
  limit?: number; // Max: 200
  entityType?: EntityType;
}
```

### Get Statistics

**Endpoint:** `GET /api/admin/config/statistics`

```typescript
interface ConfigStatisticsParams {
  entityType?: EntityType;
  startDate?: string;
  endDate?: string;
}
```

---

## Job Processing

**Base Path:** `/api/jobs`  
**Auth:** Bearer Token

### Create Job

**Endpoint:** `POST /api/jobs`

```typescript
type JobType = 
  | 'payout_preparation'
  | 'revenue_reconciliation'
  | 'alert_notification'
  | 'report_export'
  | 'data_export'
  | 'webhook_batch'
  | 'fraud_analysis'
  | 'analytics_aggregation'
  | 'email_notification'
  | 'cache_warmup';

interface CreateJobRequest {
  type: JobType;
  payload: Record<string, any>;
  priority?: number; // 0=normal, 10=high, 20=urgent
  maxAttempts?: number; // Default: 3
  retryDelay?: number; // Milliseconds, default: 60000
  scheduledAt?: string; // ISO 8601
  queueName?: string; // Default: 'default'
  idempotencyKey?: string;
  metadata?: Record<string, any>;
}

interface Job {
  _id: string;
  type: JobType;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  payload: Record<string, any>;
  result?: Record<string, any>;
  error?: string;
  priority: number;
  attempts: number;
  maxAttempts: number;
  nextRetryAt?: string;
  progress?: {
    current: number;
    total: number;
    percentage: number;
    message: string;
  };
  scheduledAt?: string;
  startedAt?: string;
  completedAt?: string;
  processingTime?: number; // Milliseconds
  createdAt: string;
  updatedAt: string;
}
```

### List Jobs

**Endpoint:** `GET /api/jobs`

```typescript
interface ListJobsParams {
  type?: JobType;
  status?: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  queueName?: string;
  page?: number;
  limit?: number;
  sort?: string; // Default: '-createdAt'
}
```

### Get Job Statistics

**Endpoint:** `GET /api/jobs/statistics`

```typescript
interface JobStatisticsParams {
  type?: JobType;
  queueName?: string;
}
```

### Get Job by ID

**Endpoint:** `GET /api/jobs/:id`

### Retry Job

**Endpoint:** `POST /api/jobs/:id/retry`

### Cancel Job

**Endpoint:** `POST /api/jobs/:id/cancel`

### Cleanup Jobs (Admin Only)

**Endpoint:** `POST /api/jobs/cleanup`

```typescript
interface CleanupJobsRequest {
  daysToKeep?: number; // Default: 30
  status?: ('completed' | 'cancelled')[]; // Default: ['completed', 'cancelled']
}
```

---

## Audit Logs

**Base Path:** `/api/audit-logs`  
**Auth:** Bearer Token + Admin Role

### Search Audit Logs

**Endpoint:** `GET /api/audit-logs`

```typescript
interface SearchLogsParams {
  userId?: string;
  email?: string; // Partial match
  actionType?: 'create' | 'update' | 'delete' | 'read' | 'login' | 'logout' | 'approve' | 'reject' | 'activate' | 'deactivate' | 'export' | 'import' | 'bulk_update' | 'bulk_delete';
  entityType?: string; // e.g., 'user', 'campaign', 'ad'
  entityId?: string;
  status?: 'success' | 'failure' | 'partial';
  startDate?: string;
  endDate?: string;
  isRegulated?: boolean;
  page?: number;
  limit?: number; // Default: 50
  sort?: string; // Default: '-createdAt'
}

interface AuditLog {
  _id: string;
  actor: {
    userId: string;
    email: string;
    role: 'admin' | 'advertiser' | 'developer' | 'system';
    ipAddress: string;
    userAgent: string;
  };
  action: {
    type: string;
    description: string;
  };
  entity: {
    type: string;
    id: string;
    name?: string;
  };
  changes?: {
    before: Record<string, any>;
    after: Record<string, any>;
    fields: Array<{
      field: string;
      oldValue: string;
      newValue: string;
    }>;
  };
  reason?: string;
  status: 'success' | 'failure' | 'partial';
  hash: string; // SHA-256 for integrity
  createdAt: string;
}
```

### Get Audit Trail

**Endpoint:** `GET /api/audit-logs/trail/:entityType/:entityId`

### Get User Activity

**Endpoint:** `GET /api/audit-logs/user/:userId`

```typescript
interface UserActivityParams {
  startDate?: string;
  endDate?: string;
  limit?: number; // Default: 100
}
```

### Get Statistics

**Endpoint:** `GET /api/audit-logs/statistics`

```typescript
interface AuditStatisticsParams {
  startDate?: string;
  endDate?: string;
  actionType?: string;
  entityType?: string;
}
```

### Detect Suspicious Activity

**Endpoint:** `GET /api/audit-logs/suspicious`

```typescript
interface SuspiciousActivityParams {
  lookbackHours?: number; // Default: 24
}

interface SuspiciousActivity {
  success: true;
  data: {
    failedLogins: Array<{
      userId: string;
      email: string;
      attempts: number;
      lastAttempt: string;
    }>;
    bulkOperations: Array<{
      userId: string;
      operation: string;
      count: number;
      timestamp: string;
    }>;
    timestamp: string;
  };
}
```

### Export Logs

**Endpoint:** `GET /api/audit-logs/export`

```typescript
interface ExportLogsParams {
  userId?: string;
  actionType?: string;
  entityType?: string;
  startDate?: string;
  endDate?: string;
  format?: 'json' | 'csv'; // Default: 'json'
}
```

### Verify Integrity

**Endpoint:** `GET /api/audit-logs/verify/:id`

```typescript
interface VerifyIntegrityResponse {
  success: true;
  data: {
    auditLogId: string;
    isValid: boolean;
    hash: string;
    timestamp: string;
  };
}
```

### Get Compliance Report

**Endpoint:** `GET /api/audit-logs/compliance-report`

```typescript
interface ComplianceReportParams {
  startDate: string; // Required
  endDate: string; // Required
}
```

---

## Migrations

**Base Path:** `/api/admin/migrations`  
**Auth:** API Key + Admin Role

### Get Migration Status

**Endpoint:** `GET /api/admin/migrations/status`

```typescript
interface MigrationStatus {
  success: true;
  data: {
    latest?: Migration;
    stats: {
      total: number;
      pending: number;
      completed: number;
      failed: number;
    };
    pending: Migration[];
    completed: Migration[];
    failed: Migration[];
  };
}

interface Migration {
  _id: string;
  name: string; // timestamp_description
  version: string; // YYYYMMDD.HHMM.SS
  description: string;
  type: 'schema' | 'data' | 'index' | 'refactor' | 'rollback';
  status: 'pending' | 'running' | 'completed' | 'failed' | 'rolled_back';
  startedAt?: string;
  completedAt?: string;
  executionTime?: number; // Milliseconds
  rollbackAvailable: boolean;
  affectedCollections: string[];
  error?: {
    message: string;
    code: string;
  };
}
```

### List Migrations

**Endpoint:** `GET /api/admin/migrations`

```typescript
interface ListMigrationsParams {
  status?: 'pending' | 'running' | 'completed' | 'failed' | 'rolled_back';
  type?: 'schema' | 'data' | 'index' | 'refactor' | 'rollback';
  page?: number;
  limit?: number;
  sort?: string; // Default: '-createdAt'
}
```

### Get Migration Details

**Endpoint:** `GET /api/admin/migrations/:id`

### Run Migrations

**Endpoint:** `POST /api/admin/migrations/run`

```typescript
interface RunMigrationsRequest {
  dryRun?: boolean; // Default: false
}

interface RunMigrationsResponse {
  success: true;
  data: {
    success: boolean;
    migrations: Array<{
      name: string;
      status: 'completed' | 'failed';
      executionTime: number;
      error?: string;
    }>;
  };
  message: string;
}
```

### Rollback Migration

**Endpoint:** `POST /api/admin/migrations/:name/rollback`

```typescript
interface RollbackMigrationRequest {
  reason?: string;
  dryRun?: boolean; // Default: false
}
```

### Rollback Last N Migrations

**Endpoint:** `POST /api/admin/migrations/rollback-last`

```typescript
interface RollbackLastRequest {
  count?: number; // Default: 1, Max: 10
  reason?: string;
  dryRun?: boolean;
}
```

### Create Migration

**Endpoint:** `POST /api/admin/migrations/create`

```typescript
interface CreateMigrationRequest {
  description: string; // Required
  type?: 'schema' | 'data' | 'index' | 'refactor'; // Default: 'schema'
}

interface CreateMigrationResponse {
  success: true;
  data: {
    filename: string;
    path: string;
    version: string;
  };
}
```

### Verify Integrity

**Endpoint:** `GET /api/admin/migrations/:name/verify`

```typescript
interface VerifyMigrationResponse {
  success: true;
  data: {
    valid: boolean;
    message: string;
    storedChecksum: string;
    currentChecksum: string;
  };
}
```

### Get Statistics

**Endpoint:** `GET /api/admin/migrations/statistics`

```typescript
interface MigrationStatistics {
  success: true;
  data: {
    total: number;
    byStatus: Record<string, number>;
    counts: {
      pending: number;
      completed: number;
      failed: number;
    };
    recentMigrations: Migration[];
  };
}
```

---

## TypeScript Types

### Complete Type Definitions for Next.js

```typescript
// types/api.ts

// ============================================
// Common Types
// ============================================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code: string;
    details?: any;
  };
  message?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sort?: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

// ============================================
// Authentication Types
// ============================================

export type UserRole = 'admin' | 'advertiser' | 'developer';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  companyName?: string;
  apiKey: string;
  isActive: boolean;
  createdAt: string;
  lastLogin?: string;
}

export interface AuthTokens {
  token: string; // JWT
  refreshToken?: string;
}

// ============================================
// SDK Types
// ============================================

export type Platform = 'ios' | 'android' | 'web';
export type EventType = 'impression' | 'click' | 'install' | 'session' | 'reward' | 'conversion';
export type AdType = 'banner' | 'interstitial' | 'rewarded' | 'native' | 'video';
export type PricingModel = 'cpm' | 'cpc' | 'cpi' | 'cpa';

export interface SDKConfig {
  sessionId: string;
  validationNonce: string;
  attribution: {
    enabled: boolean;
    windows: {
      d1: number;
      d7: number;
      d30: number;
    };
  };
  fraud: {
    enabled: boolean;
    nonceExpirySeconds: number;
  };
  features: Record<string, any>;
  sdkSettings: Record<string, any>;
}

// ============================================
// Campaign Types
// ============================================

export type CampaignStatus = 'draft' | 'active' | 'paused' | 'completed' | 'archived';

export interface Campaign {
  _id: string;
  advertiserId: string;
  name: string;
  status: CampaignStatus;
  budget: {
    total: number;
    spent: number;
    daily?: number;
  };
  pricing: {
    model: PricingModel;
    bid: number;
  };
  targeting: {
    platforms?: Platform[];
    countries?: string[];
    categories?: string[];
    ageRange?: {
      min: number;
      max: number;
    };
  };
  schedule: {
    startDate: string;
    endDate?: string;
    timezone?: string;
  };
  createdAt: string;
  updatedAt: string;
}

// ============================================
// App Types
// ============================================

export type AppStatus = 'active' | 'paused' | 'archived';

export interface App {
  _id: string;
  developerId: string;
  name: string;
  packageName?: string;
  platform: Platform;
  sdkKey: string;
  category?: string;
  status: AppStatus;
  waterfallPriority: Array<{
    campaignId: string;
    priority: number;
    floor: number;
  }>;
  attribution: {
    enabled: boolean;
    windows: {
      d1: number;
      d7: number;
      d30: number;
    };
  };
  fraud: {
    enabled: boolean;
    nonceExpirySeconds: number;
  };
  createdAt: string;
  updatedAt: string;
}

// ============================================
// Ad Types
// ============================================

export interface Ad {
  _id: string;
  campaignId: string;
  name: string;
  type: AdType;
  creative: {
    title?: string;
    description?: string;
    imageUrl?: string;
    videoUrl?: string;
    ctaText?: string;
    iconUrl?: string;
  };
  clickUrl: string;
  impressionTrackingUrls: string[];
  clickTrackingUrls: string[];
  dimensions?: {
    width: number;
    height: number;
  };
  isActive: boolean;
  stats: {
    impressions: number;
    clicks: number;
    conversions: number;
    ctr: number;
  };
  createdAt: string;
  updatedAt: string;
}

// ============================================
// Webhook Types
// ============================================

export type WebhookEvent = 
  | 'spend.threshold'
  | 'campaign.paused'
  | 'campaign.created'
  | 'fraud.detected'
  | 'revenue.milestone'
  | 'app.disabled'
  | 'payout.failed'
  | 'rate.limit.hit'
  | 'budget.depleted'
  | 'conversion.attributed';

export interface Webhook {
  _id: string;
  url: string;
  events: WebhookEvent[];
  signingSecret?: string; // Only on creation
  isActive: boolean;
  rateLimit: number;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// Feature Flag Types
// ============================================

export interface FeatureFlag {
  _id: string;
  key: string;
  description?: string;
  enabled: boolean;
  rolloutPercentage: number;
  overrides: Array<{
    appId: string;
    enabled: boolean;
  }>;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// Job Types
// ============================================

export type JobType = 
  | 'payout_preparation'
  | 'revenue_reconciliation'
  | 'alert_notification'
  | 'report_export'
  | 'data_export'
  | 'webhook_batch'
  | 'fraud_analysis'
  | 'analytics_aggregation'
  | 'email_notification'
  | 'cache_warmup';

export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';

export interface Job {
  _id: string;
  type: JobType;
  status: JobStatus;
  payload: Record<string, any>;
  result?: Record<string, any>;
  error?: string;
  priority: number;
  attempts: number;
  maxAttempts: number;
  nextRetryAt?: string;
  progress?: {
    current: number;
    total: number;
    percentage: number;
    message: string;
  };
  scheduledAt?: string;
  startedAt?: string;
  completedAt?: string;
  processingTime?: number;
  createdAt: string;
  updatedAt: string;
}
```

---

## Error Handling

### Standard Error Response

```typescript
interface ErrorResponse {
  success: false;
  error: {
    message: string;
    code: string;
    details?: any;
    statusCode?: number;
  };
}
```

### Common Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Request validation failed |
| `UNAUTHORIZED` | 401 | Missing or invalid authentication |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Resource already exists |
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |

### Error Handling in Next.js

```typescript
// lib/api-client.ts
export class APIError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: any
  ) {
    super(message);
    this.name = 'APIError';
  }
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
  
  const response = await fetch(`${baseURL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new APIError(
      response.status,
      data.error?.code || 'UNKNOWN_ERROR',
      data.error?.message || 'An error occurred',
      data.error?.details
    );
  }

  return data.data;
}

// Usage in components
try {
  const campaigns = await apiRequest<Campaign[]>('/advertiser/campaigns', {
    headers: {
      'X-API-Key': apiKey,
    },
  });
} catch (error) {
  if (error instanceof APIError) {
    if (error.statusCode === 401) {
      // Redirect to login
      router.push('/login');
    } else if (error.statusCode === 429) {
      // Show rate limit message
      toast.error('Too many requests. Please try again later.');
    } else {
      toast.error(error.message);
    }
  }
}
```

---

## Rate Limiting

### Rate Limit Headers

All responses include rate limit information:

```typescript
interface RateLimitHeaders {
  'X-RateLimit-Limit': string; // Max requests per window
  'X-RateLimit-Remaining': string; // Remaining requests
  'X-RateLimit-Reset': string; // Unix timestamp when limit resets
}
```

### Rate Limits by Endpoint Type

| Endpoint Type | Limit | Window |
|---------------|-------|--------|
| Authentication (Register) | 5 | 15 minutes |
| Authentication (Login) | 10 | 15 minutes |
| SDK Endpoints | 1000 | 1 minute |
| Admin Portal | 100 | 1 minute |
| Advertiser Portal | 100 | 1 minute |
| Developer Portal | 100 | 1 minute |
| Webhooks | 60 | 1 minute |

### Handling Rate Limits

```typescript
// lib/api-client.ts
export async function apiRequestWithRetry<T>(
  endpoint: string,
  options: RequestInit = {},
  maxRetries = 3
): Promise<T> {
  let lastError: APIError | null = null;

  for (let i = 0; i < maxRetries; i++) {
    try {
      return await apiRequest<T>(endpoint, options);
    } catch (error) {
      if (error instanceof APIError && error.statusCode === 429) {
        lastError = error;
        
        // Get retry-after header or use exponential backoff
        const retryAfter = error.details?.retryAfter || Math.pow(2, i) * 1000;
        
        if (i < maxRetries - 1) {
          await new Promise(resolve => setTimeout(resolve, retryAfter));
          continue;
        }
      }
      throw error;
    }
  }

  throw lastError;
}
```

---

## Next.js Integration Examples

### API Client Setup

```typescript
// lib/api-client.ts
import { APIError } from './errors';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export interface RequestConfig extends RequestInit {
  token?: string;
  apiKey?: string;
  sdkKey?: string;
}

export async function request<T>(
  endpoint: string,
  config: RequestConfig = {}
): Promise<T> {
  const { token, apiKey, sdkKey, headers, ...options } = config;

  const requestHeaders: HeadersInit = {
    'Content-Type': 'application/json',
    ...headers,
  };

  if (token) {
    requestHeaders['Authorization'] = `Bearer ${token}`;
  }
  if (apiKey) {
    requestHeaders['X-API-Key'] = apiKey;
  }
  if (sdkKey) {
    requestHeaders['X-SDK-Key'] = sdkKey;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: requestHeaders,
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new APIError(
      response.status,
      data.error?.code || 'UNKNOWN_ERROR',
      data.error?.message || 'An error occurred',
      data.error?.details
    );
  }

  return data.data;
}
```

### Authentication Hook

```typescript
// hooks/useAuth.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { request } from '@/lib/api-client';
import type { User, AuthTokens } from '@/types/api';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, role: 'developer' | 'advertiser', companyName?: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: async (email, password) => {
        const data = await request<{ user: User; token: string }>('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });

        set({
          user: data.user,
          token: data.token,
          isAuthenticated: true,
        });
      },

      register: async (email, password, role, companyName) => {
        const data = await request<{ user: User; token: string }>('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ email, password, role, companyName }),
        });

        set({
          user: data.user,
          token: data.token,
          isAuthenticated: true,
        });
      },

      logout: () => {
        const { token } = get();
        if (token) {
          request('/auth/logout', {
            method: 'POST',
            token,
          }).catch(console.error);
        }

        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      },

      refreshUser: async () => {
        const { token } = get();
        if (!token) return;

        try {
          const data = await request<{ user: User }>('/auth/me', { token });
          set({ user: data.user });
        } catch (error) {
          // Token invalid, logout
          get().logout();
        }
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);
```

### Campaign Management Hook

```typescript
// hooks/useCampaigns.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { request } from '@/lib/api-client';
import { useAuth } from './useAuth';
import type { Campaign, CreateCampaignRequest } from '@/types/api';

export function useCampaigns() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: campaigns, isLoading, error } = useQuery({
    queryKey: ['campaigns'],
    queryFn: () => request<Campaign[]>('/advertiser/campaigns', {
      apiKey: user?.apiKey,
    }),
    enabled: !!user?.apiKey,
  });

  const createCampaign = useMutation({
    mutationFn: (data: CreateCampaignRequest) =>
      request<Campaign>('/advertiser/campaigns', {
        method: 'POST',
        apiKey: user?.apiKey,
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
    },
  });

  const updateCampaign = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Campaign> }) =>
      request<Campaign>(`/advertiser/campaigns/${id}`, {
        method: 'PUT',
        apiKey: user?.apiKey,
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
    },
  });

  return {
    campaigns,
    isLoading,
    error,
    createCampaign,
    updateCampaign,
  };
}
```

### App Management Hook

```typescript
// hooks/useApps.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { request } from '@/lib/api-client';
import { useAuth } from './useAuth';
import type { App, CreateAppRequest } from '@/types/api';

export function useApps() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: apps, isLoading } = useQuery({
    queryKey: ['apps'],
    queryFn: () => request<App[]>('/developer/apps', {
      apiKey: user?.apiKey,
    }),
    enabled: !!user?.apiKey,
  });

  const createApp = useMutation({
    mutationFn: (data: CreateAppRequest) =>
      request<App>('/developer/apps', {
        method: 'POST',
        apiKey: user?.apiKey,
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['apps'] });
    },
  });

  const regenerateSDKKey = useMutation({
    mutationFn: ({ appId, reason }: { appId: string; reason?: string }) =>
      request<{ oldKey: string; newKey: string }>(`/developer/apps/${appId}/regenerate-key`, {
        method: 'POST',
        apiKey: user?.apiKey,
        body: JSON.stringify({ reason }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['apps'] });
    },
  });

  return {
    apps,
    isLoading,
    createApp,
    regenerateSDKKey,
  };
}
```

### Revenue Analytics Component

```typescript
// components/RevenueChart.tsx
'use client';

import { useQuery } from '@tanstack/react-query';
import { request } from '@/lib/api-client';
import { useAuth } from '@/hooks/useAuth';
import { Line } from 'react-chartjs-2';
import type { RevenueReport } from '@/types/api';

interface RevenueChartProps {
  appId: string;
  startDate: string;
  endDate: string;
}

export function RevenueChart({ appId, startDate, endDate }: RevenueChartProps) {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ['revenue', appId, startDate, endDate],
    queryFn: () =>
      request<RevenueReport>(`/developer/apps/${appId}/revenue?startDate=${startDate}&endDate=${endDate}`, {
        apiKey: user?.apiKey,
      }),
    enabled: !!user?.apiKey && !!appId,
  });

  if (isLoading) return <div>Loading...</div>;
  if (!data) return null;

  const chartData = {
    labels: data.breakdown.map(d => d.date),
    datasets: [
      {
        label: 'Revenue',
        data: data.breakdown.map(d => d.revenue),
        borderColor: 'rgb(75, 192, 192)',
        tension: 0.1,
      },
    ],
  };

  return (
    <div>
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="p-4 bg-white rounded-lg shadow">
          <p className="text-sm text-gray-600">Total Revenue</p>
          <p className="text-2xl font-bold">${data.summary.totalRevenue.toFixed(2)}</p>
        </div>
        <div className="p-4 bg-white rounded-lg shadow">
          <p className="text-sm text-gray-600">Impressions</p>
          <p className="text-2xl font-bold">{data.summary.totalImpressions.toLocaleString()}</p>
        </div>
        <div className="p-4 bg-white rounded-lg shadow">
          <p className="text-sm text-gray-600">CTR</p>
          <p className="text-2xl font-bold">{data.summary.ctr.toFixed(2)}%</p>
        </div>
        <div className="p-4 bg-white rounded-lg shadow">
          <p className="text-sm text-gray-600">eCPM</p>
          <p className="text-2xl font-bold">${data.summary.ecpm.toFixed(2)}</p>
        </div>
      </div>
      
      <Line data={chartData} />
    </div>
  );
}
```

---

## Environment Variables

```bash
# .env.local

# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000/api

# For production
# NEXT_PUBLIC_API_URL=https://api.yourplatform.com/api
```

---

## Additional Resources

- **Swagger Documentation:** `http://localhost:3000/api/docs`
- **Postman Collection:** Available in `postman-collection.json`
- **GitHub Repository:** [Your Repo URL]
- **Support:** support@yourplatform.com

---

**Last Updated:** February 21, 2026  
**API Version:** 1.0.0
