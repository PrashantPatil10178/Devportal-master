# Setup Instructions for API Integration

## Prerequisites

Make sure you have the following installed:
- Node.js 18+ 
- pnpm (already configured in package.json)

## Installation Steps

### 1. Install Required Dependencies

```bash
pnpm add @tanstack/react-query @tanstack/react-query-devtools zustand
```

### 2. Configure Environment Variables

Create or update `.env.local`:

```bash
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3000/api

# For Production
# NEXT_PUBLIC_API_URL=https://api.yourplatform.com/api
```

### 3. Verify Installation

Run the development server:

```bash
pnpm dev
```

The app should start at `http://localhost:3000`

## What's Been Integrated

### ✅ Complete API Client
- **File**: `lib/api-client-v2.ts`
- All endpoints from FULL_API_INTEGRATION.md
- Type-safe with full TypeScript support
- Automatic error handling
- Rate limit retry logic

### ✅ React Hooks
- `hooks/use-auth.ts` - Authentication with Zustand
- `hooks/use-campaigns.ts` - Campaign management
- `hooks/use-apps.ts` - App management
- `hooks/use-webhooks.ts` - Webhook operations
- `hooks/use-admin.ts` - Admin operations

### ✅ Type Definitions
- **File**: `types/api.ts`
- Complete TypeScript types for all API responses
- Request/response interfaces
- Enum types for status values

### ✅ Example Components
- `components/examples/campaign-manager.tsx` - Full featured example

### ✅ Providers Setup
- React Query configured with sensible defaults
- Theme provider for dark/light mode
- Dashboard state management
- Toast notifications

## Quick Test

After installation, you can test the integration:

### 1. Test Authentication

```typescript
// In any component
import { useAuth } from '@/hooks/use-auth'

function TestAuth() {
  const { login, user, isAuthenticated } = useAuth()
  
  const handleLogin = async () => {
    try {
      await login('test@example.com', 'password')
      console.log('Logged in:', user)
    } catch (error) {
      console.error('Login failed:', error)
    }
  }
  
  return (
    <button onClick={handleLogin}>
      {isAuthenticated ? `Logged in as ${user?.email}` : 'Login'}
    </button>
  )
}
```

### 2. Test API Calls

```typescript
// Direct API call
import { api } from '@/lib/api-client-v2'

async function testAPI() {
  try {
    const campaigns = await api.advertiser.listCampaigns('your-api-key')
    console.log('Campaigns:', campaigns)
  } catch (error) {
    console.error('API Error:', error)
  }
}
```

### 3. Test with Hooks

```typescript
import { useCampaigns } from '@/hooks/use-campaigns'

function TestCampaigns() {
  const { campaigns, isLoading, error } = useCampaigns()
  
  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>
  
  return (
    <div>
      {campaigns?.map(campaign => (
        <div key={campaign._id}>{campaign.name}</div>
      ))}
    </div>
  )
}
```

## API Endpoints Available

### Authentication
- ✅ Register
- ✅ Login
- ✅ Get Profile
- ✅ Update Profile
- ✅ Change Password
- ✅ Regenerate API Key
- ✅ Logout

### SDK Operations
- ✅ Initialize Session
- ✅ Track Events
- ✅ Request Ads

### Admin Portal
- ✅ Dashboard Stats
- ✅ User Management (CRUD)
- ✅ App Management
- ✅ Campaign Management
- ✅ Fraud Reports
- ✅ Network Health

### Advertiser Portal
- ✅ Campaign Management (CRUD)
- ✅ Campaign Performance
- ✅ Ad Creative Management (CRUD)

### Developer Portal
- ✅ App Management (CRUD)
- ✅ App Revenue Reports
- ✅ App Health Monitoring
- ✅ SDK Key Regeneration

### Webhooks
- ✅ List/Create/Update/Delete
- ✅ Webhook Metrics
- ✅ Dead Letter Queue Management

### Feature Flags
- ✅ List/Create/Update/Delete
- ✅ App Overrides
- ✅ Audit History

### Health Monitoring
- ✅ Thresholds Management
- ✅ Alerts
- ✅ Health Checks
- ✅ Baselines

### Fraud Management
- ✅ Device History
- ✅ Ban/Unban Devices
- ✅ Statistics
- ✅ Ban Status Check

### Spend Velocity
- ✅ Get Velocity Data
- ✅ Abnormal Campaigns
- ✅ Throttle Management
- ✅ Statistics

### Config Versioning
- ✅ Version History
- ✅ Rollback
- ✅ Compare Versions
- ✅ Statistics

### Job Processing
- ✅ Create/List Jobs
- ✅ Job Statistics
- ✅ Retry/Cancel Jobs
- ✅ Cleanup

### Audit Logs
- ✅ Search Logs
- ✅ Audit Trail
- ✅ User Activity
- ✅ Suspicious Activity Detection
- ✅ Export
- ✅ Integrity Verification
- ✅ Compliance Reports

### Migrations
- ✅ Status/List
- ✅ Run Migrations
- ✅ Rollback
- ✅ Create Migration
- ✅ Verify Integrity
- ✅ Statistics

## Troubleshooting

### Issue: "Module not found: @tanstack/react-query"

**Solution**: Install dependencies
```bash
pnpm add @tanstack/react-query @tanstack/react-query-devtools zustand
```

### Issue: API calls failing with CORS errors

**Solution**: Make sure your backend API has CORS configured:
```javascript
// In your backend
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}))
```

### Issue: "Cannot find module '@/lib/api-client-v2'"

**Solution**: Make sure TypeScript paths are configured in `tsconfig.json`:
```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

### Issue: Authentication not persisting

**Solution**: The auth hook uses localStorage. Make sure:
1. You're using the hook in a client component (`'use client'`)
2. localStorage is available (not in SSR context)

## Next Steps

1. ✅ Install dependencies
2. ✅ Configure environment variables
3. ✅ Test authentication flow
4. ✅ Replace existing API calls with new client
5. ✅ Add error boundaries
6. ✅ Implement loading states
7. ✅ Add user feedback (toasts)

## Documentation

- **API Reference**: See `FULL_API_INTEGRATION.md`
- **Integration Guide**: See `API_INTEGRATION_README.md`
- **Quick Start**: See `API_QUICK_START.md`
- **Type Definitions**: See `types/api.ts`

## Support

If you encounter any issues:
1. Check the console for error messages
2. Verify environment variables are set
3. Ensure backend API is running
4. Check network tab in browser DevTools
5. Review the example components for reference

## Example Usage in Pages

Replace your existing pages with the new hooks:

```typescript
// app/campaigns/page.tsx
'use client'

import { useCampaigns } from '@/hooks/use-campaigns'
import { CampaignManager } from '@/components/examples/campaign-manager'

export default function CampaignsPage() {
  return <CampaignManager />
}
```

That's it! Your dashboard is now fully integrated with the Project Polaris API.
