import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { List, Search, Download, Filter } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PageHeader, AccessDenied, StatusBadge, EmptyState, timeAgo, FilterChips } from "@/components/common";
import { useAuth, can, useCollection, ROLE_LABEL } from "@/lib/store";
import { KEYS, type ActivityLog } from "@/lib/db";

export const Route = createFileRoute("/app/audit-logs")({ component: AuditLogsPage });

const ENTITIES = ["All", "User", "Ticket", "Vehicle", "Tenant", "Owner", "Staff", "Member", "System"] as const;

function AuditLogsPage() {
  const { user } = useAuth();
  const logs = useCollection<ActivityLog>(KEYS.logs);
  const [term, setTerm] = useState("");
  const [entityFilter, setEntityFilter] = useState<(typeof ENTITIES)[number]>("All");

  if (!can(user?.role, "viewAuditLogs") && user?.role !== "super_admin") {
    return <AccessDenied />;
  }

  const filteredLogs = logs
    .filter(l => entityFilter === "All" ? true : l.entity === entityFilter)
    .filter(l => {
      const q = term.toLowerCase();
      return l.user.toLowerCase().includes(q) || 
             l.action.toLowerCase().includes(q) || 
             l.description.toLowerCase().includes(q);
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const handleExport = () => {
    const csvContent = [
      ["Date", "Actor", "Role", "Entity", "Action", "Description"].join(","),
      ...filteredLogs.map(l => [
        new Date(l.createdAt).toISOString(),
        `"${l.user}"`,
        `"${ROLE_LABEL[l.role] || l.role}"`,
        `"${l.entity}"`,
        `"${l.action}"`,
        `"${l.description.replace(/"/g, '""')}"`
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `anupam-audit-logs-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4 pb-20 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader title="System Audit Logs" subtitle={`Showing ${filteredLogs.length} events`} />
        <Button onClick={handleExport} variant="outline" className="shrink-0 bg-background">
          <Download className="size-4 mr-2" /> Export CSV
        </Button>
      </div>

      <div className="sticky top-[57px] z-20 space-y-3 bg-background/95 pt-1 pb-3 backdrop-blur -mx-4 px-4 md:mx-0 md:px-0 md:static md:bg-transparent">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input 
            placeholder="Search by user, action, or description..." 
            className="pl-9 bg-card"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          />
        </div>
        <FilterChips options={ENTITIES} value={entityFilter} onChange={setEntityFilter} format={(v) => v === "All" ? "All Events" : v} />
      </div>

      {filteredLogs.length === 0 ? (
        <EmptyState title="No logs found" description="Try adjusting your search criteria or filters." />
      ) : (
        <Card className="overflow-hidden border bg-card text-card-foreground shadow-sm">
          <div className="divide-y divide-border">
            {filteredLogs.map(log => (
              <div key={log.id} className="p-4 hover:bg-muted/50 transition-colors flex flex-col md:flex-row md:items-center gap-4">
                <div className="shrink-0 w-12 hidden md:block">
                  <div className="grid size-10 place-items-center rounded-xl bg-accent/30 text-accent-foreground border border-accent">
                    <List className="size-4" />
                  </div>
                </div>
                
                <div className="min-w-0 flex-1 grid gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-sm truncate">{log.action}</p>
                    <StatusBadge status={log.entity} />
                  </div>
                  <p className="text-sm text-muted-foreground">{log.description}</p>
                  
                  <div className="flex items-center flex-wrap gap-x-3 gap-y-1 mt-1 text-[11px] text-muted-foreground/80 font-medium">
                    <span className="flex items-center gap-1">
                      <span className="font-semibold text-foreground/80">{log.user}</span> 
                      ({ROLE_LABEL[log.role] || log.role})
                    </span>
                    <span className="hidden md:inline">•</span>
                    <span>{new Date(log.createdAt).toLocaleString()}</span>
                    <span className="hidden md:inline">•</span>
                    <span>{timeAgo(log.createdAt)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
