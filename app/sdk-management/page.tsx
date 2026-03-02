"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Eye,
  EyeOff,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Edit,
  MoreVertical,
  Activity,
  AlertCircle,
  Loader2,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { useAuth } from "@/hooks/use-auth"
import { useApps, useAppHealth } from "@/hooks/use-apps"
import { useDashboard } from "@/lib/store"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import type { App, Platform, AppStatus } from "@/types/api"

const statusStyles: Record<AppStatus, string> = {
  active: "bg-chart-2/15 text-chart-2 border-chart-2/30",
  paused: "bg-muted text-muted-foreground border-border",
  archived: "bg-destructive/15 text-destructive border-destructive/30",
}

type SortKey = "name" | "platform" | "status" | "createdAt"

function KeyDisplay({ label, value }: { label: string; value: string }) {
  const [visible, setVisible] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(value)
    setCopied(true)
    toast.success("SDK key copied to clipboard")
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex items-center gap-2 min-w-0">
      <span className="text-xs text-muted-foreground shrink-0">{label}:</span>
      <code className="text-xs font-mono truncate text-foreground">
        {visible ? value : `${"*".repeat(8)}...${value.slice(-4)}`}
      </code>
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6 shrink-0"
        onClick={() => setVisible(!visible)}
      >
        {visible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
        <span className="sr-only">{visible ? "Hide" : "Show"} key</span>
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6 shrink-0"
        onClick={handleCopy}
      >
        {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
        <span className="sr-only">Copy key</span>
      </Button>
    </div>
  )
}

function AppHealthIndicator({ appId }: { appId: string }) {
  const { data: health } = useAppHealth(appId)

  if (!health) return null

  const statusColor = {
    healthy: "text-chart-2",
    warning: "text-chart-4",
    critical: "text-destructive",
  }[health.status]

  return (
    <div className="flex items-center gap-1">
      <Activity className={cn("h-3 w-3", statusColor)} />
      <span className="text-xs text-muted-foreground capitalize">{health.status}</span>
    </div>
  )
}

export default function SdkManagementPage() {
  const router = useRouter()
  const { user, isAuthenticated } = useAuth()
  const { environment } = useDashboard()
  const { apps, isLoading, error, createApp, updateApp, regenerateSDKKey } = useApps()
  
  const [search, setSearch] = useState("")
  const [sortKey, setSortKey] = useState<SortKey>("name")
  const [sortAsc, setSortAsc] = useState(true)
  const [page, setPage] = useState(1)
  const [createOpen, setCreateOpen] = useState(false)
  const [editingApp, setEditingApp] = useState<App | null>(null)
  const [deletingApp, setDeletingApp] = useState<App | null>(null)
  const [regeneratingApp, setRegeneratingApp] = useState<App | null>(null)
  
  // Form state
  const [formData, setFormData] = useState({
    name: "",
    platform: "android" as Platform,
    packageName: "",
    category: "",
  })

  const pageSize = 10

  // Redirect if not authenticated
  if (!isAuthenticated) {
    router.push("/login")
    return null
  }

  // Check if user is developer or admin
  if (user?.role !== "developer" && user?.role !== "admin") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <AlertCircle className="h-12 w-12 text-muted-foreground" />
        <div className="text-center">
          <h2 className="text-2xl font-semibold mb-2">Access Denied</h2>
          <p className="text-muted-foreground">
            SDK Management is only available for developers and administrators.
          </p>
        </div>
      </div>
    )
  }

  const filtered = useMemo(() => {
    if (!apps) return []
    
    let result = apps
    if (search) {
      const lower = search.toLowerCase()
      result = result.filter(
        (a) =>
          a.name.toLowerCase().includes(lower) ||
          (a.packageName && a.packageName.toLowerCase().includes(lower)) ||
          a.platform.toLowerCase().includes(lower)
      )
    }
    result.sort((a, b) => {
      const aVal = a[sortKey]
      const bVal = b[sortKey]
      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
      }
      return sortAsc ? Number(aVal) - Number(bVal) : Number(bVal) - Number(aVal)
    })
    return result
  }, [apps, search, sortKey, sortAsc])

  const totalPages = Math.ceil(filtered.length / pageSize)
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc)
    } else {
      setSortKey(key)
      setSortAsc(true)
    }
  }

  const handleCreate = async () => {
    if (!formData.name.trim()) {
      toast.error("App name is required")
      return
    }

    try {
      await createApp.mutateAsync(formData)
      toast.success("App created successfully!")
      setCreateOpen(false)
      setFormData({
        name: "",
        platform: "android",
        packageName: "",
        category: "",
      })
    } catch (err: any) {
      toast.error(err.message || "Failed to create app")
    }
  }

  const handleUpdate = async () => {
    if (!editingApp) return

    try {
      await updateApp.mutateAsync({
        appId: editingApp._id,
        data: {
          name: formData.name,
          status: editingApp.status,
        },
      })
      toast.success("App updated successfully!")
      setEditingApp(null)
    } catch (err: any) {
      toast.error(err.message || "Failed to update app")
    }
  }

  const handleRegenerateKey = async (app: App) => {
    try {
      const result = await regenerateSDKKey.mutateAsync({
        appId: app._id,
        reason: "Manual regeneration from dashboard",
      })
      toast.success("SDK key regenerated successfully!")
      setRegeneratingApp(null)
    } catch (err: any) {
      toast.error(err.message || "Failed to regenerate SDK key")
    }
  }

  const handleStatusChange = async (app: App, newStatus: AppStatus) => {
    try {
      await updateApp.mutateAsync({
        appId: app._id,
        data: { status: newStatus },
      })
      toast.success(`App ${newStatus === "active" ? "activated" : newStatus}`)
    } catch (err: any) {
      toast.error(err.message || "Failed to update app status")
    }
  }

  const openEditDialog = (app: App) => {
    setEditingApp(app)
    setFormData({
      name: app.name,
      platform: app.platform,
      packageName: app.packageName || "",
      category: app.category || "",
    })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">SDK Management</h1>
          <p className="text-sm text-muted-foreground">
            Manage your applications and SDK keys.
          </p>
        </div>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1.5">
              <Plus className="h-4 w-4" />
              New App
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Application</DialogTitle>
              <DialogDescription>
                Register a new application to get SDK keys.
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-4 py-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="app-name">App Name *</Label>
                <Input
                  id="app-name"
                  placeholder="My Awesome Game"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="app-platform">Platform *</Label>
                <Select 
                  value={formData.platform} 
                  onValueChange={(v) => setFormData({ ...formData, platform: v as Platform })}
                >
                  <SelectTrigger id="app-platform">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="android">Android</SelectItem>
                    <SelectItem value="ios">iOS</SelectItem>
                    <SelectItem value="web">Web</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="app-package">Package Name</Label>
                <Input
                  id="app-package"
                  placeholder="com.example.myapp"
                  value={formData.packageName}
                  onChange={(e) => setFormData({ ...formData, packageName: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  Bundle ID for iOS, Package name for Android
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="app-category">Category</Label>
                <Input
                  id="app-category"
                  placeholder="gaming, social, productivity..."
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleCreate} 
                disabled={!formData.name.trim() || createApp.isPending}
              >
                {createApp.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create App"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {error.message || "Failed to load apps"}
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <CardTitle className="text-base">Applications</CardTitle>
              {apps && (
                <Badge variant="secondary" className="text-xs">
                  {filtered.length}
                </Badge>
              )}
            </div>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search apps..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                className="pl-9 h-8"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    {([
                      ["name", "Name"],
                      ["platform", "Platform"],
                      ["status", "Status"],
                      ["createdAt", "Created"],
                    ] as [SortKey, string][]).map(([key, label]) => (
                      <TableHead key={key}>
                        <button
                          type="button"
                          className="flex items-center gap-1 text-xs font-medium"
                          onClick={() => toggleSort(key)}
                        >
                          {label}
                          <ArrowUpDown className="h-3 w-3" />
                        </button>
                      </TableHead>
                    ))}
                    <TableHead className="text-xs font-medium">Health</TableHead>
                    <TableHead className="text-xs font-medium">SDK Key</TableHead>
                    <TableHead className="text-xs font-medium w-20">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paged.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        <div className="flex flex-col items-center gap-2">
                          <p className="text-muted-foreground">No applications found.</p>
                          <Button size="sm" onClick={() => setCreateOpen(true)}>
                            <Plus className="mr-2 h-4 w-4" />
                            Create your first app
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    paged.map((app) => (
                      <TableRow key={app._id}>
                        <TableCell>
                          <div>
                            <span className="text-sm font-medium text-foreground">{app.name}</span>
                            {app.packageName && (
                              <p className="text-xs text-muted-foreground font-mono">{app.packageName}</p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs capitalize">
                            {app.platform}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant="outline" 
                            className={cn("text-xs capitalize", statusStyles[app.status])}
                          >
                            {app.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {new Date(app.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <AppHealthIndicator appId={app._id} />
                        </TableCell>
                        <TableCell>
                          <KeyDisplay
                            label="SDK"
                            value={app.sdkKey}
                          />
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-7 w-7">
                                <MoreVertical className="h-3.5 w-3.5" />
                                <span className="sr-only">Actions</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => openEditDialog(app)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => setRegeneratingApp(app)}>
                                <RefreshCw className="mr-2 h-4 w-4" />
                                Regenerate Key
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              {app.status === "active" ? (
                                <DropdownMenuItem onClick={() => handleStatusChange(app, "paused")}>
                                  Pause App
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem onClick={() => handleStatusChange(app, "active")}>
                                  Activate App
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem 
                                onClick={() => handleStatusChange(app, "archived")}
                                className="text-destructive focus:text-destructive"
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Archive
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-border pt-4 mt-4">
                  <p className="text-xs text-muted-foreground">
                    Showing {(page - 1) * pageSize + 1}-{Math.min(page * pageSize, filtered.length)} of{" "}
                    {filtered.length}
                  </p>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7 bg-transparent"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      <span className="sr-only">Previous page</span>
                    </Button>
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const start = Math.max(1, Math.min(page - 2, totalPages - 4))
                      const p = start + i
                      if (p > totalPages) return null
                      return (
                        <Button
                          key={p}
                          variant={p === page ? "default" : "outline"}
                          size="icon"
                          className="h-7 w-7 text-xs"
                          onClick={() => setPage(p)}
                        >
                          {p}
                        </Button>
                      )
                    })}
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-7 w-7 bg-transparent"
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                      <span className="sr-only">Next page</span>
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={!!editingApp} onOpenChange={(open) => !open && setEditingApp(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Application</DialogTitle>
            <DialogDescription>
              Update your application details.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="edit-name">App Name</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingApp(null)}>
              Cancel
            </Button>
            <Button onClick={handleUpdate} disabled={updateApp.isPending}>
              {updateApp.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update App"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Regenerate Key Confirmation */}
      <AlertDialog open={!!regeneratingApp} onOpenChange={(open) => !open && setRegeneratingApp(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Regenerate SDK Key?</AlertDialogTitle>
            <AlertDialogDescription>
              This will generate a new SDK key for <strong>{regeneratingApp?.name}</strong>. 
              The old key will stop working immediately. Make sure to update your app with the new key.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => regeneratingApp && handleRegenerateKey(regeneratingApp)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {regenerateSDKKey.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Regenerating...
                </>
              ) : (
                "Regenerate Key"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
