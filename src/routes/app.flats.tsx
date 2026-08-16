import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { PageHeader, SearchBar, FilterChips, StatusBadge, EmptyState, AccessDenied, DetailRow } from "@/components/common";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth, can } from "@/lib/store";
import { api } from "@/lib/api";
import { Loader2 } from "lucide-react";
import type { Flat, Owner, Tenant, Vehicle } from "@/lib/db";

export const Route = createFileRoute("/app/flats")({ component: FlatsPage });
const TABS = ["All", "Owner Occupied", "Rented", "Vacant", "Under Maintenance"] as const;

function FlatsPage() {
  const { user } = useAuth();
  const [flats, setFlats] = useState<Flat[]>([]);
  const [owners, setOwners] = useState<Owner[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [fRes, oRes, tRes, vRes] = await Promise.all([
          api.get("/flats"),
          api.get("/residents/owners"),
          api.get("/residents/tenants"),
          api.get("/vehicles")
        ]);
        setFlats(fRes.data.data);
        setOwners(oRes.data.data);
        setTenants(tRes.data.data);
        setVehicles(vRes.data.data);
      } catch (error) {
        console.error("Failed to fetch flats data", error);
      } finally {
        setLoading(false);
      }
    };
    if (can(user?.role, "flats")) fetchData();
  }, [user]);
  const [term, setTerm] = useState("");
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  if (!can(user?.role, "flats")) return <AccessDenied />;

  let rows = flats
    .filter((f) => tab === "All" || f.status === tab)
    .filter((f) => `${f.number} ${f.building} ${f.type}`.toLowerCase().includes(term.toLowerCase()));

  if (user?.role === "owner") {
    const userOwnerRecords = owners.filter((o) => o.userId === user?.id);
    const userFlatNumbers = userOwnerRecords.map((o) => o.flatNumber);
    rows = rows.filter((f) => userFlatNumbers.includes(f.number));
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Flats" subtitle={`${flats.length} units across 4 towers`} />
      <SearchBar value={term} onChange={setTerm} placeholder="Search flat number or tower" />
      <FilterChips options={TABS} value={tab} onChange={setTab} />
      {loading ? (
        <div className="flex justify-center p-8 text-muted-foreground"><Loader2 className="size-6 animate-spin" /></div>
      ) : rows.length === 0 ? (
        <EmptyState title="No flats found" description="Adjust your filters to see society units." />
      ) : (
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((f) => {
            const owner = owners.find((o) => o.id === f.ownerId);
            const tenant = tenants.find((t) => t.id === f.tenantId);
            const flatVehicles = vehicles.filter((v) => v.flatNumber === f.number);
            return (
              <Sheet key={f.id}>
                <SheetTrigger asChild>
                  <Card className="flex-row items-center gap-3 p-3 text-left">
                    <span className="grid size-11 place-items-center rounded-xl bg-primary/10 font-display text-xs font-semibold text-primary">{f.number}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{f.number} · {f.type}</p>
                      <p className="truncate text-xs text-muted-foreground">{f.building} · Floor {f.floor} · {f.area} sq.ft</p>
                    </div>
                    <StatusBadge status={f.status} />
                  </Card>
                </SheetTrigger>
                <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto rounded-t-3xl">
                  <SheetHeader><SheetTitle>Flat {f.number}</SheetTitle></SheetHeader>
                  <div className="px-4 pb-8">
                    <DetailRow label="Tower" value={f.building} />
                    <DetailRow label="Floor" value={f.floor} />
                    <DetailRow label="Type" value={f.type} />
                    <DetailRow label="Area" value={`${f.area} sq.ft`} />
                    <DetailRow label="Status" value={<StatusBadge status={f.status} />} />
                    <DetailRow label="Owner" value={owner?.name ?? "—"} />
                    <DetailRow label="Current tenant" value={tenant?.name ?? "—"} />
                    <DetailRow label="Vehicles" value={flatVehicles.map((v) => v.number).join(", ") || "—"} />
                    <DetailRow label="Previous tenants" value={tenants.filter((t) => t.flatNumber === f.number && t.status === "Left").map((t) => t.name).join(", ") || "—"} />
                  </div>
                </SheetContent>
              </Sheet>
            );
          })}
        </div>
      )}
    </div>
  );
}
