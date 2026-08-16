import { useState, useEffect } from "react";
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
import { useAuth, can } from "@/lib/store";
import { api } from "@/lib/api";
import { Loader2 } from "lucide-react";
import type { Owner, Tenant, Vehicle } from "@/lib/db";

export const Route = createFileRoute("/app/vehicles")({ component: VehiclesPage });
const TABS = ["All", "Car", "Bike", "Scooter", "Other"] as const;
const TYPES = ["Car", "Bike", "Scooter", "Other"] as const;

function VehiclesPage() {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [owners, setOwners] = useState<Owner[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [vRes, oRes, tRes] = await Promise.all([
          api.get("/vehicles"),
          api.get("/residents/owners"),
          api.get("/residents/tenants")
        ]);
        setVehicles(vRes.data.data);
        setOwners(oRes.data.data);
        setTenants(tRes.data.data);
      } catch (error) {
        console.error("Failed to fetch vehicles data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);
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

  const save = async () => {
    const vNumber = form.number.toUpperCase().replace(/\s/g, "");
    if (!/^[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{4}$/.test(vNumber)) return setError("Vehicle number must look like RJ14AB1234.");
    if (!record) return setError("No resident record linked to your account.");
    if (!form.brand.trim()) return setError("Brand is required.");
    
    try {
      const res = await api.post("/vehicles", {
        number: vNumber, type: form.type, brand: form.brand, model: form.model, color: form.color,
        flatNumber: record.flatNumber, ownerName: record.name, residentType: user?.role === "owner" ? "Owner" : "Tenant",
        parentId: record._id || record.id
      });
      if (res.data.success) {
        setVehicles([res.data.data, ...vehicles]);
        setForm({ number: "", type: "Car", brand: "", model: "", color: "" });
        setError(""); setOpen(false); toast.success("Vehicle added");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to add vehicle");
    }
  };

  const removeVehicle = async () => {
    if (!confirmId) return;
    try {
      await api.patch(`/vehicles/${confirmId}/status`, { status: "Removed" });
      setVehicles(vehicles.map(v => v.id === confirmId ? { ...v, status: "Removed" } : v));
      setConfirmId(null); 
      toast.success("Vehicle removed");
    } catch (error) {
      toast.error("Failed to remove vehicle");
    }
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
      {loading ? (
        <div className="flex justify-center p-8 text-muted-foreground"><Loader2 className="size-6 animate-spin" /></div>
      ) : rows.length === 0 ? (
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
              {isResident && (v.parentId === record?.id || v.parentId === (record as any)?._id) ? (
                <button onClick={() => setConfirmId(v.id || (v as any)._id)} aria-label="Delete vehicle" className="text-destructive"><Trash2 className="size-4" /></button>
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
        destructive confirmLabel="Remove"
        onConfirm={removeVehicle}
      />
    </div>
  );
}
