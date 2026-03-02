'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, AlertCircle, Loader2, Copy, Check } from 'lucide-react'
import { useHealthCheck, useTrackEvent, useAdRequest } from '@/hooks/use-api'
import { client } from '@/lib/api'

export default function IntegrationPage() {
  const [initialized, setInitialized] = useState(false)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [testResults, setTestResults] = useState<Record<string, any>>({})
  const [loading, setLoading] = useState<Record<string, boolean>>({})
  const [copied, setCopied] = useState<string | null>(null)

  const healthCheck = useHealthCheck()
  const { track } = useTrackEvent()
  const { requestAd } = useAdRequest()

  // Check if SDK is already initialized on mount
  useEffect(() => {
    const existingSessionId = client.sdk.getSessionId()
    if (existingSessionId) {
      setInitialized(true)
      setSessionId(existingSessionId)
    }
  }, [])

  const handleInitSDK = async () => {
    setLoading((prev) => ({ ...prev, init: true }))
    try {
      const response = await client.sdk.init({
        deviceId: 'test-device-123',
        platform: 'web',
        osVersion: navigator.userAgent,
        deviceModel: 'Web Browser',
        appVersion: '1.0.0',
        sdkVersion: '2.1.0',
        advertisingId: `ad-${Date.now()}`,
        country: 'US',
      })

      if (response.success && response.data) {
        setInitialized(true)
        setSessionId(response.data.sessionId)
        setTestResults((prev) => ({
          ...prev,
          init: { success: true, data: response.data },
        }))
      } else {
        setTestResults((prev) => ({
          ...prev,
          init: { success: false, error: response.error },
        }))
      }
    } catch (error) {
      setTestResults((prev) => ({
        ...prev,
        init: { 
          success: false, 
          error: error instanceof Error ? error.message : 'Unknown error' 
        },
      }))
    } finally {
      setLoading((prev) => ({ ...prev, init: false }))
    }
  }

  const handleTrackImpression = async () => {
    setLoading((prev) => ({ ...prev, impression: true }))
    try {
      const response = await client.sdk.trackImpression(
        'test-device-123',
        'campaign-123',
        'ad-456'
      )
      setTestResults((prev) => ({
        ...prev,
        impression: response,
      }))
    } catch (error) {
      setTestResults((prev) => ({
        ...prev,
        impression: { 
          success: false, 
          error: error instanceof Error ? error.message : 'Unknown error' 
        },
      }))
    } finally {
      setLoading((prev) => ({ ...prev, impression: false }))
    }
  }

  const handleTrackClick = async () => {
    setLoading((prev) => ({ ...prev, click: true }))
    try {
      const response = await client.sdk.trackClick(
        'test-device-123',
        'campaign-123',
        'ad-456'
      )
      setTestResults((prev) => ({
        ...prev,
        click: response,
      }))
    } catch (error) {
      setTestResults((prev) => ({
        ...prev,
        click: { 
          success: false, 
          error: error instanceof Error ? error.message : 'Unknown error' 
        },
      }))
    } finally {
      setLoading((prev) => ({ ...prev, click: false }))
    }
  }

  const handleTrackInstall = async () => {
    setLoading((prev) => ({ ...prev, install: true }))
    try {
      const response = await client.sdk.trackInstall('test-device-123', true)
      setTestResults((prev) => ({
        ...prev,
        install: response,
      }))
    } catch (error) {
      setTestResults((prev) => ({
        ...prev,
        install: { 
          success: false, 
          error: error instanceof Error ? error.message : 'Unknown error' 
        },
      }))
    } finally {
      setLoading((prev) => ({ ...prev, install: false }))
    }
  }

  const handleRequestAd = async () => {
    setLoading((prev) => ({ ...prev, adRequest: true }))
    try {
      const response = await client.sdk.requestAd({
        deviceId: 'test-device-123',
        adType: 'rewarded',
        platform: 'web',
        country: 'US',
      })
      setTestResults((prev) => ({
        ...prev,
        adRequest: response,
      }))
    } catch (error) {
      setTestResults((prev) => ({
        ...prev,
        adRequest: { 
          success: false, 
          error: error instanceof Error ? error.message : 'Unknown error' 
        },
      }))
    } finally {
      setLoading((prev) => ({ ...prev, adRequest: false }))
    }
  }

  const copyToClipboard = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(key)
      setTimeout(() => setCopied(null), 2000)
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  const renderResult = (key: string) => {
    const result = testResults[key]
    if (!result) return null

    return (
      <div className="mt-2 p-3 rounded-lg bg-muted/50">
        {result.success ? (
          <div className="flex gap-2 items-start">
            <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-green-900">Success</p>
              <pre className="text-xs text-green-800 mt-1 overflow-auto max-h-32 bg-green-50 p-2 rounded">
                {JSON.stringify(result.data, null, 2)}
              </pre>
            </div>
          </div>
        ) : (
          <div className="flex gap-2 items-start">
            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-red-900">Error</p>
              <p className="text-xs text-red-800 mt-1 bg-red-50 p-2 rounded break-words">
                {result.error}
              </p>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">API Integration</h1>
        <p className="text-sm text-muted-foreground">
          Test and configure your backend API connection
        </p>
      </div>

      {/* Health Status */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">API Health</CardTitle>
          <CardDescription>Backend connectivity status</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-2">
            {healthCheck.loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-amber-600" />
                <span className="text-sm text-muted-foreground">Checking...</span>
              </>
            ) : healthCheck.error ? (
              <>
                <AlertCircle className="h-4 w-4 text-red-600" />
                <span className="text-sm text-red-600">Error: {healthCheck.error}</span>
              </>
            ) : healthCheck.data?.status === 'healthy' ? (
              <>
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm text-green-600">Healthy</span>
                <Badge variant="outline" className="ml-2">
                  {new Date(healthCheck.data?.timestamp).toLocaleTimeString()}
                </Badge>
              </>
            ) : null}
          </div>
          <Button 
            onClick={healthCheck.refetch} 
            variant="outline" 
            size="sm"
            disabled={healthCheck.loading}
          >
            {healthCheck.loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Refresh Status
          </Button>
        </CardContent>
      </Card>

      {/* SDK Initialization */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">SDK Initialization</CardTitle>
          <CardDescription>Initialize SDK with device information</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Button
            onClick={handleInitSDK}
            disabled={loading.init || initialized}
            className="w-full sm:w-auto"
          >
            {loading.init && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {initialized ? 'SDK Initialized' : 'Initialize SDK'}
          </Button>
          {initialized && sessionId && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription className="flex items-center justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <span className="block text-sm">SDK initialized successfully</span>
                  <code className="text-xs bg-muted px-2 py-1 rounded mt-1 inline-block break-all">
                    Session: {sessionId}
                  </code>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(sessionId, 'session')}
                  className="flex-shrink-0"
                >
                  {copied === 'session' ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </AlertDescription>
            </Alert>
          )}
          {renderResult('init')}
        </CardContent>
      </Card>

      {/* Tracking Events */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Track Events</CardTitle>
          <CardDescription>Test event tracking functionality</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Button
              onClick={handleTrackImpression}
              disabled={loading.impression || !initialized}
              variant="outline"
            >
              {loading.impression && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Track Impression
            </Button>
            <Button
              onClick={handleTrackClick}
              disabled={loading.click || !initialized}
              variant="outline"
            >
              {loading.click && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Track Click
            </Button>
            <Button
              onClick={handleTrackInstall}
              disabled={loading.install || !initialized}
              variant="outline"
            >
              {loading.install && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Track Install
            </Button>
          </div>
          {!initialized && (
            <Alert className="border-amber-200 bg-amber-50">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-800">
                Initialize SDK first to track events
              </AlertDescription>
            </Alert>
          )}
          {renderResult('impression')}
          {renderResult('click')}
          {renderResult('install')}
        </CardContent>
      </Card>

      {/* Ad Request */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ad Requests</CardTitle>
          <CardDescription>Request ads based on targeting criteria</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Button
              onClick={handleRequestAd}
              disabled={loading.adRequest}
              variant="outline"
            >
              {loading.adRequest && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Rewarded Ad
            </Button>
            <Button
              onClick={() => {
                setLoading((prev) => ({ ...prev, adRequest: true }))
                client.sdk.requestAd({
                  deviceId: 'test-device-123',
                  adType: 'interstitial',
                  platform: 'web',
                  country: 'US',
                }).then(response => {
                  setTestResults((prev) => ({ ...prev, adRequest: response }))
                }).finally(() => {
                  setLoading((prev) => ({ ...prev, adRequest: false }))
                })
              }}
              disabled={loading.adRequest}
              variant="outline"
            >
              {loading.adRequest && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Interstitial Ad
            </Button>
            <Button
              onClick={() => {
                setLoading((prev) => ({ ...prev, adRequest: true }))
                client.sdk.requestAd({
                  deviceId: 'test-device-123',
                  adType: 'banner',
                  platform: 'web',
                  country: 'US',
                }).then(response => {
                  setTestResults((prev) => ({ ...prev, adRequest: response }))
                }).finally(() => {
                  setLoading((prev) => ({ ...prev, adRequest: false }))
                })
              }}
              disabled={loading.adRequest}
              variant="outline"
            >
              {loading.adRequest && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Banner Ad
            </Button>
          </div>
          {renderResult('adRequest')}
        </CardContent>
      </Card>

      {/* Configuration Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Configuration</CardTitle>
          <CardDescription>Backend API configuration details</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center gap-4">
              <span className="text-muted-foreground">Base URL:</span>
              <div className="flex items-center gap-2">
                <code className="text-xs bg-muted px-2 py-1 rounded">
                  {process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/api'}
                </code>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(
                    process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3000/api',
                    'baseUrl'
                  )}
                >
                  {copied === 'baseUrl' ? (
                    <Check className="h-3 w-3" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                </Button>
              </div>
            </div>
            <div className="flex justify-between items-center gap-4">
              <span className="text-muted-foreground">SDK Key:</span>
              <div className="flex items-center gap-2">
                <code className="text-xs bg-muted px-2 py-1 rounded">
                  {process.env.NEXT_PUBLIC_SDK_KEY ? '***' + process.env.NEXT_PUBLIC_SDK_KEY.slice(-4) : 'Not configured'}
                </code>
                {process.env.NEXT_PUBLIC_SDK_KEY && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(
                      process.env.NEXT_PUBLIC_SDK_KEY || '',
                      'sdkKey'
                    )}
                  >
                    {copied === 'sdkKey' ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </Button>
                )}
              </div>
            </div>
            {sessionId && (
              <div className="flex justify-between items-center gap-4">
                <span className="text-muted-foreground">Current Session:</span>
                <div className="flex items-center gap-2">
                  <code className="text-xs bg-muted px-2 py-1 rounded max-w-[200px] truncate">
                    {sessionId}
                  </code>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(sessionId, 'currentSession')}
                  >
                    {copied === 'currentSession' ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                  </Button>
                </div>
              </div>
            )}
            <Alert className="mt-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Configure <code className="text-xs">NEXT_PUBLIC_API_BASE_URL</code> and{' '}
                <code className="text-xs">NEXT_PUBLIC_SDK_KEY</code> in your <code className="text-xs">.env.local</code> file.
              </AlertDescription>
            </Alert>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
