"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Activity, AlertTriangle, AppWindow, Clock, TrendingUp, Zap } from "lucide-react"
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useDashboardMetrics, type TimeRange } from "@/hooks/use-dashboard-metrics"
import { useAuth } from "@/hooks/use-auth"

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toString()
}

export default function OverviewPage() {
  const router = useRouter()
  const { user, isAuthenticated } = useAuth()
  const [range, setRange] = useState<TimeRange>('30d')
  const { metrics, isLoading, error } = useDashboardMetrics(range)

  // Show login prompt if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="text-center max-w-md">
          <h2 className="text-2xl font-semibold mb-2">Welcome to AdSDK Dashboard</h2>
          <p className="text-muted-foreground mb-6">
            Please log in to view your dashboard metrics
          </p>
          <div className="flex gap-3 justify-center">
            <Button onClick={() => router.push("/login")}>
              Sign In
            </Button>
            <Button variant="outline" onClick={() => router.push("/register")}>
              Create Account
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const kpis = metrics ? [
    {
      title: "Total Requests",
      value: formatNumber(metrics.totalRequests),
      description: `${range} total`,
      icon: Activity,
      trend: "+12.3%",
    },
    {
      title: "Error Rate",
      value: `${metrics.errorRate.toFixed(2)}%`,
      description: `${metrics.totalErrors.toLocaleString("en-US")} errors`,
      icon: AlertTriangle,
      trend: "-0.08%",
    },
    {
      title: user?.role === 'advertiser' ? "Active Campaigns" : "Active Apps",
      value: metrics.avgActiveApps.toString(),
      description: user?.role === 'advertiser' ? "campaigns running" : "apps registered",
      icon: AppWindow,
      trend: "+5",
    },
    {
      title: "Avg Latency",
      value: `${metrics.avgLatency}ms`,
      description: "p50 response time",
      icon: Clock,
      trend: "-3ms",
    },
    {
      title: "Impressions",
      value: formatNumber(metrics.totalImpressions),
      description: `${range} total`,
      icon: TrendingUp,
      trend: "+8.7%",
    },
    {
      title: user?.role === 'advertiser' ? "Total Spend" : "Revenue",
      value: `$${formatNumber(metrics.totalRevenue)}`,
      description: `${range} total`,
      icon: Zap,
      trend: "+15.2%",
    },
  ] : []

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Overview</h1>
          <p className="text-sm text-muted-foreground">
            Monitor your SDK performance and key metrics.
          </p>
        </div>
        <Tabs value={range} onValueChange={(v) => setRange(v as TimeRange)}>
          <TabsList>
            <TabsTrigger value="24h" disabled={isLoading}>24h</TabsTrigger>
            <TabsTrigger value="7d" disabled={isLoading}>7d</TabsTrigger>
            <TabsTrigger value="30d" disabled={isLoading}>30d</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Loading State */}
      {isLoading && !metrics && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-7 w-32" />
                <Skeleton className="h-3 w-20" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Error State */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>
            {error}
            <p className="text-xs mt-2">Make sure NEXT_PUBLIC_API_URL is configured in your .env.local file.</p>
          </AlertDescription>
        </Alert>
      )}

      {/* KPI Cards */}
      {metrics && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {kpis.map((kpi) => (
            <Card key={kpi.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {kpi.title}
                </CardTitle>
                <kpi.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{kpi.value}</div>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-xs text-muted-foreground">{kpi.description}</p>
                  <span className="text-xs font-medium text-chart-2">{kpi.trend}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Charts */}
      {metrics && (
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">API Requests</CardTitle>
            <CardDescription>Request volume over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={metrics.data}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => v.slice(5)}
                  className="text-muted-foreground"
                />
                <YAxis
                  tick={{ fontSize: 11 }}
                  tickFormatter={formatNumber}
                  className="text-muted-foreground"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    borderColor: "hsl(var(--border))",
                    color: "hsl(var(--popover-foreground))",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                  formatter={(value: number) => [value.toLocaleString(), "Requests"]}
                />
                <Area
                  type="monotone"
                  dataKey="requests"
                  stroke="hsl(var(--foreground))"
                  fill="hsl(var(--foreground) / 0.1)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Error Rate</CardTitle>
            <CardDescription>Errors as percentage of requests</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={metrics.data}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => v.slice(5)}
                  className="text-muted-foreground"
                />
                <YAxis
                  tick={{ fontSize: 11 }}
                  domain={[0, "auto"]}
                  className="text-muted-foreground"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    borderColor: "hsl(var(--border))",
                    color: "hsl(var(--popover-foreground))",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                  formatter={(value: number) => [value, "Errors"]}
                />
                <Line
                  type="monotone"
                  dataKey="errors"
                  stroke="hsl(var(--destructive))"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {user?.role === 'advertiser' ? 'Active Campaigns' : 'Active Applications'}
            </CardTitle>
            <CardDescription>
              {user?.role === 'advertiser' ? 'Daily active campaign count' : 'Daily active app count'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={metrics.data}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => v.slice(5)}
                  className="text-muted-foreground"
                />
                <YAxis tick={{ fontSize: 11 }} className="text-muted-foreground" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    borderColor: "hsl(var(--border))",
                    color: "hsl(var(--popover-foreground))",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                  formatter={(value: number) => [value, user?.role === 'advertiser' ? 'Campaigns' : 'Apps']}
                />
                <Bar
                  dataKey="activeApps"
                  fill="hsl(var(--foreground))"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              {user?.role === 'advertiser' ? 'Campaign Spend' : 'Revenue'}
            </CardTitle>
            <CardDescription>
              {user?.role === 'advertiser' ? 'Daily spend over time' : 'Daily revenue over time'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={metrics.data}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11 }}
                  tickFormatter={(v) => v.slice(5)}
                  className="text-muted-foreground"
                />
                <YAxis 
                  tick={{ fontSize: 11 }} 
                  className="text-muted-foreground"
                  tickFormatter={(value) => `$${formatNumber(value)}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    borderColor: "hsl(var(--border))",
                    color: "hsl(var(--popover-foreground))",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                  formatter={(value: number) => [`$${value.toLocaleString()}`, user?.role === 'advertiser' ? 'Spend' : 'Revenue']}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="hsl(var(--chart-2))"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
      )}
    </div>
  )
}
