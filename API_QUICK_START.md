# Project Polaris - Quick Start Guide

## Getting Started in 5 Minutes

### 1. Start the Backend

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env and set JWT_SECRET and REFRESH_TOKEN_SECRET

# Start MongoDB (if not running)
# mongod

# Start the server
npm run dev
```

Server will start at `http://localhost:3000`

### 2. Register a User

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "dev@example.com",
    "password": "SecurePass123!",
    "role": "developer",
    "companyName": "My Gaming Studio"
  }'
```

**Save the response:**
- `token` - JWT for dashboard access
- `apiKey` - For backend API calls

### 3. Create an App (Developer)

```bash
curl -X POST http://localhost:3000/api/developer/apps \
  -H "Content-Type: application/json" \
  -H "X-API-Key: YOUR_API_KEY" \
  -d '{
    "name": "My Awesome Game",
    "platform": "android",
    "category": "gaming"
  }'
```

**Save the `sdkKey` from response** - needed for SDK integration

### 4. Initialize SDK Session

```bash
curl -X POST http://localhost:3000/api/v1/init \
  -H "Content-Type: application/json" \
  -H "X-SDK-Key: YOUR_SDK_KEY" \
  -d '{
    "deviceId": "device-123",
    "platform": "android",
    "appVersion": "1.0.0"
  }'
```

### 5. Request an Ad

```bash
curl "http://localhost:3000/api/v1/ad-request?deviceId=device-123&adType=rewarded" \
  -H "X-SDK-Key: YOUR_SDK_KEY"
```

## Next.js Integration

### Install Dependencies

```bash
npm install @tanstack/react-query zustand
```

### Setup API Client

```typescript
// lib/api-client.ts
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || 'API Error');
  
  return data.data;
}
```

### Use in Components

```typescript
// app/campaigns/page.tsx
'use client';

import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';

export default function CampaignsPage() {
  const { data: campaigns } = useQuery({
    queryKey: ['campaigns'],
    queryFn: () => apiRequest('/advertiser/campaigns', {
      headers: { 'X-API-Key': process.env.NEXT_PUBLIC_API_KEY }
    })
  });

  return (
    <div>
      {campaigns?.map(campaign => (
        <div key={campaign._id}>{campaign.name}</div>
      ))}
    </div>
  );
}
```

## Key Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Developer Portal
- `GET /api/developer/apps` - List apps
- `POST /api/developer/apps` - Create app
- `GET /api/developer/apps/:id/revenue` - Get revenue

### Advertiser Portal
- `GET /api/advertiser/campaigns` - List campaigns
- `POST /api/advertiser/campaigns` - Create campaign
- `POST /api/advertiser/ads` - Create ad

### SDK
- `POST /api/v1/init` - Initialize session
- `POST /api/v1/track` - Track events
- `GET /api/v1/ad-request` - Request ad

### Admin
- `GET /api/admin/dashboard` - Dashboard stats
- `GET /api/admin/users` - List users
- `GET /api/admin/fraud-reports` - Fraud reports

## Documentation

- **Full API Docs:** See `FULL_API_INTEGRATION.md`
- **Swagger UI:** `http://localhost:3000/api/docs`
- **Postman Collection:** `postman-collection.json`

## Support

For issues or questions, check the full documentation or contact support.
