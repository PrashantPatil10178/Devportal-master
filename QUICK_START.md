# Quick Start Guide - Project Polaris Developer Portal

Get up and running with the Project Polaris Developer Portal in minutes.

## Prerequisites

- Node.js 18+ installed
- npm or pnpm package manager
- Backend API server running (or API URL configured)

## Installation

```bash
# Clone the repository (if not already done)
git clone <repository-url>
cd devportal-main

# Install dependencies
npm install
# or
pnpm install
```

## Configuration

1. Copy the example environment file:
```bash
copy .env.example .env.local
```

2. Edit `.env.local` with your configuration:
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api
NEXT_PUBLIC_SDK_KEY=your-sdk-key-here
```

## Running the Application

```bash
# Development mode
npm run dev
# or
pnpm dev

# Open browser to http://localhost:3000
```

## First Steps

### 1. Test API Connection
Navigate to `/integration` to verify your API connection:
- Check API health status
- Initialize SDK
- Test event tracking
- Request sample ads

### 2. Create an Account
Go to `/register` and create a new account:
- Choose your role (Developer, Advertiser, or Admin)
- Provide email and password
- Complete registration

### 3. Explore the Dashboard
After login, you'll see the main dashboard:
- View metrics based on your role
- Access navigation sidebar
- Explore different sections

## User Roles

### Developer
- Create and manage apps
- Generate SDK keys
- View revenue reports
- Monitor app health

### Advertiser
- Create ad campaigns
- Set budgets and targeting
- Track campaign performance
- Manage ad creatives

### Admin
- View network health
- Manage all users
- Access fraud reports
- System-wide monitoring

## Key Features

### SDK Management (`/sdk-management`)
```typescript
// Create a new app
const app = await client.developer.createApp(apiKey, {
  name: 'My Game',
  platform: 'android',
  packageName: 'com.example.game'
})

// Get SDK key
console.log(app.sdkKey)
```

### Campaign Management
```typescript
// Create a campaign
const campaign = await client.advertiser.createCampaign(apiKey, {
  name: 'Summer Sale',
  budget: { total: 10000, daily: 500 },
  targeting: { countries: ['US', 'CA'] }
})
```

### Webhook Configuration (`/webhooks`)
```typescript
// Create a webhook
const webhook = await client.webhooks.create(apiKey, {
  url: 'https://your-server.com/webhook',
  events: ['impression', 'click'],
  isActive: true
})
```

## API Client Usage

### Import the Client
```typescript
import { client } from '@/lib/api'
```

### SDK Operations
```typescript
// Initialize SDK
const session = await client.sdk.init({
  deviceId: 'device-123',
  platform: 'web',
  osVersion: '1.0',
  deviceModel: 'Browser',
  appVersion: '1.0.0',
  sdkVersion: '2.1.0',
  advertisingId: 'ad-123',
  country: 'US'
})

// Track events
await client.sdk.trackImpression('device-123', 'campaign-123', 'ad-456')
await client.sdk.trackClick('device-123', 'campaign-123', 'ad-456')

// Request ads
const ad = await client.sdk.requestAd({
  deviceId: 'device-123',
  adType: 'rewarded',
  platform: 'web',
  country: 'US'
})
```

### Admin Operations
```typescript
// Get dashboard stats
const stats = await client.admin.getDashboard(apiKey)

// List users
const users = await client.admin.listUsers(apiKey, {
  role: 'developer',
  page: 1,
  limit: 10
})

// Network health
const health = await client.admin.getNetworkHealth(apiKey)
```

### Developer Operations
```typescript
// List apps
const apps = await client.developer.listApps(apiKey)

// Get app revenue
const revenue = await client.developer.getAppRevenue(apiKey, appId, {
  startDate: '2024-01-01',
  endDate: '2024-01-31',
  granularity: 'daily'
})

// Regenerate SDK key
const newKey = await client.developer.regenerateSDKKey(apiKey, appId, 'Security rotation')
```

## Using React Hooks

### Authentication
```typescript
import { useAuth } from '@/hooks/use-auth'

function MyComponent() {
  const { user, login, logout, isAuthenticated } = useAuth()
  
  const handleLogin = async () => {
    await login('user@example.com', 'password')
  }
  
  return <div>{user?.email}</div>
}
```

### Apps Management
```typescript
import { useApps } from '@/hooks/use-apps'

function AppsPage() {
  const { apps, isLoading, createApp, updateApp } = useApps()
  
  const handleCreate = async () => {
    await createApp.mutateAsync({
      name: 'New App',
      platform: 'ios'
    })
  }
  
  return <div>{apps?.map(app => <div key={app._id}>{app.name}</div>)}</div>
}
```

### Campaigns
```typescript
import { useCampaigns } from '@/hooks/use-campaigns'

function CampaignsPage() {
  const { campaigns, isLoading, createCampaign } = useCampaigns()
  
  return <div>{campaigns?.map(c => <div key={c._id}>{c.name}</div>)}</div>
}
```

## Troubleshooting

### API Connection Issues
1. Verify backend API is running
2. Check `NEXT_PUBLIC_API_BASE_URL` in `.env.local`
3. Test connection at `/integration`
4. Check browser console for errors

### Authentication Issues
1. Clear browser storage (localStorage)
2. Verify credentials
3. Check token expiration
4. Ensure backend auth endpoints are working

### Build Errors
```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules
npm install

# Rebuild
npm run build
```

## Development Tips

### Hot Reload
The development server supports hot reload. Changes to files will automatically refresh the browser.

### TypeScript
All API calls are fully typed. Use TypeScript's autocomplete for available methods and parameters.

### Error Handling
```typescript
try {
  const data = await client.api.someMethod(...)
} catch (error) {
  if (error instanceof APIError) {
    console.error('API Error:', error.statusCode, error.message)
  } else {
    console.error('Network Error:', error)
  }
}
```

### React Query DevTools
Install React Query DevTools for debugging:
```bash
npm install @tanstack/react-query-devtools
```

## Production Deployment

### Build for Production
```bash
npm run build
npm start
```

### Environment Variables
Set production environment variables:
```env
NEXT_PUBLIC_API_BASE_URL=https://api.yourproduction.com
NEXT_PUBLIC_SDK_KEY=production-sdk-key
NODE_ENV=production
```

### Deployment Platforms
- Vercel (recommended for Next.js)
- Netlify
- AWS Amplify
- Docker container
- Traditional hosting

## Resources

- **Full API Documentation**: `FULL_API_INTEGRATION.md`
- **Integration Status**: `INTEGRATION_COMPLETE_FINAL.md`
- **Auth Guide**: `AUTH_INTEGRATION_COMPLETE.md`
- **SDK Guide**: `SDK_MANAGEMENT_INTEGRATION.md`

## Support

For help:
1. Check the integration testing page (`/integration`)
2. Review documentation files
3. Check browser console
4. Verify environment configuration

## Next Steps

1. ✅ Complete initial setup
2. ✅ Test API connection
3. ✅ Create user account
4. ✅ Explore dashboard
5. Create your first app
6. Set up webhooks
7. Create a campaign
8. Integrate SDK into your application

Happy coding! 🚀
