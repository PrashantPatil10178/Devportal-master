"use client";

import { useState, useMemo } from "react";
import {
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Plus,
  Trash2,
  Edit,
  Check,
  Copy,
  Activity,
  Loader2,
  AlertCircle,
  Globe,
  Webhook,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { useWebhooks } from "@/hooks/use-webhooks";
import { deliveryLogs } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type {
  Webhook,
  CreateWebhookRequest,
  UpdateWebhookRequest,
  WebhookEventType,
} from "@/types/api";

const ALL_EVENTS: {
  value: WebhookEventType;
  label: string;
  description: string;
}[] = [
  {
    value: "impression",
    label: "impression",
    description: "Ad became visible to a user",
  },
  { value: "click", label: "click", description: "User clicked on an ad" },
  {
    value: "install",
    label: "install",
    description: "App installed after ad click",
  },
  { value: "reward", label: "reward", description: "Rewarded ad completed" },
  {
    value: "fraud",
    label: "fraud",
    description: "Fraudulent activity detected",
  },
  {
    value: "campaign_started",
    label: "campaign_started",
    description: "Campaign became active",
  },
  {
    value: "campaign_ended",
    label: "campaign_ended",
    description: "Campaign ended or exhausted budget",
  },
];

const statusBadge: Record<string, string> = {
  success: "bg-chart-2/15 text-chart-2 border-chart-2/30",
  failed: "bg-destructive/15 text-destructive border-destructive/30",
  pending: "bg-chart-4/15 text-chart-4 border-chart-4/30",
};

const LOG_PAGE_SIZE = 10;

const defaultForm = { url: "", secret: "", events: [] as WebhookEventType[] };

export default function WebhooksPage() {
  const {
    webhooks,
    isLoading,
    error,
    createWebhook,
    updateWebhook,
    deleteWebhook,
  } = useWebhooks();

  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Webhook | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Webhook | null>(null);
  const [form, setForm] = useState(defaultForm);
  const [copiedSecret, setCopiedSecret] = useState<string | null>(null);
  const [logPage, setLogPage] = useState(1);

  const pagedLogs = useMemo(() => {
    const start = (logPage - 1) * LOG_PAGE_SIZE;
    return deliveryLogs.slice(start, start + LOG_PAGE_SIZE);
  }, [logPage]);
  const totalLogPages = Math.ceil(deliveryLogs.length / LOG_PAGE_SIZE);

  const openCreate = () => {
    setEditTarget(null);
    setForm(defaultForm);
    setFormOpen(true);
  };

  const openEdit = (wh: Webhook) => {
    setEditTarget(wh);
    setForm({ url: wh.url, secret: wh.secret ?? "", events: wh.events });
    setFormOpen(true);
  };

  const toggleEvent = (evt: WebhookEventType) => {
    setForm((prev) => ({
      ...prev,
      events: prev.events.includes(evt)
        ? prev.events.filter((e) => e !== evt)
        : [...prev.events, evt],
    }));
  };

  const handleSubmit = async () => {
    if (!form.url.trim()) {
      toast.error("Please enter a webhook URL");
      return;
    }
    if (!form.url.startsWith("http")) {
      toast.error("URL must start with http:// or https://");
      return;
    }
    if (form.events.length === 0) {
      toast.error("Please select at least one event");
      return;
    }

    try {
      if (editTarget) {
        const update: UpdateWebhookRequest = {
          url: form.url,
          events: form.events,
          ...(form.secret ? { secret: form.secret } : {}),
        };
        await updateWebhook.mutateAsync({ id: editTarget._id, data: update });
        toast.success("Webhook updated");
      } else {
        const create: CreateWebhookRequest = {
          url: form.url,
          events: form.events,
          ...(form.secret ? { secret: form.secret } : {}),
        };
        await createWebhook.mutateAsync(create);
        toast.success("Webhook created");
      }
      setFormOpen(false);
    } catch (err: any) {
      toast.error(err.message || "Operation failed");
    }
  };

  const handleDelete = async (wh: Webhook) => {
    try {
      await deleteWebhook.mutateAsync(wh._id);
      toast.success("Webhook deleted");
      setDeleteTarget(null);
    } catch (err: any) {
      toast.error(err.message || "Delete failed");
    }
  };

  const copySecret = (secret: string) => {
    navigator.clipboard.writeText(secret);
    setCopiedSecret(secret);
    toast.success("Secret copied");
    setTimeout(() => setCopiedSecret(null), 2000);
  };

  const isMutating = createWebhook.isPending || updateWebhook.isPending;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Webhooks &amp; Events
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage webhook endpoints and monitor delivery logs.
          </p>
        </div>
        <Button size="sm" className="gap-2" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add Webhook
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Failed to load webhooks. Please refresh.
          </AlertDescription>
        </Alert>
      )}

      {/* Webhook Endpoints */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Webhook className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-base">Webhook Endpoints</CardTitle>
            {!isLoading && webhooks && (
              <Badge variant="secondary" className="text-xs ml-auto">
                {webhooks.length}
              </Badge>
            )}
          </div>
          <CardDescription>
            HTTP endpoints that receive real-time event payloads.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : !webhooks || webhooks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center px-4">
              <Globe className="h-8 w-8 text-muted-foreground/40 mb-3" />
              <p className="text-sm font-medium text-muted-foreground">
                No webhooks configured
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Add a webhook endpoint to start receiving event notifications.
              </p>
              <Button size="sm" className="mt-4 gap-2" onClick={openCreate}>
                <Plus className="h-4 w-4" />
                Add Webhook
              </Button>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-border">
              {webhooks.map((wh) => (
                <div
                  key={wh._id}
                  className="flex items-start justify-between gap-4 p-4"
                >
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <code className="text-sm font-mono text-foreground truncate max-w-[380px]">
                        {wh.url}
                      </code>
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-xs shrink-0",
                          wh.isActive !== false
                            ? "bg-chart-2/15 text-chart-2 border-chart-2/30"
                            : "bg-muted text-muted-foreground border-border",
                        )}
                      >
                        {wh.isActive !== false ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {wh.events.map((evt) => (
                        <Badge
                          key={evt}
                          variant="secondary"
                          className="text-xs font-mono"
                        >
                          {evt}
                        </Badge>
                      ))}
                    </div>
                    {wh.createdAt && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Created {new Date(wh.createdAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 text-muted-foreground hover:text-foreground"
                      onClick={() => openEdit(wh)}
                    >
                      <Edit className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 text-muted-foreground hover:text-destructive"
                      onClick={() => setDeleteTarget(wh)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delivery Logs */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-base">
              Delivery Log
              <Badge variant="secondary" className="ml-2 text-xs">
                {deliveryLogs.length}
              </Badge>
            </CardTitle>
          </div>
          <CardDescription>
            Recent webhook delivery attempts and their status.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Event</TableHead>
                <TableHead>Endpoint</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Retries</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Timestamp</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pagedLogs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell>
                    <code className="text-xs font-mono">{log.eventName}</code>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground truncate max-w-[200px]">
                    {log.endpoint}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-xs capitalize",
                        statusBadge[log.status],
                      )}
                    >
                      {log.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs font-mono">
                    {log.statusCode ?? "—"}
                  </TableCell>
                  <TableCell className="text-xs">{log.retries}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {log.duration > 0 ? `${log.duration}ms` : "—"}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {new Date(log.timestamp)
                      .toISOString()
                      .slice(0, 16)
                      .replace("T", " ")}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {totalLogPages > 1 && (
            <div className="flex items-center justify-between border-t border-border px-4 py-3">
              <p className="text-xs text-muted-foreground">
                Page {logPage} of {totalLogPages}
              </p>
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setLogPage((p) => Math.max(1, p - 1))}
                  disabled={logPage === 1}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() =>
                    setLogPage((p) => Math.min(totalLogPages, p + 1))
                  }
                  disabled={logPage === totalLogPages}
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create / Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editTarget ? "Edit Webhook" : "Add Webhook"}
            </DialogTitle>
            <DialogDescription>
              {editTarget
                ? "Update your webhook endpoint URL, secret, or subscribed events."
                : "Enter the endpoint URL that should receive event payloads."}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div className="flex flex-col gap-1.5">
              <Label>Endpoint URL *</Label>
              <Input
                placeholder="https://yourserver.com/webhook"
                value={form.url}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, url: e.target.value }))
                }
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>
                Secret{" "}
                <span className="text-muted-foreground font-normal text-xs">
                  (optional)
                </span>
              </Label>
              <div className="relative">
                <Input
                  placeholder="your-webhook-secret"
                  value={form.secret}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, secret: e.target.value }))
                  }
                />
                {form.secret && (
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="absolute right-1 top-1 h-7 w-7"
                    onClick={() => copySecret(form.secret)}
                  >
                    {copiedSecret === form.secret ? (
                      <Check className="h-3.5 w-3.5 text-chart-2" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </Button>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Used to sign payloads (HMAC-SHA256). Store it securely.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Events * (select at least one)</Label>
              <div className="grid gap-2 sm:grid-cols-2">
                {ALL_EVENTS.map((evt) => (
                  <div
                    key={evt.value}
                    className="flex items-start gap-2 rounded-md border border-border p-2.5 cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => toggleEvent(evt.value)}
                  >
                    <Checkbox
                      checked={form.events.includes(evt.value)}
                      onCheckedChange={() => toggleEvent(evt.value)}
                      className="mt-0.5"
                    />
                    <div>
                      <code className="text-xs font-mono font-medium">
                        {evt.label}
                      </code>
                      <p className="text-xs text-muted-foreground">
                        {evt.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={isMutating}>
              {isMutating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editTarget ? "Save Changes" : "Create Webhook"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={() => setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Webhook</AlertDialogTitle>
            <AlertDialogDescription>
              Permanently delete the webhook for{" "}
              <span className="font-mono font-medium text-sm">
                {deleteTarget?.url}
              </span>
              ? This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteTarget && handleDelete(deleteTarget)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
