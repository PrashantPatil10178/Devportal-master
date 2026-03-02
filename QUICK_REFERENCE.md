# Quick Reference - API Integration

## 🚀 Quick Start

```bash
# 1. Install dependencies
pnpm add @tanstack/react-query @tanstack/react-query-devtools zustand

# 2. Configure environment
echo "NEXT_PUBLIC_API_URL=http://localhost:3000/api" > .env.local

# 3. Start dev server
pnpm dev
```

## 📦 Import Patterns

```typescript
// API Client
import { api } from '@/lib/api-client-v2'

// Hooks
import { useAuth } from '@/hooks/use-auth'
import { useCampaigns } from '@/hooks/use-campaigns'
import { useApps } from '@/hooks/use-apps'
import { useWebhooks } from '@/hooks/use-webhooks'
import { useAdminDashboard } from '@/hooks/use-admin'
import { useDashboardMetrics } from '@/hooks/use-dashboard-metrics'

// Types
import type { Campaign, App, User } from '@/types/api'
```

## 🔐 Authentication

```typescript
// Login
const { login, user, isAuthenticated } = useAuth()
await login('user@example.com', 'password')

// Register
await register({
  email: 'user@example.com',
  password: 'SecurePass123!',
  role: 'developer',
  companyName: 'My Company'
})

// Logout
logout()

// Check auth status
if (isAuthenticated) {
  console.log('User:', user)
}
```

## 📊 Dashboard Metrics

```typescript
const { metrics, isLoading, error } = useDashboardMetrics('30d')

// Access metrics
metrics.totalRequests
metrics.totalRevenue
metrics.errorRate
metrics.data // Time series data
```

## 🎯 Campaigns (Advertiser)

```typescript
const { campaigns, createCampaign, updateCampaign } = useCampaigns()

// Create campaign
await createCampaign.mutateAsync({
  name: 'Summer Sale',
  budget: { total: 10000, daily: 500 },
  pricing: { model: 'cpm', bid: 5.0 },
  schedule: { startDate: '2026-03-01' }
})

// Update campaign
await updateCampaign.mutateAsync({
  id: 'campaign-123',
  data: { status: 'paused' }
})
```

## 📱 Apps (Developer)

```typescript
const { apps, createApp, regenerateSDKKey } = useApps()

// Create app
await createApp.mutateAsync({
  name: 'My Game',
  platform: 'android',
  category: 'gaming'
})

// Regenerate SDK key
await regenerateSDKKey.mutateAsync({
  appId: 'app-123',
  reason: 'Security rotation'
})

// Get revenue
const { data: revenue } = useAppRevenue('app-123', {
  startDate: '2026-02-01',
  endDate: '2026-02-28'
})
```

## 🔗 Webhooks

```typescript
const { webhooks, createWebhook, updateWebhook } = useWebhooks()

// Create webhook
await createWebhook.mutateAsync({
  url: 'https://myapp.com/webhook',
  events: ['campaign.paused', 'fraud.detected'],
  rateLimit: 60
})

// Get metrics
const { data: metrics } = useWebhookMetrics('webhook-123')
```

## 👨‍💼 Admin Operations

```typescript
const { data: dashboard } = useAdminDashboard()
const { users, createUser, deleteUser } = useAdminUsers()
const { data: health } = useNetworkHealth()

// Create user
await createUser.mutateAsync({
  email: 'newuser@example.com',
  password: 'SecurePass123!',
  role: 'developer'
})
```

## 🔧 Direct API Calls

```typescript
// Authentication
await api.auth.login({ email, password })
await api.auth.register({ email, password, role })

// SDK Operations
await api.sdk.init(sdkKey, { deviceId, platform })
await api.sdk.track(sdkKey, { eventType: 'impression', ... })
await api.sdk.requestAd(sdkKey, { deviceId, adType: 'rewarded' })

// Admin
await api.admin.getDashboard(apiKey)
await api.admin.listUsers(apiKey, { role: 'developer' })
await api.admin.getNetworkHealth(apiKey)

// Advertiser
await api.advertiser.listCampaigns(apiKey)
await api.advertiser.createCampaign(apiKey, data)
await api.advertiser.getCampaignPerformance(apiKey, campaignId, { startDate, endDate })

// Developer
await api.developer.listApps(apiKey)
await api.developer.getAppRevenue(apiKey, appId, { startDate, endDate })
await api.developer.getAppHealth(apiKey, appId)

// Webhooks
await api.webhooks.list(apiKey)
await api.webhooks.create(apiKey, data)
await api.webhooks.getMetrics(apiKey, webhookId)

// Feature Flags
await api.featureFlags.list(apiKey)
await api.featureFlags.create(apiKey, data)
await api.featureFlags.update(apiKey, key, data)

// Health Monitoring
await api.health.getAlerts(token)
await api.health.runHealthCheck(token)

// Fraud Management
await api.fraud.getHistory(apiKey, deviceId, { appId })
await api.fraud.banDevice(apiKey, deviceId, { appId, reason })

// Jobs
await api.jobs.create(token, { type: 'report_export', payload: {} })
await api.jobs.list(token, { status: 'pending' })

// Audit Logs
await api.auditLogs.search(apiKey, { userId, actionType })
await api.auditLogs.getTrail(apiKey, entityType, entityId)
```

