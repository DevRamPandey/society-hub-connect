import { createFileRoute } from "@tanstack/react-router";
import { Bell, CheckCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader, EmptyState, StatusBadge, timeAgo } from "@/components/common";
import { useAuth, useCollection } from "@/lib/store";
import { KEYS, list, setData, updateItem, type AppNotification } from "@/lib/db";

export const Route = createFileRoute("/app/notifications")({ component: NotificationsPage });

function NotificationsPage() {
  const { user } = useAuth();
  const all = useCollection<AppNotification>(KEYS.notifications);
  const mine = all.filter((n) => user && n.forRoles.includes(user.role));
  const unread = mine.filter((n) => !n.read).length;

  const markAll = () =>
    setData(
      KEYS.notifications,
      list<AppNotification>(KEYS.notifications).map((n) =>
        user && n.forRoles.includes(user.role) ? { ...n, read: true } : n,
      ),
    );

  return (
    <div className="space-y-4">
      <PageHeader
        title="Notifications"
        subtitle={`${unread} unread`}
        action={
          unread > 0 ? (
            <Button size="sm" variant="outline" className="rounded-full" onClick={markAll}>
              <CheckCheck className="size-4" /> Mark all read
            </Button>
          ) : undefined
        }
      />
      {mine.length === 0 ? (
        <EmptyState title="Nothing new" description="You'll see tickets, registrations and announcements here." icon={<Bell className="size-6" />} />
      ) : (
        <div className="space-y-2">
          {mine.map((n) => (
            <Card
              key={n.id}
              onClick={() => updateItem<AppNotification>(KEYS.notifications, n.id, { read: true })}
              className={`cursor-pointer flex-row items-start gap-3 p-4 ${n.read ? "" : "border-primary/30 bg-primary/5"}`}
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                <Bell className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{n.title}</p>
                <p className="text-xs text-muted-foreground">{n.body}</p>
                <p className="mt-1 text-[11px] text-muted-foreground">{timeAgo(n.createdAt)}</p>
              </div>
              <StatusBadge status={n.category} />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
