import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Car, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, SearchBar, FilterChips, StatusBadge, EmptyState, ConfirmDialog } from "@/components/common";
import { useAuth, useCollection, can } from "@/lib/store";
import { KEYS, addItem, deleteItem, list, logActivity, notify, type Owner, type Tenant, type Vehicle } from "@/lib/db";

export const Route = createFileRoute("/app/vehicles")({ component: VehiclesPage });
const TABS = ["All", "Car", "Bike", "Scooter", "Other"] as const;
const TYPES = ["Car", "Bike", "Scooter", "Other"] as const;

function VehiclesPage() {
  const { user } = useAuth();
  const vehicles = useCollection<Vehicle>(KEYS.vehicles);
  const owners = useCollection<Owner>(KEYS.owners);
  const tenants = useCollection<Tenant>(KEYS.tenants);
  const [term, setTerm] = useState("");
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const [open, setOpen] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [form, setForm] = useState({ number: "", type: "Car", brand: "", model: "", color: "" });
  const [error, setError] = useState("");

  const isResident = user?.role === "owner" || user?.role === "tenant";
  const record = user?.role === "owner" ? owners.find((o) => o.userId === user.id) : tenants.find((t) => t.userId === user?.id);
  const scoped = isResident ? vehicles.filter((v) => v.parentId === record?.id) : vehicles;
  const rows = scoped
    .filter((v) => tab === "All" || v.type === tab)
    .filter((v) => `${v.number} ${v.ownerName} ${v.flatNumber} ${v.brand}`.toLowerCase().includes(term.toLowerCase()));

  const save = () => {
    const number = form.number.toUpperCase().replace(/\s/g, "");
    if (!/^[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{4}$/.test(number)) return setError("Vehicle number must look like RJ14AB1234.");
    if (list<Vehicle>(KEYS.vehicles).some((v) => v.number.toUpperCase() === number)) return setError("This vehicle number is already registered.");
    if (!record) return setError("No resident record linked to your account.");
    if (!form.brand.trim()) return setError("Brand is required.");
    addItem<Vehicle>(KEYS.vehicles, {
      number, type: form.type as Vehicle["type"], brand: form.brand, model: form.model, color: form.color,
      flatNumber: record.flatNumber, ownerName: record.name, parentId: record.id,
      residentType: user?.role === "owner" ? "Owner" : "Tenant", status: "Active", createdAt: new Date().toISOString(),
    });
    logActivity({ user: user?.name ?? "", role: user?.role ?? "owner", action: "Added vehicle", entity: "Vehicle", description: `${user?.name} added vehicle ${number}.` });
    notify({ title: "Vehicle updated", body: `${number} registered for flat ${record.flatNumber}.`, category: "Vehicle", forRoles: ["admin", "guard", "supervisor"] });
    setForm({ number: "", type: "Car", brand: "", model: "", color: "" });
    setError(""); setOpen(false); toast.success("Vehicle added");
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={isResident ? "My vehicles" : "Vehicle registry"}
        subtitle={`${rows.length} vehicles`}
        action={can(user?.role, "manageVehicles") && isResident ? (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button size="sm" className="rounded-full"><Plus className="size-4" /> Add</Button></DialogTrigger>
            <DialogContent className="rounded-2xl">
              <DialogHeader><DialogTitle>Add vehicle</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div className="space-y-1.5"><Label>Vehicle number</Label><Input value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} placeholder="RJ14AB1234" /></div>
                <div className="space-y-1.5">
                  <Label>Type</Label>
                  <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5"><Label>Brand</Label><Input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} /></div>
                  <div className="space-y-1.5"><Label>Model</Label><Input value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} /></div>
                </div>
                <div className="space-y-1.5"><Label>Colour</Label><Input value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} /></div>
                {error ? <p className="text-sm text-destructive">{error}</p> : null}
              </div>
              <DialogFooter><Button className="w-full" onClick={save}>Save vehicle</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        ) : undefined}
      />
      <SearchBar value={term} onChange={setTerm} placeholder="Search vehicle number, resident or flat" />
      <FilterChips options={TABS} value={tab} onChange={setTab} />
      {rows.length === 0 ? (
        <EmptyState icon={<Car className="size-6" />} title="No vehicles found" description="Add a vehicle to start managing parking information." />
      ) : (
        <div className="space-y-2">
          {rows.map((v) => (
            <Card key={v.id} className="flex-row items-center gap-3 p-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent/20 text-accent-foreground"><Car className="size-5" /></span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-sm font-semibold tracking-wide">{v.number}</p>
                <p className="truncate text-xs text-muted-foreground">{v.brand} {v.model} · {v.color} · {v.type}</p>
                <p className="truncate text-[11px] text-muted-foreground">{v.ownerName} · {v.flatNumber}</p>
              </div>
              <StatusBadge status={v.status} />
              {isResident && v.parentId === record?.id ? (
                <button onClick={() => setConfirmId(v.id)} aria-label="Delete vehicle" className="text-destructive"><Trash2 className="size-4" /></button>
              ) : null}
            </Card>
          ))}
        </div>
      )}
      <ConfirmDialog
        open={confirmId !== null}
        onOpenChange={(v) => !v && setConfirmId(null)}
        title="Delete vehicle?"
        description="The vehicle will no longer be verifiable at the gate."
        destructive confirmLabel="Delete"
        onConfirm={() => { if (confirmId) deleteItem(KEYS.vehicles, confirmId); setConfirmId(null); toast.success("Vehicle removed"); }}
      />
    </div>
  );
}
