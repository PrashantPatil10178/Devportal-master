"use client";

import { useState } from "react";
import {
  Copy,
  Check,
  Eye,
  EyeOff,
  RefreshCw,
  Key,
  ShieldCheck,
  AlertTriangle,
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";
import { api } from "@/lib/api-client-v2";

function maskKey(key: string): string {
  if (!key) return "••••••••••••••••••••••••••••••••";
  return key.slice(0, 18) + "••••••••••••••••••••••••••••••••";
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function ApiKeysPage() {
  const { user } = useAuth();
  const apiKey = user?.apiKey || "";

  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  const [regenOpen, setRegenOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [reason, setReason] = useState("");
  const [regenLoading, setRegenLoading] = useState(false);
  const [newKeyBanner, setNewKeyBanner] = useState<string | null>(null);

  const copyKey = () => {
    if (!apiKey) return;
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    toast.success("API key copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRegenerate = async () => {
    if (!password.trim()) {
      toast.error("Please enter your current password");
      return;
    }
    if (!apiKey) {
      toast.error("No API key found. Please log in again.");
      return;
    }
    setRegenLoading(true);
    try {
      const result = await api.auth.regenerateAPIKey(apiKey, {
        currentPassword: password,
        reason: reason.trim() || undefined,
      });
      useAuth.setState((state) => ({
        user: state.user
          ? { ...state.user, apiKey: result.newKey }
          : state.user,
      }));
      setNewKeyBanner(result.newKey);
      setRegenOpen(false);
      setPassword("");
      setReason("");
      setVisible(true);
      toast.success("API key regenerated successfully");
    } catch (err: any) {
      toast.error(err.message || "Failed to regenerate API key");
    } finally {
      setRegenLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          API Keys
        </h1>
        <p className="text-sm text-muted-foreground">
          Your personal API key for authenticating requests to the Polaris SDK
          API.
        </p>
      </div>

      {/* New key banner after regeneration */}
      {newKeyBanner && (
        <Alert className="border-chart-2/30 bg-chart-2/5">
          <ShieldCheck className="h-4 w-4 text-chart-2" />
          <AlertDescription className="flex items-center justify-between gap-4">
            <span className="text-sm">
              Your new API key is shown below. Update it in all your
              applications.
            </span>
            <Button
              size="sm"
              variant="outline"
              className="shrink-0 gap-1.5"
              onClick={() => {
                navigator.clipboard.writeText(newKeyBanner);
                toast.success("Copied!");
              }}
            >
              <Copy className="h-3.5 w-3.5" />
              Copy New Key
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Key card */}
      <Card>
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Key className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-base">Your API Key</CardTitle>
              <Badge
                variant="outline"
                className="bg-chart-2/10 text-chart-2 border-chart-2/30 text-xs"
              >
                Active
              </Badge>
            </div>
            <CardDescription>
              Send this key in the{" "}
              <code className="text-xs bg-muted px-1 py-0.5 rounded">
                X-API-Key
              </code>{" "}
              header with every request.
            </CardDescription>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="gap-2 shrink-0"
            onClick={() => setRegenOpen(true)}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Regenerate
          </Button>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {/* Key value row */}
          <div className="flex items-center gap-2">
            <code className="flex-1 text-sm font-mono bg-muted border border-border rounded-md px-3 py-2 select-all overflow-x-auto whitespace-nowrap">
              {apiKey ? (
                visible ? (
                  apiKey
                ) : (
                  maskKey(apiKey)
                )
              ) : (
                <span className="text-muted-foreground">
                  No API key found — please log in again.
                </span>
              )}
            </code>
            <Button
              size="icon"
              variant="outline"
              className="h-9 w-9 shrink-0"
              onClick={() => setVisible((v) => !v)}
              disabled={!apiKey}
              title={visible ? "Hide key" : "Reveal key"}
            >
              {visible ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </Button>
            <Button
              size="icon"
              variant="outline"
              className="h-9 w-9 shrink-0"
              onClick={copyKey}
              disabled={!apiKey}
              title="Copy key"
            >
              {copied ? (
                <Check className="h-4 w-4 text-chart-2" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>

          <Separator />

          {/* Usage example */}
          <div className="flex flex-col gap-1.5">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Usage Example
            </p>
            <pre className="text-xs font-mono bg-muted rounded-md p-3 overflow-x-auto">
              {`curl http://localhost:3000/api/developer/apps \\\n  -H "X-API-Key: ${visible && apiKey ? apiKey : "YOUR_API_KEY"}"`}
            </pre>
          </div>

          <Separator />

          {/* Account details */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 text-sm">
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Account</p>
              <p className="font-medium truncate">{user?.email || "—"}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Role</p>
              <Badge variant="secondary" className="text-xs capitalize">
                {user?.role || "—"}
              </Badge>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">
                Member Since
              </p>
              <p className="font-medium">{formatDate(user?.createdAt)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Security notice */}
      <Alert className="border-amber-500/20 bg-amber-500/5">
        <AlertTriangle className="h-4 w-4 text-amber-500" />
        <AlertDescription className="text-sm text-muted-foreground">
          Keep your API key secret. Do not commit it to version control or
          expose it in client-side code. If compromised, regenerate it
          immediately.
        </AlertDescription>
      </Alert>

      {/* Regenerate dialog */}
      <Dialog
        open={regenOpen}
        onOpenChange={(o) => {
          setRegenOpen(o);
          if (!o) {
            setPassword("");
            setReason("");
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Regenerate API Key</DialogTitle>
            <DialogDescription>
              This will invalidate your current key immediately. Update all apps
              that use it.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="regen-password">
                Current Password <span className="text-destructive">*</span>
              </Label>
              <Input
                id="regen-password"
                type="password"
                placeholder="Enter your password to confirm"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleRegenerate()}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="regen-reason">
                Reason{" "}
                <span className="text-muted-foreground text-xs">
                  (optional)
                </span>
              </Label>
              <Input
                id="regen-reason"
                placeholder="e.g. Key rotation, suspected compromise"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRegenOpen(false)}
              disabled={regenLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleRegenerate}
              disabled={regenLoading || !password.trim()}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {regenLoading ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 mr-2 animate-spin" />
                  Regenerating…
                </>
              ) : (
                "Regenerate Key"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
