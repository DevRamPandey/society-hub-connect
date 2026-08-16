import { createFileRoute } from "@tanstack/react-router";
import { Activity } from "lucide-react";
import { Card } from "@/components/ui/card";
import { PageHeader, AccessDenied, EmptyState, timeAgo } from "@/components/common";
import { useAuth, can, useCollection } from "@/lib/store";
import { KEYS, type ActivityLog } from "@/lib/db";

export const Route = createFileRoute("/app/activity")({ component: ActivityPage });

function ActivityPage() {
  const { user } = useAuth();
  const logs = useCollection<ActivityLog>(KEYS.logs);
  if (!can(user?.role, "activity")) return <AccessDenied />;
  return (
    <div className="space-y-4">
      <PageHeader title="Activity log" subtitle="Who did what, and when" />
      {logs.length === 0 ? (
        <EmptyState title="No activity yet" description="Actions across the society will appear here." />
      ) : (
        <Card className="gap-0 divide-y divide-border p-0">
          {logs.map((l) => (
            <div key={l.id} className="flex gap-3 px-4 py-3">
              <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                <Activity className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{l.action} · {l.entity}</p>
                <p className="text-xs text-muted-foreground">{l.description}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">{l.user} ({l.role}) · {timeAgo(l.createdAt)}</p>
              </div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
