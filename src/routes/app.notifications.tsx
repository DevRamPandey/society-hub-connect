import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Bell, CheckCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader, EmptyState, StatusBadge, timeAgo } from "@/components/common";
import { useAuth } from "@/lib/store";
import { api } from "@/lib/api";

export const Route = createFileRoute("/app/notifications")({ component: NotificationsPage });

function NotificationsPage() {
  const { user } = useAuth();
  const [mine, setMine] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = () => {
    api.get("/notifications").then(res => {
      setMine(res.data.data);
    }).catch(() => toast.error("Failed to load notifications"))
    .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const unread = mine.filter((n) => !n.read).length;

  const markAll = async () => {
    try {
      await api.patch("/notifications/read-all");
      setMine(mine.map(n => ({ ...n, read: true })));
    } catch {
      toast.error("Failed to mark all as read");
    }
  };

  const markRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setMine(mine.map(n => n.id === id || n._id === id ? { ...n, read: true } : n));
    } catch {
      // Handle silently
    }
  };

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
              onClick={() => markRead(n.id || n._id)}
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