## ⚠️ Error Handling

```typescript
import { APIError } from '@/lib/api-client-v2'

try {
  await api.advertiser.listCampaigns(apiKey)
} catch (error) {
  if (error instanceof APIError) {
    console.error('Status:', error.statusCode)
    console.error('Code:', error.code)
    console.error('Message:', error.message)
    
    if (error.statusCode === 401) {
      // Redirect to login
    } else if (error.statusCode === 429) {
      // Rate limited
    }
  }
}
```

## 🎨 UI Components

```typescript
// Loading skeleton
{isLoading && <Skeleton className="h-4 w-24" />}

// Error alert
{error && (
  <Alert variant="destructive">
    <AlertDescription>{error}</AlertDescription>
  </Alert>
)}

// Success toast
import { toast } from 'sonner'
toast.success('Campaign created successfully')
toast.error('Failed to create campaign')
```

## 📝 TypeScript Types

```typescript
import type {
  // Auth
  User, RegisterRequest, LoginRequest, AuthResponse,
  
  // Campaigns
  Campaign, CreateCampaignRequest, CampaignPerformance,
  
  // Apps
  App, CreateAppRequest, RevenueReport, HealthReport,
  
  // Webhooks
  Webhook, CreateWebhookRequest, WebhookMetrics,
  
  // Common
  ApiResponse, PaginationParams, Platform, AdType
} from '@/types/api'
```

## 🔄 React Query Patterns

```typescript
// Query with auto-refetch
const { data, isLoading, error, refetch } = useQuery({
  queryKey: ['campaigns'],
  queryFn: () => api.advertiser.listCampaigns(apiKey),
  refetchInterval: 60000, // Refresh every minute
})

// Mutation with cache invalidation
const mutation = useMutation({
  mutationFn: (data) => api.advertiser.createCampaign(apiKey, data),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['campaigns'] })
    toast.success('Campaign created')
  },
  onError: (error) => {
    toast.error(error.message)
  }
})
```

## 🌐 Environment Variables

```bash
# Required
NEXT_PUBLIC_API_URL=http://localhost:3000/api

# Optional
NEXT_PUBLIC_DEBUG=false
NEXT_PUBLIC_SDK_KEY=your-sdk-key-here
```

## 📚 Documentation Files

- `FULL_API_INTEGRATION.md` - Complete API reference
- `API_INTEGRATION_README.md` - Integration guide
- `API_QUICK_START.md` - Quick start guide
- `SETUP_INSTRUCTIONS.md` - Setup steps
- `DASHBOARD_INTEGRATION_SUMMARY.md` - Dashboard details
- `FINAL_INTEGRATION_STATUS.md` - Complete status

## 🐛 Common Issues

**Issue**: "Module not found: @tanstack/react-query"  
**Fix**: `pnpm add @tanstack/react-query @tanstack/react-query-devtools zustand`

**Issue**: API calls failing  
**Fix**: Check `NEXT_PUBLIC_API_URL` in `.env.local`

**Issue**: Authentication not persisting  
**Fix**: Ensure localStorage is enabled

**Issue**: TypeScript errors  
**Fix**: Check `tsconfig.json` has correct paths configuration

## 💡 Pro Tips

1. Use React Query DevTools for debugging
2. Check browser console for API errors
3. Use TypeScript autocomplete for API methods
4. Leverage mock data fallback during development
5. Test with different user roles
6. Monitor network tab for API calls
7. Use error boundaries for better UX

## 🎯 Next Steps

1. Configure `.env.local`
2. Implement login UI
3. Test with backend
4. Integrate remaining pages
5. Add real-time updates
6. Deploy to staging

---

**Need help?** Check the full documentation files or example components.
