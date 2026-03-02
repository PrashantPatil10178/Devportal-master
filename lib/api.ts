/**
 * Unified API Client for Project Polaris
 * Combines SDK API (api-client.ts) and Admin/Developer API (api-client-v2.ts)
 */

import apiClient from './api-client'
import apiV2 from './api-client-v2'

// Re-export the complete API v2 for admin/developer/advertiser operations
export const api = apiV2

// Re-export SDK client for backward compatibility
export const sdkClient = apiClient

// Unified client with both SDK and API v2 methods
export const client = {
  // SDK Methods (for integration testing and SDK operations)
  sdk: {
    healthCheck: () => apiClient.healthCheck(),
    init: (deviceInfo: Parameters<typeof apiClient.init>[0]) => apiClient.init(deviceInfo),
    trackEvent: (payload: Parameters<typeof apiClient.trackEvent>[0]) => apiClient.trackEvent(payload),
    trackImpression: (deviceId: string, campaignId: string, adId: string) => 
      apiClient.trackImpression(deviceId, campaignId, adId),
    trackClick: (deviceId: string, campaignId: string, adId: string) => 
      apiClient.trackClick(deviceId, campaignId, adId),
    trackInstall: (deviceId: string, isFirstSession?: boolean) => 
      apiClient.trackInstall(deviceId, isFirstSession),
    trackReward: (deviceId: string, campaignId: string, adId: string, rewardType: string, rewardAmount: number, validationNonce: string) =>
      apiClient.trackReward(deviceId, campaignId, adId, rewardType, rewardAmount, validationNonce),
    requestAd: (params: Parameters<typeof apiClient.requestAd>[0]) => apiClient.requestAd(params),
    getSessionId: () => apiClient.getSessionId(),
    setSessionId: (sessionId: string) => apiClient.setSessionId(sessionId),
  },

  // API v2 Methods (for admin/developer/advertiser operations)
  auth: apiV2.auth,
  admin: apiV2.admin,
  advertiser: apiV2.advertiser,
  developer: apiV2.developer,
  webhooks: apiV2.webhooks,
  featureFlags: apiV2.featureFlags,
  health: apiV2.health,
  fraud: apiV2.fraud,
  velocity: apiV2.velocity,
  config: apiV2.config,
  jobs: apiV2.jobs,
  auditLogs: apiV2.auditLogs,
  migrations: apiV2.migrations,
}

export default client
