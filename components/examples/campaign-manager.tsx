/**
 * Campaign Manager Component
 * Example of full API integration with the new client
 */

'use client'

import { useState } from 'react'
import { useCampaigns, useCampaignPerformance } from '@/hooks/use-campaigns'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Loader2, Plus, TrendingUp, DollarSign, Eye, MousePointer } from 'lucide-react'
import type { Campaign, CreateCampaignRequest } from '@/types/api'

export function CampaignManager() {
  const { campaigns, isLoading, createCampaign, updateCampaign } = useCampaigns()
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null)

  const handleCreateCampaign = async () => {
    const newCampaign: CreateCampaignRequest = {
      name: 'New Campaign',
      status: 'draft',
      budget: {
        total: 10000,
        daily: 500,
      },
      pricing: {
        model: 'cpm',
        bid: 5.0,
      },
      targeting: {
        platforms: ['android', 'ios'],
        countries: ['US', 'CA'],
      },
      schedule: {
        startDate: new Date().toISOString(),
        timezone: 'America/New_York',
      },
    }

    try {
      await createCampaign.mutateAsync(newCampaign)
    } catch (error) {
      console.error('Failed to create campaign:', error)
    }
  }

  const handlePauseCampaign = async (campaignId: string) => {
    try {
      await updateCampaign.mutateAsync({
        id: campaignId,
        data: { status: 'paused' },
      })
    } catch (error) {
      console.error('Failed to pause campaign:', error)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Campaigns</h2>
          <p className="text-sm text-muted-foreground">
            Manage your advertising campaigns
          </p>
        </div>
        <Button onClick={handleCreateCampaign} disabled={createCampaign.isPending}>
          {createCampaign.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <Plus className="h-4 w-4 mr-2" />
          )}
          Create Campaign
        </Button>
      </div>

      <div className="grid gap-4">
        {campaigns?.map((campaign) => (
          <Card key={campaign._id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>{campaign.name}</CardTitle>
                  <CardDescription>
                    {campaign.pricing.model.toUpperCase()} - ${campaign.pricing.bid}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      campaign.status === 'active'
                        ? 'default'
                        : campaign.status === 'paused'
                        ? 'secondary'
                        : 'outline'
                    }
                  >
                    {campaign.status}
                  </Badge>
                  {campaign.status === 'active' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handlePauseCampaign(campaign._id)}
                      disabled={updateCampaign.isPending}
                    >
                      Pause
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Budget</p>
                  <p className="text-lg font-semibold">
                    ${campaign.budget.spent.toLocaleString()} / $
                    {campaign.budget.total.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Daily Budget</p>
                  <p className="text-lg font-semibold">
                    ${campaign.budget.daily?.toLocaleString() || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Platforms</p>
                  <p className="text-sm">
                    {campaign.targeting.platforms?.join(', ') || 'All'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Countries</p>
                  <p className="text-sm">
                    {campaign.targeting.countries?.join(', ') || 'All'}
                  </p>
                </div>
              </div>
              <Button
                variant="link"
                className="mt-4 p-0"
                onClick={() => setSelectedCampaign(campaign)}
              >
                View Performance →
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedCampaign && (
        <CampaignPerformanceView campaign={selectedCampaign} />
      )}
    </div>
  )
}

function CampaignPerformanceView({ campaign }: { campaign: Campaign }) {
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d'>('7d')
  
  const startDate = new Date()
  startDate.setDate(startDate.getDate() - (dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90))
  
  const { data: performance, isLoading } = useCampaignPerformance(
    campaign._id,
    startDate.toISOString().split('T')[0],
    new Date().toISOString().split('T')[0]
  )

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-8">
          <Loader2 className="h-8 w-8 animate-spin" />
        </CardContent>
      </Card>
    )
  }

  if (!performance) return null

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Campaign Performance</CardTitle>
            <CardDescription>{campaign.name}</CardDescription>
          </div>
          <Tabs value={dateRange} onValueChange={(v) => setDateRange(v as any)}>
            <TabsList>
              <TabsTrigger value="7d">7 Days</TabsTrigger>
              <TabsTrigger value="30d">30 Days</TabsTrigger>
              <TabsTrigger value="90d">90 Days</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Eye className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Impressions</p>
              <p className="text-2xl font-bold">
                {performance.impressions.toLocaleString()}
              </p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <MousePointer className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Clicks</p>
              <p className="text-2xl font-bold">
                {performance.clicks.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground">CTR: {performance.ctr}</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <TrendingUp className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Installs</p>
              <p className="text-2xl font-bold">
                {performance.installs.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground">CVR: {performance.cvr}</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <div className="p-2 bg-orange-100 rounded-lg">
              <DollarSign className="h-5 w-5 text-orange-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Spend</p>
              <p className="text-2xl font-bold">
                ${performance.spend.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
