# API Integration Guide

Complete integration of Project Polaris API into the Next.js dashboard.

## Overview

This integration provides a comprehensive, type-safe API client with React hooks for all Project Polaris endpoints documented in `FULL_API_INTEGRATION.md`.

## Files Created

### Core API Client
- `lib/api-client-v2.ts` - Complete API client with all endpoints
- `types/api.ts` - TypeScript type definitions (already existed, enhanced)

### React Hooks
- `hooks/use-auth.ts` - Authentication state management
- `hooks/use-campaigns.ts` - Campaign operations
- `hooks/use-apps.ts` - Developer app management
- `hooks/use-webhooks.ts` - Webhook management
- `hooks/use-admin.ts` - Admin operations

### Example Components
- `components/examples/campaign-manager.tsx` - Full campaign management example

## Quick Start

### 1. Environment Setup

```bash
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

### 2. Authentication

```typescript
import { useAuth } from '@/hooks/use-auth'

function LoginPage() {
  const { login, isLoading, error } = useAuth()

  const handleLogin = async () => {
    try {
      await login('user@example.com', 'password')
      // User is now authenticated
    } catch (error) {
      console.error('Login failed:', error)
    }
  }

  return (
    <button onClick={handleLogin} disabled={isLoading}>
      {isLoading ? 'Logging in...' : 'Login'}
    </button>
  )
}
```

### 3. Using API Hooks

```typescript
import { useCampaigns } from '@/hooks/use-campaigns'

function CampaignsPage() {
  const { campaigns, isLoading, createCampaign } = useCampaigns()

  const handleCreate = async () => {
    await createCampaign.mutateAsync({
      name: 'My Campaign',
      budget: { total: 10000 },
      pricing: { model: 'cpm', bid: 5.0 },
      schedule: { startDate: new Date().toISOString() },
    })
  }

  if (isLoading) return <div>Loading...</div>

  return (
    <div>
      {campaigns?.map(campaign => (
        <div key={campaign._id}>{campaign.name}</div>
      ))}
      <button onClick={handleCreate}>Create Campaign</button>
    </div>
  )
}
```

## API Client Structure

### Namespaced Endpoints

The API client is organized into logical namespaces:

```typescript
import { api } from '@/lib/api-client-v2'

// Authentication
api.auth.login(data)
api.auth.register(data)
api.auth.getProfile(token)

// SDK Operations
api.sdk.init(sdkKey, data)
api.sdk.track(sdkKey, data)
api.sdk.requestAd(sdkKey, params)

// Admin Operations
api.admin.getDashboard(apiKey)
api.admin.listUsers(apiKey, params)
api.admin.getNetworkHealth(apiKey)

// Advertiser Operations
api.advertiser.listCampaigns(apiKey)
api.advertiser.createCampaign(apiKey, data)
api.advertiser.getCampaignPerformance(apiKey, campaignId, params)

// Developer Operations
api.developer.listApps(apiKey, params)
api.developer.createApp(apiKey, data)
api.developer.getAppRevenue(apiKey, appId, params)

// Webhooks
api.webhooks.list(apiKey)
api.webhooks.create(apiKey, data)
api.webhooks.getMetrics(apiKey, webhookId, params)

// Feature Flags
api.featureFlags.list(apiKey, params)
api.featureFlags.create(apiKey, data)
api.featureFlags.update(apiKey, key, data)

// Health Monitoring
api.health.getThresholds(token, params)
api.health.getAlerts(token, params)
api.health.runHealthCheck(token, params)

// Fraud Management
api.fraud.getHistory(apiKey, deviceId, params)
api.fraud.banDevice(apiKey, deviceId, data)
api.fraud.getStatistics(apiKey, params)

// Spend Velocity
api.velocity.get(apiKey, campaignId, params)
api.velocity.throttle(apiKey, campaignId, data)

// Config Versioning
api.config.getVersionHistory(apiKey, entityType, entityId, params)
api.config.rollback(apiKey, entityType, entityId, versionId, reason)

// Job Processing
api.jobs.create(token, data)
api.jobs.list(token, params)
api.jobs.getById(token, jobId)

// Audit Logs
api.auditLogs.search(apiKey, params)
api.auditLogs.getTrail(apiKey, entityType, entityId)
api.auditLogs.getUserActivity(apiKey, userId, params)

// Migrations
api.migrations.getStatus(apiKey)
api.migrations.run(apiKey, dryRun)
api.migrations.rollback(apiKey, name, data)
```

## Error Handling

The API client includes comprehensive error handling:

```typescript
import { APIError } from '@/lib/api-client-v2'

try {
  const campaigns = await api.advertiser.listCampaigns(apiKey)
} catch (error) {
  if (error instanceof APIError) {
    console.error('Status:', error.statusCode)
    console.error('Code:', error.code)
    console.error('Message:', error.message)
    console.error('Details:', error.details)
    
    // Handle specific errors
    if (error.statusCode === 401) {
      // Redirect to login
    } else if (error.statusCode === 429) {
      // Rate limited
    }
  }
}
```

## Rate Limiting

The client includes automatic retry logic for rate-limited requests:

```typescript
import { requestWithRetry } from '@/lib/api-client-v2'

