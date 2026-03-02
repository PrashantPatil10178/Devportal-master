# API Integration Testing Page

This page provides a comprehensive testing interface for the Project Polaris SDK API integration.

## Features

### 1. API Health Check
- Real-time backend connectivity monitoring
- Displays health status with timestamp
- Manual refresh capability

### 2. SDK Initialization
- Initialize SDK with device information
- Generates and stores session ID
- Session persistence across page reloads
- Copy session ID to clipboard

### 3. Event Tracking
Test all event types:
- **Impression Tracking**: Track ad impressions
- **Click Tracking**: Track ad clicks
- **Install Tracking**: Track app installs

All tracking requires SDK initialization first.

### 4. Ad Requests
Request different ad types:
- **Rewarded Ads**: Full-screen ads with rewards
- **Interstitial Ads**: Full-screen transition ads
- **Banner Ads**: Small rectangular ads

### 5. Configuration Display
View current configuration:
- API Base URL
- SDK Key (masked for security)
- Current session ID
- Copy any value to clipboard

## Usage

1. **Check API Health**: Verify backend is running
2. **Initialize SDK**: Click "Initialize SDK" to start a session
3. **Test Events**: Use tracking buttons to test event endpoints
4. **Request Ads**: Test different ad type requests
5. **View Results**: Each action displays success/error with full response data

## Environment Variables

Required in `.env.local`:
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api
NEXT_PUBLIC_SDK_KEY=your-sdk-key-here
```

## API Client Integration

This page uses:
- `lib/api-client.ts` - Main SDK API client
- `hooks/use-api.ts` - React hooks for API calls
- Automatic session management
- Error handling with detailed feedback

## Testing Flow

```
1. Health Check → Verify API is accessible
2. Initialize SDK → Get session ID
3. Track Events → Test impression/click/install
4. Request Ads → Test ad delivery
```

All responses are displayed with formatted JSON for debugging.
