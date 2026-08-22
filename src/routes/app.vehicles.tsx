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

const FilePreview = ({ file }: { file: File | null }) => {
  if (!file) return null;
  if (file.type.startsWith("image/")) {
    return <img src={URL.createObjectURL(file)} alt="Preview" className="mt-2 h-20 w-20 object-cover rounded-xl border shadow-sm" />;
  }
  return (
    <div className="mt-2 flex items-center gap-2 text-sm text-green-600 bg-green-500/10 p-2 rounded-xl border border-green-500/20">
      <span className="truncate">{file.name}</span>
    </div>
  );
};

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
  const [form, setForm] = useState({ number: "", type: "Car", brand: "", model: "", color: "", ownerName: "", rcFile: null as File | null, imageFile: null as File | null });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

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

    setBusy(true);
    try {
      let rc = "", img = "";
      if (form.rcFile) {
        const formData = new FormData(); formData.append("file", form.rcFile);
        const uploadRes = await api.post("/upload", formData);
        rc = uploadRes.data.data.url;
      }
      if (form.imageFile) {
        const formData = new FormData(); formData.append("file", form.imageFile);
        const uploadRes = await api.post("/upload", formData);
        img = uploadRes.data.data.url;
      }

      const res = await api.post("/vehicles", {
        number: vNumber, type: form.type, brand: form.brand, model: form.model, color: form.color,
        flatNumber: record.flatNumber, ownerName: form.ownerName || record.name, residentType: user?.role === "owner" ? "Owner" : "Tenant",
        parentId: record?.id || record.id,
        rc, image: img
      });
      if (res.data.success) {
        setVehicles([res.data.data, ...vehicles]);
        setForm({ number: "", type: "Car", brand: "", model: "", color: "", ownerName: "", rcFile: null, imageFile: null });
        setError(""); setOpen(false); toast.success("Vehicle added");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to add vehicle");
    } finally {
      setBusy(false);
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
            <DialogContent className="rounded-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Add vehicle</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                  <div className="space-y-1.5">
                    <Label>Vehicle Number</Label>
                    <Input value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} placeholder="MH 12 AB 1234" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Owner Name</Label>
                    <Input value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} placeholder={record?.name} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Type</Label>
                    <Select value={form.type} onValueChange={(val) => setForm({ ...form, type: val })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Car">Car (4 Wheeler)</SelectItem>
                        <SelectItem value="Bike">Bike (2 Wheeler)</SelectItem>
                        <SelectItem value="Scooter">Scooter (2 Wheeler)</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Brand & Model</Label>
                    <div className="flex gap-2">
                      <Input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} placeholder="Brand" />
                      <Input value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} placeholder="Model" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Color</Label>
                    <Input value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Vehicle Photo</Label>
                    <Input type="file" accept="image/*" onChange={(e) => setForm({ ...form, imageFile: e.target.files?.[0] || null })} />
                    <FilePreview file={form.imageFile} />
                  </div>
                  <div className="space-y-1.5 md:col-span-2">
                    <Label>RC Copy</Label>
                    <Input type="file" accept="image/*,.pdf" onChange={(e) => setForm({ ...form, rcFile: e.target.files?.[0] || null })} />
                    <FilePreview file={form.rcFile} />
                  </div>
                </div>
                {error ? <p className="text-sm text-destructive">{error}</p> : null}
              </div>
              <DialogFooter><Button className="w-full" onClick={save} disabled={busy}>{busy ? <Loader2 className="size-4 animate-spin mr-2" /> : null}Save vehicle</Button></DialogFooter>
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
              {user?.role === "super_admin" || user?.role === "admin" ? (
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