// Automatically retries with exponential backoff
const data = await requestWithRetry('/advertiser/campaigns', {
  apiKey: 'your-api-key',
}, 3) // Max 3 retries
```

## React Query Integration

All hooks use React Query for caching and state management:

```typescript
import { useQuery, useMutation } from '@tanstack/react-query'

// Queries are automatically cached
const { data, isLoading, error } = useQuery({
  queryKey: ['campaigns'],
  queryFn: () => api.advertiser.listCampaigns(apiKey),
})

// Mutations automatically invalidate related queries
const createCampaign = useMutation({
  mutationFn: (data) => api.advertiser.createCampaign(apiKey, data),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['campaigns'] })
  },
})
```

## Authentication Flow

The authentication hook uses Zustand with persistence:

```typescript
import { useAuth } from '@/hooks/use-auth'

function App() {
  const { user, token, isAuthenticated, login, logout } = useAuth()

  // State is automatically persisted to localStorage
  // Token is automatically included in API requests
  
  return (
    <div>
      {isAuthenticated ? (
        <>
          <p>Welcome, {user?.email}</p>
          <button onClick={logout}>Logout</button>
        </>
      ) : (
        <LoginForm onLogin={login} />
      )}
    </div>
  )
}
```

## Available Hooks

### Authentication
- `useAuth()` - Authentication state and actions

### Campaigns (Advertiser)
- `useCampaigns()` - List and manage campaigns
- `useCampaignPerformance(campaignId, startDate, endDate)` - Get campaign metrics

### Apps (Developer)
- `useApps(params?)` - List and manage apps
- `useAppRevenue(appId, params?)` - Get app revenue data
- `useAppHealth(appId)` - Monitor app health

### Webhooks
- `useWebhooks()` - Manage webhooks
- `useWebhookMetrics(webhookId, params?)` - Get webhook metrics
- `useWebhookDLQ(params?)` - Manage dead letter queue

### Admin
- `useAdminDashboard()` - Get admin dashboard stats
- `useAdminUsers(params?)` - Manage users
- `useNetworkHealth()` - Monitor network health
- `useFraudReports(params?)` - View fraud reports

## Type Safety

All API responses are fully typed:

```typescript
import type { Campaign, App, User } from '@/types/api'

const { data: campaigns } = useCampaigns()
// campaigns is typed as Campaign[] | undefined

const { data: app } = useQuery({
  queryKey: ['app', appId],
  queryFn: () => api.developer.getAppHealth(apiKey, appId),
})
// app is typed as HealthReport | undefined
```

## Advanced Usage

### Custom API Calls

```typescript
import { api } from '@/lib/api-client-v2'

// Direct API calls with full control
const response = await api.admin.listUsers(apiKey, {
  role: 'developer',
  isActive: true,
  page: 1,
  limit: 50,
})
```

### Webhook Signature Verification

```typescript
import crypto from 'crypto'

function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex')
  
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  )
}

// In your webhook handler
app.post('/webhook', (req, res) => {
  const signature = req.headers['x-webhook-signature']
  const payload = JSON.stringify(req.body)
  
  if (!verifyWebhookSignature(payload, signature, signingSecret)) {
    return res.status(401).send('Invalid signature')
  }
  
  // Process webhook
  res.status(200).send('OK')
})
```

## Testing

```typescript
import { api } from '@/lib/api-client-v2'

// Mock API responses in tests
jest.mock('@/lib/api-client-v2', () => ({
  api: {
    advertiser: {
      listCampaigns: jest.fn().mockResolvedValue([
        { _id: '1', name: 'Test Campaign' }
      ]),
    },
  },
}))
```

## Migration from Old Client

If you're migrating from the old API client:

1. Update imports:
```typescript
// Old
import { apiRequest } from '@/lib/api-client'

// New
import { api } from '@/lib/api-client-v2'
```

2. Update API calls:
```typescript
// Old
const campaigns = await apiRequest('/advertiser/campaigns', {
  headers: { 'X-API-Key': apiKey }
})

// New
const campaigns = await api.advertiser.listCampaigns(apiKey)
```

3. Use hooks instead of direct calls:
```typescript
// Old
const [campaigns, setCampaigns] = useState([])
useEffect(() => {
  apiRequest('/advertiser/campaigns', {
    headers: { 'X-API-Key': apiKey }
  }).then(setCampaigns)
}, [])

// New
const { campaigns } = useCampaigns()
```

## Next Steps

1. Set up environment variables
2. Implement authentication flow
3. Replace existing API calls with new client
4. Add error boundaries for better error handling
5. Implement loading states and skeletons
6. Add toast notifications for user feedback

## Support

For issues or questions:
- Check `FULL_API_INTEGRATION.md` for complete API documentation
- Review example components in `components/examples/`
- See type definitions in `types/api.ts`
