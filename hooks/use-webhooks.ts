/**
 * Webhook Management Hook
 * React Query hooks for webhook operations
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client-v2'
import { useAuth } from './use-auth'
import type { Webhook, CreateWebhookRequest, UpdateWebhookRequest } from '@/types/api'

export function useWebhooks() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const { data: webhooks, isLoading, error } = useQuery({
    queryKey: ['webhooks'],
    queryFn: () => api.webhooks.list(user?.apiKey || ''),
    enabled: !!user?.apiKey,
  })

  const createWebhook = useMutation({
    mutationFn: (data: CreateWebhookRequest) =>
      api.webhooks.create(user?.apiKey || '', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['webhooks'] })
    },
  })

  const updateWebhook = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateWebhookRequest }) =>
      api.webhooks.update(user?.apiKey || '', id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['webhooks'] })
    },
  })

  const deleteWebhook = useMutation({
    mutationFn: (id: string) =>
      api.webhooks.delete(user?.apiKey || '', id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['webhooks'] })
    },
  })

  return {
    webhooks,
    isLoading,
    error,
    createWebhook,
    updateWebhook,
    deleteWebhook,
  }
}

export function useWebhookMetrics(webhookId: string, params?: { startDate?: string; endDate?: string }) {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['webhook-metrics', webhookId, params],
    queryFn: () => api.webhooks.getMetrics(user?.apiKey || '', webhookId, params),
    enabled: !!user?.apiKey && !!webhookId,
  })
}

export function useWebhookDLQ(params?: { status?: string; limit?: number; page?: number }) {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const { data: dlqItems, isLoading } = useQuery({
    queryKey: ['webhook-dlq', params],
    queryFn: () => api.webhooks.getDLQ(user?.apiKey || '', params),
    enabled: !!user?.apiKey,
  })

  const retryDLQ = useMutation({
    mutationFn: (itemId: string) =>
      api.webhooks.retryDLQ(user?.apiKey || '', itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['webhook-dlq'] })
    },
  })

  const abandonDLQ = useMutation({
    mutationFn: ({ itemId, notes }: { itemId: string; notes?: string }) =>
      api.webhooks.abandonDLQ(user?.apiKey || '', itemId, notes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['webhook-dlq'] })
    },
  })

  return {
    dlqItems,
    isLoading,
    retryDLQ,
    abandonDLQ,
  }
}
