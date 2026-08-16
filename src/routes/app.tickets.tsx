import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, Ticket as TicketIcon, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, SearchBar, FilterChips, StatusBadge, EmptyState, timeAgo } from "@/components/common";
import { useAuth, useCollection } from "@/lib/store";
import { KEYS, addItem, list, logActivity, notify, type Owner, type Tenant, type Ticket, type TicketPriority } from "@/lib/db";

export const Route = createFileRoute("/app/tickets")({ component: TicketsPage });
const TABS = ["All", "Open", "In Progress", "Waiting for Resident", "Resolved", "Closed"] as const;
const CATEGORIES = ["Maintenance", "Electrical", "Plumbing", "Security", "Cleaning", "Parking", "Water", "Other"];
const PRIORITIES: TicketPriority[] = ["Low", "Medium", "High", "Urgent"];

function TicketsPage() {
  const { user } = useAuth();
  const tickets = useCollection<Ticket>(KEYS.tickets);
  const owners = useCollection<Owner>(KEYS.owners);
  const tenants = useCollection<Tenant>(KEYS.tenants);
  const [term, setTerm] = useState("");
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", category: "Maintenance", priority: "Medium" });
  const [error, setError] = useState("");

  const isResident = user?.role === "owner" || user?.role === "tenant";
  const record = user?.role === "owner" ? owners.find((o) => o.userId === user.id) : tenants.find((t) => t.userId === user?.id);
  const flatNumber = record?.flatNumber ?? user?.flatNumber ?? "";
  const scoped = isResident ? tickets.filter((t) => t.createdBy === user?.id || t.flatNumber === flatNumber) : tickets;
  const rows = scoped
    .filter((t) => tab === "All" || t.status === tab)
    .filter((t) => `${t.code} ${t.title} ${t.flatNumber} ${t.category}`.toLowerCase().includes(term.toLowerCase()));

  const create = () => {
    if (form.title.trim().length < 5) return setError("Title must be at least 5 characters.");
    if (form.description.trim().length < 10) return setError("Please describe the issue in a little more detail.");
    const code = `TKT-${101 + list<Ticket>(KEYS.tickets).length}`;
    const iso = new Date().toISOString();
    addItem<Ticket>(KEYS.tickets, {
      code, title: form.title.trim(), description: form.description.trim(), category: form.category,
      priority: form.priority as TicketPriority, status: "Open", flatNumber: flatNumber || "—",
      createdBy: user?.id ?? "", createdByName: user?.name ?? "", createdAt: iso, updatedAt: iso,
    });
    logActivity({ user: user?.name ?? "", role: user?.role ?? "tenant", action: "Created ticket", entity: "Ticket", description: `${user?.name} raised ${code} — ${form.title}.` });
    notify({ title: "New ticket raised", body: `${code} — ${form.title} (${flatNumber})`, category: "Ticket", forRoles: ["admin", "supervisor"] });
    setForm({ title: "", description: "", category: "Maintenance", priority: "Medium" });
    setError(""); setOpen(false); toast.success("Ticket created");
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={isResident ? "My tickets" : "Tickets"}
        subtitle={`${rows.length} complaints`}
        action={isResident ? (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button size="sm" className="rounded-full"><Plus className="size-4" /> New</Button></DialogTrigger>
            <DialogContent className="rounded-2xl">
              <DialogHeader><DialogTitle>Create ticket</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div className="space-y-1.5"><Label>Title</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Category</Label>
                    <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Priority</Label>
                    <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>{PRIORITIES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-1.5"><Label>Description</Label><Textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
                <Button variant="outline" className="w-full rounded-xl" onClick={() => toast.info("Attachments are simulated in demo mode")}>Add attachment</Button>
                {error ? <p className="text-sm text-destructive">{error}</p> : null}
              </div>
              <DialogFooter><Button className="w-full" onClick={create}>Submit ticket</Button></DialogFooter>
            </DialogContent>
          </Dialog>
        ) : undefined}
      />
      <SearchBar value={term} onChange={setTerm} placeholder="Search tickets" />
      <FilterChips options={TABS} value={tab} onChange={setTab} />
      {rows.length === 0 ? (
        <EmptyState icon={<TicketIcon className="size-6" />} title="No tickets here" description="Raise a complaint and the society team will pick it up." />
      ) : (
        <div className="space-y-2">
          {rows.map((t) => (
            <Link key={t.id} to="/app/tickets/$id" params={{ id: t.id }}>
              <Card className="mb-2 flex-row items-center gap-3 p-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{t.title}</p>
                  <p className="truncate text-xs text-muted-foreground">{t.code} · {t.category} · {t.flatNumber} · {timeAgo(t.createdAt)}</p>
                  <div className="mt-1 flex gap-1.5"><StatusBadge status={t.priority} /><StatusBadge status={t.status} /></div>
                </div>
                <ChevronRight className="size-4 text-muted-foreground" />
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
