import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { PageHeader, SearchBar, FilterChips, StatusBadge, Initials, EmptyState, AccessDenied } from "@/components/common";
import { useAuth, useCollection } from "@/lib/store";
import { KEYS, type Owner, type Tenant } from "@/lib/db";

export const Route = createFileRoute("/app/residents")({ component: ResidentsPage });

const TABS = ["All", "Owners", "Tenants", "Left"] as const;

function ResidentsPage() {
  const { user } = useAuth();
  const owners = useCollection<Owner>(KEYS.owners);
  const tenants = useCollection<Tenant>(KEYS.tenants);
  const [term, setTerm] = useState("");
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");

  if (!user) return null;
  if (user.role === "owner" || user.role === "tenant") return <AccessDenied message="Residents directory is restricted to society staff." />;

  const rows = [
    ...owners.map((o) => ({ id: o.id, name: o.name, kind: "Owner" as const, flat: o.flatNumber, phone: o.phone, status: o.status })),
    ...tenants.map((t) => ({ id: t.id, name: t.name, kind: "Tenant" as const, flat: t.flatNumber, phone: t.phone, status: t.status })),
  ]
    .filter((r) => (tab === "All" ? true : tab === "Left" ? r.status === "Left" : r.kind + "s" === tab))
    .filter((r) => `${r.name} ${r.flat} ${r.phone}`.toLowerCase().includes(term.toLowerCase()));

  return (
    <div className="space-y-4">
      <PageHeader title="Residents" subtitle={`${owners.length} owners · ${tenants.length} tenants`} />
      <SearchBar value={term} onChange={setTerm} placeholder="Search by name, flat or phone" />
      <FilterChips options={TABS} value={tab} onChange={setTab} />
      {rows.length === 0 ? (
        <EmptyState title="No residents found" description="Try a different search term or filter." />
      ) : (
        <div className="space-y-2">
          {rows.map((r) => (
            <Link key={r.id} to="/app/residents/$id" params={{ id: r.id }}>
              <Card className="mb-2 flex-row items-center gap-3 p-3">
                <Initials name={r.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{r.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{r.flat} · {r.kind} · {r.phone}</p>
                </div>
                <StatusBadge status={r.status} />
                <ChevronRight className="size-4 text-muted-foreground" />
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
