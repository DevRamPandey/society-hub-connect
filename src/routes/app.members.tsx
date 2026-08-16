import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, SearchBar, StatusBadge, Initials, EmptyState, ConfirmDialog } from "@/components/common";
import { useAuth, useCollection } from "@/lib/store";
import { KEYS, addItem, deleteItem, logActivity, maskAadhaar, type Member, type Owner, type Tenant } from "@/lib/db";

export const Route = createFileRoute("/app/members")({ component: MembersPage });
const RELATIONSHIPS = ["Spouse", "Son", "Daughter", "Father", "Mother", "Other"];

function MembersPage() {
  const { user } = useAuth();
  const members = useCollection<Member>(KEYS.members);
  const owners = useCollection<Owner>(KEYS.owners);
  const tenants = useCollection<Tenant>(KEYS.tenants);
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", relationship: "Spouse", phone: "", aadhaar: "", photo: "" });
  const [error, setError] = useState("");

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setForm((prev) => ({ ...prev, photo: reader.result as string }));
      reader.readAsDataURL(file);
    }
  };

  const isResident = user?.role === "owner" || user?.role === "tenant";
  const record = user?.role === "owner" ? owners.find((o) => o.userId === user.id) : tenants.find((t) => t.userId === user?.id);
  const visible = (isResident ? members.filter((m) => m.parentId === record?.id) : members).filter((m) =>
    `${m.name} ${m.flatNumber} ${m.relationship}`.toLowerCase().includes(term.toLowerCase()),
  );

  const save = () => {
    if (!form.name.trim()) return setError("Name is required.");
    if (!/^[+0-9\s-]{10,15}$/.test(form.phone)) return setError("Enter a valid phone number.");
    if (!record) return setError("No resident record linked to your account.");
    addItem<Member>(KEYS.members, {
      name: form.name.trim(),
      relationship: form.relationship,
      phone: form.phone,
      aadhaar: form.aadhaar || "XXXX-XXXX-0000",
      photo: form.photo || undefined,
      flatNumber: record.flatNumber,
      residentType: user?.role === "owner" ? "Owner" : "Tenant",
      parentId: record.id,
      status: "Active",
      createdAt: new Date().toISOString(),
    });
    logActivity({ user: user?.name ?? "", role: user?.role ?? "tenant", action: "Added family member", entity: "Member", description: `${user?.name} added ${form.name} as ${form.relationship}.` });
    setForm({ name: "", relationship: "Spouse", phone: "", aadhaar: "", photo: "" });
    setError("");
    setOpen(false);
    toast.success("Family member added");
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={isResident ? "Family members" : "Member directory"}
        subtitle={`${visible.length} people`}
        action={isResident ? (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button size="sm" className="rounded-full"><Plus className="size-4" /> Add</Button></DialogTrigger>
            <DialogContent className="rounded-2xl">
              <DialogHeader><DialogTitle>Add family member</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div className="flex items-center gap-4 py-2">
                  <div className="relative size-14 shrink-0 rounded-full border-2 border-dashed border-border bg-muted flex items-center justify-center overflow-hidden">
                    {form.photo ? (
                      <img src={form.photo} alt="Upload preview" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[10px] text-muted-foreground">Photo</span>
                    )}
                    <input type="file" accept="image/*" onChange={handlePhotoUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                  </div>
                  <div className="text-sm">
                    <p className="font-medium">Profile Image</p>
                    <p className="text-muted-foreground text-xs">Tap to upload a photo</p>
                  </div>
                </div>
                <div className="space-y-1.5"><Label>Full name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                <div className="space-y-1.5">
                  <Label>Relationship</Label>
                  <Select value={form.relationship} onValueChange={(v) => setForm({ ...form, relationship: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{RELATIONSHIPS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5"><Label>Mobile number</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98290 00000" /></div>
                <div className="space-y-1.5"><Label>Aadhaar (masked on save)</Label><Input value={form.aadhaar} onChange={(e) => setForm({ ...form, aadhaar: e.target.value })} placeholder="XXXX-XXXX-1234" /></div>
                {error ? <p className="text-sm text-destructive">{error}</p> : null}
              </div>
              <DialogFooter><Button className="w-full" onClick={save}>Save member</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        ) : undefined}
      />
      <SearchBar value={term} onChange={setTerm} placeholder="Search members" />
      {visible.length === 0 ? (
        <EmptyState title="No members found" description="Add a family member to keep society records complete." />
      ) : (
        <div className="space-y-2">
          {visible.map((m) => (
            <Card key={m.id} className="flex-row items-center gap-3 p-3">
              {m.photo ? (
                <img src={m.photo} alt={m.name} className="size-10 rounded-full object-cover border border-border" />
              ) : (
                <Initials name={m.name} />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{m.name}</p>
                <p className="truncate text-xs text-muted-foreground">{m.relationship} · {m.flatNumber} · {m.residentType}</p>
                <p className="text-[11px] text-muted-foreground">Aadhaar {maskAadhaar(m.aadhaar)}</p>
              </div>
              <StatusBadge status={m.status} />
              {isResident && m.parentId === record?.id ? (
                <button onClick={() => setConfirmId(m.id)} aria-label="Remove member" className="text-destructive"><Trash2 className="size-4" /></button>
              ) : null}
            </Card>
          ))}
        </div>
      )}
      <ConfirmDialog
        open={confirmId !== null}
        onOpenChange={(v) => !v && setConfirmId(null)}
        title="Delete family member?"
        description="This removes the member from society records."
        destructive
        confirmLabel="Delete"
        onConfirm={() => { if (confirmId) deleteItem(KEYS.members, confirmId); setConfirmId(null); toast.success("Member removed"); }}
      />
    </div>
  );
}
