import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { LogOut, ChevronRight, Database } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common";
import { sidebarNav } from "@/components/app-shell";
import { useAuth } from "@/lib/store";

export const Route = createFileRoute("/app/more")({ component: MorePage });

function MorePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;
  return (
    <div className="space-y-4">
      <PageHeader title="More" subtitle="Everything available for your role" />
      <Card className="gap-0 divide-y divide-border p-0">
        {sidebarNav(user.role).map((item) => (
          <Link key={item.to} to={item.to as "/app"} className="flex items-center gap-3 px-4 py-3.5">
            <span className="text-primary">{item.icon}</span>
            <span className="flex-1 text-sm font-medium">{item.label}</span>
            <ChevronRight className="size-4 text-muted-foreground" />
          </Link>
        ))}
      </Card>
      <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
        <Database className="size-3" /> Demo Mode — Local Storage
      </p>
      <Button
        variant="outline"
        className="w-full rounded-xl text-destructive"
        onClick={() => { logout(); navigate({ to: "/", replace: true }); }}
      >
        <LogOut className="size-4" /> Log out
      </Button>
    </div>
  );
}
