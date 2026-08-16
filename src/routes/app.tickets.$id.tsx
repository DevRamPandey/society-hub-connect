import { useState, useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Send } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, DetailRow, SectionCard, StatusBadge, EmptyState, ConfirmDialog, timeAgo } from "@/components/common";
import { useAuth, can } from "@/lib/store";
import { api } from "@/lib/api";
import { Loader2 } from "lucide-react";
import type { Ticket, TicketComment, TicketPriority, TicketStatus } from "@/lib/db";

export const Route = createFileRoute("/app/tickets/$id")({ component: TicketDetail });
const STATUSES: TicketStatus[] = ["Open", "In Progress", "Waiting for Resident", "Resolved", "Closed"];
const PRIORITIES: TicketPriority[] = ["Low", "Medium", "High", "Urgent"];

function TicketDetail() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [comments, setComments] = useState<TicketComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [confirmClose, setConfirmClose] = useState(false);

  useEffect(() => {
    const fetchTicket = async () => {
      try {
        const [tRes, cRes] = await Promise.all([
          api.get(`/tickets/${id}`),
          api.get(`/tickets/${id}/comments`)
        ]);
        setTicket(tRes.data.data);
        setComments(cRes.data.data);
      } catch (error) {
        console.error("Failed to fetch ticket", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTicket();
  }, [id]);

  if (loading) return <div className="flex justify-center p-8 text-muted-foreground"><Loader2 className="size-6 animate-spin" /></div>;
  if (!ticket) return <EmptyState title="Ticket not found" description="This ticket may have been removed." />;

  const thread = comments;
  const isStaff = user?.role === "admin" || user?.role === "supervisor";

  const addComment = async () => {
    if (!text.trim()) return;
    try {
      const res = await api.post(`/tickets/${id}/comments`, { text: text.trim() });
      if (res.data.success) {
        setComments([...comments, res.data.data]);
        setText("");
        toast.success("Comment added");
      }
    } catch (error) {
      toast.error("Failed to add comment");
    }
  };

  const change = async (patch: Partial<Ticket>, label: string) => {
    if (patch.status) {
      try {
        const res = await api.patch(`/tickets/${id}/status`, { status: patch.status });
        if (res.data.success) {
          setTicket({ ...ticket, status: patch.status as TicketStatus });
          toast.success(`Ticket ${label}`);
        }
      } catch (error) {
        toast.error(`Failed to update ticket`);
      }
    } else {
      toast.info("Updating other fields is not implemented in demo phase");
    }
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
