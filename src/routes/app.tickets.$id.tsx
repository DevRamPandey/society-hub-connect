import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Send } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, DetailRow, SectionCard, StatusBadge, EmptyState, ConfirmDialog, timeAgo } from "@/components/common";
import { useAuth, can, useCollection } from "@/lib/store";
import { KEYS, addItem, logActivity, notify, updateItem, type Ticket, type TicketComment, type TicketPriority, type TicketStatus } from "@/lib/db";

export const Route = createFileRoute("/app/tickets/$id")({ component: TicketDetail });
const STATUSES: TicketStatus[] = ["Open", "In Progress", "Waiting for Resident", "Resolved", "Closed"];
const PRIORITIES: TicketPriority[] = ["Low", "Medium", "High", "Urgent"];

function TicketDetail() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const tickets = useCollection<Ticket>(KEYS.tickets);
  const comments = useCollection<TicketComment>(KEYS.comments);
  const [text, setText] = useState("");
  const [confirmClose, setConfirmClose] = useState(false);
  const ticket = tickets.find((t) => t.id === id);
  if (!ticket) return <EmptyState title="Ticket not found" description="This ticket may have been removed." />;

  const thread = comments.filter((c) => c.ticketId === ticket.id).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const isStaff = user?.role === "admin" || user?.role === "supervisor";

  const addComment = () => {
    if (!text.trim()) return;
    addItem<TicketComment>(KEYS.comments, {
      ticketId: ticket.id, author: user?.name ?? "", authorRole: user?.role ?? "tenant",
      text: text.trim(), createdAt: new Date().toISOString(),
    });
    updateItem<Ticket>(KEYS.tickets, ticket.id, { updatedAt: new Date().toISOString() });
    setText("");
    toast.success("Comment added");
  };

  const change = (patch: Partial<Ticket>, label: string) => {
    updateItem<Ticket>(KEYS.tickets, ticket.id, { ...patch, updatedAt: new Date().toISOString() });
    logActivity({ user: user?.name ?? "", role: user?.role ?? "admin", action: "Updated ticket", entity: "Ticket", description: `${ticket.code} ${label}.` });
    if (patch.status === "Resolved") {
      notify({ title: "Ticket resolved", body: `${ticket.code} — ${ticket.title} has been resolved.`, category: "Ticket", forRoles: ["admin", "supervisor", "tenant", "owner"] });
    }
    toast.success(`Ticket ${label}`);
  };

  return (
    <div className="space-y-4">
      <button onClick={() => navigate({ to: "/app/tickets" })} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
        <ArrowLeft className="size-4" /> Back to tickets
      </button>
      <PageHeader title={ticket.title} subtitle={`${ticket.code} · ${ticket.flatNumber}`} />
      <Card className="gap-2 p-4">
        <div className="flex gap-2"><StatusBadge status={ticket.status} /><StatusBadge status={ticket.priority} /><StatusBadge status={ticket.category} /></div>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{ticket.description}</p>
        <DetailRow label="Raised by" value={ticket.createdByName} />
        <DetailRow label="Assigned to" value={ticket.assignedTo ?? "Unassigned"} />
        <DetailRow label="Created" value={timeAgo(ticket.createdAt)} />
        <DetailRow label="Last update" value={timeAgo(ticket.updatedAt)} />
      </Card>

      {isStaff && can(user?.role, "manageTickets") ? (
        <SectionCard title="Manage ticket">
          <div className="grid gap-3 sm:grid-cols-2">
            <Select value={ticket.status} onValueChange={(v) => change({ status: v as TicketStatus }, `moved to ${v}`)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={ticket.priority} onValueChange={(v) => change({ priority: v as TicketPriority }, `priority set to ${v}`)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{PRIORITIES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <Button variant="outline" className="mt-3 w-full rounded-xl" onClick={() => change({ assignedTo: user?.name ?? "" }, `assigned to ${user?.name}`)}>
            Assign to me
          </Button>
        </SectionCard>
      ) : null}

      <SectionCard title="Timeline">
        <ol className="relative space-y-4 border-l border-border pl-4">
          {["Created", ticket.assignedTo ? "Assigned" : null, ticket.status].filter(Boolean).map((step, i) => (
            <li key={i} className="relative">
              <span className="absolute -left-[21px] top-1.5 size-2.5 rounded-full bg-primary" />
              <p className="text-sm font-medium">{step}</p>
              <p className="text-[11px] text-muted-foreground">{i === 0 ? timeAgo(ticket.createdAt) : timeAgo(ticket.updatedAt)}</p>
            </li>
          ))}
        </ol>
      </SectionCard>

      <SectionCard title={`Comments (${thread.length})`}>
        {thread.length === 0 ? (
          <EmptyState title="No comments yet" description="Start the conversation with the society team." />
        ) : (
          <div className="space-y-3">
            {thread.map((c) => (
              <div key={c.id} className="rounded-xl border border-border p-3">
                <p className="text-xs font-semibold">{c.author} <span className="font-normal text-muted-foreground">· {c.authorRole} · {timeAgo(c.createdAt)}</span></p>
                <p className="mt-1 text-sm">{c.text}</p>
              </div>
            ))}
          </div>
        )}
        <div className="mt-3 flex gap-2">
          <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a comment…" className="rounded-xl" />
          <Button onClick={addComment} aria-label="Send comment" className="rounded-xl"><Send className="size-4" /></Button>
        </div>
      </SectionCard>

      {ticket.status !== "Closed" ? (
        <Button variant="outline" className="w-full rounded-xl text-destructive" onClick={() => setConfirmClose(true)}>Close ticket</Button>
      ) : null}
      <ConfirmDialog
        open={confirmClose} onOpenChange={setConfirmClose}
        title="Close this ticket?" description="Closed tickets stay in history but can no longer be updated by residents."
        destructive confirmLabel="Close ticket"
        onConfirm={() => { change({ status: "Closed" }, "closed"); setConfirmClose(false); }}
      />
    </div>
  );
}
