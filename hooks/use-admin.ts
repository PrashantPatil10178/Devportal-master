/**
 * Admin Operations Hook
 * React Query hooks for admin-level operations
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api-client-v2'
import { useAuth } from './use-auth'
import type { User, RegisterRequest } from '@/types/api'

export function useAdminDashboard() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => api.admin.getDashboard(user?.apiKey || ''),
    enabled: !!user?.apiKey && user.role === 'admin',
    refetchInterval: 30000, // Refresh every 30 seconds
  })
}

export function useAdminUsers(params?: { role?: string; isActive?: boolean; page?: number; limit?: number }) {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin-users', params],
    queryFn: () => api.admin.listUsers(user?.apiKey || '', params),
    enabled: !!user?.apiKey && user.role === 'admin',
  })

  const createUser = useMutation({
    mutationFn: (data: RegisterRequest) =>
      api.admin.createUser(user?.apiKey || '', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
    },
  })

  const updateUser = useMutation({
    mutationFn: ({ userId, data }: { userId: string; data: Partial<User> }) =>
      api.admin.updateUser(user?.apiKey || '', userId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
    },
  })

  const deleteUser = useMutation({
    mutationFn: (userId: string) =>
      api.admin.deleteUser(user?.apiKey || '', userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
    },
  })

  return {
    users: data?.users,
    pagination: data?.pagination,
    isLoading,
    error,
    createUser,
    updateUser,
    deleteUser,
  }
}

export function useNetworkHealth() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['network-health'],
    queryFn: () => api.admin.getNetworkHealth(user?.apiKey || ''),
    enabled: !!user?.apiKey && user.role === 'admin',
    refetchInterval: 60000, // Refresh every minute
  })
}

export function useFraudReports(params?: { startDate?: string; endDate?: string }) {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['fraud-reports', params],
    queryFn: () => api.admin.getFraudReports(user?.apiKey || '', params),
    enabled: !!user?.apiKey && user.role === 'admin',
  })
}
