import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Trash2, Loader2, FileText } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PageHeader, SearchBar, StatusBadge, Initials, EmptyState, ConfirmDialog } from "@/components/common";
import { useAuth, useCollection } from "@/lib/store";
import { KEYS, addItem, deleteItem, logActivity, maskAadhaar, type Member, type Owner, type Tenant } from "@/lib/db";
import { api } from "@/lib/api";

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

export const Route = createFileRoute("/app/members")({ component: MembersPage });

function MembersPage() {
  const { user } = useAuth();
  const members = useCollection<Member>(KEYS.members);
  const owners = useCollection<Owner>(KEYS.owners);
  const tenants = useCollection<Tenant>(KEYS.tenants);
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", relationship: "", phone: "", aadhaar: "", photoFile: null as File | null, aadhaarFile: null as File | null });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const isResident = user?.role === "owner" || user?.role === "tenant";
  const record = user?.role === "owner" ? owners.find((o) => o.userId === user.id) : tenants.find((t) => t.userId === user?.id);
  const visible = (isResident ? members.filter((m) => m.parentId === record?.id) : members).filter((m) =>
    `${m.name} ${m.flatNumber} ${m.relationship}`.toLowerCase().includes(term.toLowerCase()),
  );

  const save = async () => {
    if (!form.name.trim()) return setError("Name is required.");
    if (!/^[+0-9\s-]{10,15}$/.test(form.phone)) return setError("Enter a valid phone number.");
    if (!record) return setError("No resident record linked to your account.");
    
    setBusy(true);
    try {
      let photoUrl = "", aadhaarUrl = "";
      if (form.photoFile) {
        const formData = new FormData(); formData.append("file", form.photoFile);
        const res = await api.post("/upload", formData);
        photoUrl = res.data.data.url;
      }
      if (form.aadhaarFile) {
        const formData = new FormData(); formData.append("file", form.aadhaarFile);
        const res = await api.post("/upload", formData);
        aadhaarUrl = res.data.data.url;
      }

      addItem<Member>(KEYS.members, {
        name: form.name.trim(),
        relationship: form.relationship,
        phone: form.phone,
        aadhaar: form.aadhaar || "XXXX-XXXX-0000",
        photo: photoUrl || undefined,
        aadhaarImage: aadhaarUrl || undefined,
        flatNumber: record.flatNumber,
        residentType: user?.role === "owner" ? "Owner" : "Tenant",
        parentId: record.id,
        status: "Active",
        createdAt: new Date().toISOString(),
      });
      logActivity({ user: user?.name ?? "", role: user?.role ?? "tenant", action: "Added family member", entity: "Member", description: `${user?.name} added ${form.name} as ${form.relationship}.` });
      setForm({ name: "", relationship: "", phone: "", aadhaar: "", photoFile: null, aadhaarFile: null });
      setError("");
      setOpen(false);
      toast.success("Family member added");
    } catch (err) {
      setError("Failed to save member");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={isResident ? "Family members" : "Member directory"}
        subtitle={`${visible.length} people`}
        action={isResident ? (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button size="sm" className="rounded-full"><Plus className="size-4" /> Add</Button></DialogTrigger>
            <DialogContent className="rounded-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Add family member</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                  <div className="space-y-1.5"><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                  <div className="space-y-1.5">
                    <Label>Relationship</Label>
                    <Input value={form.relationship} onChange={(e) => setForm({ ...form, relationship: e.target.value })} placeholder="e.g. Spouse, Son" />
                  </div>
                  <div className="space-y-1.5"><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="9876543210" /></div>
                  <div className="space-y-1.5"><Label>Aadhaar Number</Label><Input value={form.aadhaar} onChange={(e) => setForm({ ...form, aadhaar: e.target.value })} placeholder="12 digit Aadhaar" /></div>
                  <div className="space-y-1.5">
                    <Label>Photo</Label>
                    <Input type="file" accept="image/*" onChange={(e) => setForm({ ...form, photoFile: e.target.files?.[0] || null })} />
                    <FilePreview file={form.photoFile} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Aadhaar Image</Label>
                    <Input type="file" accept="image/*,.pdf" onChange={(e) => setForm({ ...form, aadhaarFile: e.target.files?.[0] || null })} />
                    <FilePreview file={form.aadhaarFile} />
                  </div>
                </div>
                {error ? <p className="text-sm text-destructive">{error}</p> : null}
              </div>
              <DialogFooter><Button className="w-full" onClick={save} disabled={busy}>{busy ? <Loader2 className="size-4 animate-spin mr-2" /> : null}Save member</Button></DialogFooter>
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
              {user?.role === "super_admin" || user?.role === "admin" ? (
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
