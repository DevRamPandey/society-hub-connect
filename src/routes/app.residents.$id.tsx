import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  PageHeader, DetailRow, SectionCard, StatusBadge, Initials, EmptyState, ConfirmDialog, formatDate,
} from "@/components/common";
import { useAuth, can, useCollection } from "@/lib/store";
import {
  KEYS, maskAadhaar, updateItem, logActivity, notify,
  type Member, type Owner, type Tenant, type Vehicle, type Ticket,
} from "@/lib/db";

export const Route = createFileRoute("/app/residents/$id")({ component: ResidentDetail });

function ResidentDetail() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const owners = useCollection<Owner>(KEYS.owners);
  const tenants = useCollection<Tenant>(KEYS.tenants);
  const members = useCollection<Member>(KEYS.members);
  const vehicles = useCollection<Vehicle>(KEYS.vehicles);
  const tickets = useCollection<Ticket>(KEYS.tickets);

  const owner = owners.find((o) => o.id === id);
  const tenant = tenants.find((t) => t.id === id);
  const person = owner ?? tenant;
  const [openLeft, setOpenLeft] = useState(false);
  const [moveOutDate, setMoveOutDate] = useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState("");
  const [remarks, setRemarks] = useState("");
  const [meter, setMeter] = useState("");

  if (!person) return <EmptyState title="Resident not found" description="This record may have been removed." />;

  const flatVehicles = vehicles.filter((v) => v.parentId === person.id);
  const flatMembers = members.filter((m) => m.parentId === person.id);
  const flatTickets = tickets.filter((t) => t.flatNumber === person.flatNumber);
  const linkedOwner = tenant ? owners.find((o) => o.id === tenant.ownerId) : owner;
  const canMarkLeft = can(user?.role, "markLeft") && !!tenant && tenant.status !== "Left";
  const canVerify = can(user?.role, "manageOwners") && !!owner;

  const markLeft = () => {
    if (!tenant) return;
    updateItem<Tenant>(KEYS.tenants, tenant.id, {
      status: "Left",
      moveOutDate,
      moveOutReason: reason || "Not specified",
      moveOutRemarks: remarks,
      meterReading: meter,
    });
    flatVehicles.forEach((v) => updateItem<Vehicle>(KEYS.vehicles, v.id, { status: "Inactive" }));
    flatMembers.forEach((m) => updateItem<Member>(KEYS.members, m.id, { status: "Left" }));
    logActivity({
      user: user?.name ?? "", role: user?.role ?? "admin", action: "Marked tenant LEFT", entity: "Tenant",
      description: `${user?.name} marked ${tenant.name} (${tenant.flatNumber}) as LEFT.`,
    });
    notify({ title: "Resident moved out", body: `${tenant.name} (${tenant.flatNumber}) marked as LEFT.`, category: "Move-out", forRoles: ["admin", "supervisor", "guard", "broker"] });
    setOpenLeft(false);
    toast.success("Resident marked as LEFT — history preserved");
  };

  const setVerification = (status: "Verified" | "Rejected") => {
    if (!owner) return;
    updateItem<Owner>(KEYS.owners, owner.id, { verification: status });
    logActivity({
      user: user?.name ?? "", role: user?.role ?? "broker", action: "Owner verification", entity: "Owner",
      description: `${owner.name} (${owner.flatNumber}) marked ${status}.`,
    });
    toast.success(`Owner ${status.toLowerCase()}`);
  };

  return (
    <div className="space-y-4">
      <button onClick={() => navigate({ to: "/app/residents" })} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
        <ArrowLeft className="size-4" /> Back
      </button>
      <Card className="flex-row items-center gap-4 p-4">
        <Initials name={person.name} className="size-14 text-base" />
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-lg font-semibold">{person.name}</h1>
          <p className="truncate text-xs text-muted-foreground">
            {person.flatNumber} · {owner ? "Owner" : "Tenant"} · {person.phone}
          </p>
        </div>
        <StatusBadge status={person.status} />
      </Card>

      <SectionCard title="Profile">
        <div>
          <DetailRow label="Email" value={person.email} />
          <DetailRow label="Phone" value={person.phone} />
          <DetailRow label="Flat" value={person.flatNumber} />
          <DetailRow label="Aadhaar" value={maskAadhaar(person.aadhaar)} />
          {tenant ? (
            <>
              <DetailRow label="Rent" value={`₹${tenant.rentAmount.toLocaleString("en-IN")}/month`} />
              <DetailRow label="Deposit" value={tenant.deposit ? `₹${tenant.deposit.toLocaleString("en-IN")}` : "—"} />
              <DetailRow label="Move-in" value={formatDate(tenant.moveInDate)} />
              <DetailRow label="Move-out" value={tenant.moveOutDate ? formatDate(tenant.moveOutDate) : "—"} />
              <DetailRow label="Agreement" value={tenant.agreementNumber ?? "—"} />
              <DetailRow label="Agreement period" value={`${formatDate(tenant.agreementStart)} → ${formatDate(tenant.agreementEnd)}`} />
              {tenant.moveOutReason ? <DetailRow label="Move-out reason" value={tenant.moveOutReason} /> : null}
            </>
          ) : (
            <>
              <DetailRow label="Address" value={owner?.address} />
              <DetailRow label="Verification" value={<StatusBadge status={owner!.verification} />} />
            </>
          )}
        </div>
      </SectionCard>

      {linkedOwner ? (
        <SectionCard title="Owner">
          <div className="flex items-center gap-3 rounded-xl border border-border p-3">
            <Initials name={linkedOwner.name} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{linkedOwner.name}</p>
              <p className="truncate text-xs text-muted-foreground">{linkedOwner.phone}</p>
            </div>
            <StatusBadge status={linkedOwner.verification} />
          </div>
        </SectionCard>
      ) : null}

      <SectionCard title={`Family members (${flatMembers.length})`}>
        {flatMembers.length === 0 ? (
          <EmptyState title="No family members" description="No members are registered against this resident." />
        ) : (
          <div className="space-y-2">
            {flatMembers.map((m) => (
              <div key={m.id} className="flex items-center gap-3 rounded-xl border border-border p-3">
                <Initials name={m.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{m.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{m.relationship} · {maskAadhaar(m.aadhaar)}</p>
                </div>
                <StatusBadge status={m.status} />
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard title={`Vehicles (${flatVehicles.length})`}>
        {flatVehicles.length === 0 ? (
          <EmptyState title="No vehicles found" description="Add a vehicle to start managing parking information." />
        ) : (
          <div className="space-y-2">
            {flatVehicles.map((v) => (
              <div key={v.id} className="flex items-center gap-3 rounded-xl border border-border p-3">
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-semibold">{v.number}</p>
                  <p className="truncate text-xs text-muted-foreground">{v.brand} {v.model} · {v.type}</p>
                </div>
                <StatusBadge status={v.status} />
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard title={`Tickets (${flatTickets.length})`}>
        {flatTickets.length === 0 ? (
          <EmptyState title="No tickets" description="This flat has no complaints on record." />
        ) : (
          <div className="space-y-2">
            {flatTickets.map((t) => (
              <Link key={t.id} to="/app/tickets/$id" params={{ id: t.id }} className="flex items-center gap-3 rounded-xl border border-border p-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{t.code} · {t.title}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(t.createdAt)}</p>
                </div>
                <StatusBadge status={t.status} />
              </Link>
            ))}
          </div>
        )}
      </SectionCard>

      {canVerify ? (
        <div className="flex gap-2">
          <Button className="flex-1 rounded-xl" onClick={() => setVerification("Verified")}>Verify owner</Button>
          <Button variant="outline" className="flex-1 rounded-xl text-destructive" onClick={() => setVerification("Rejected")}>Reject</Button>
        </div>
      ) : null}

      {canMarkLeft ? (
        <Button variant="outline" className="w-full rounded-xl text-destructive" onClick={() => setOpenLeft(true)}>
          <LogOut className="size-4" /> Mark resident as LEFT
        </Button>
      ) : null}

      <ConfirmDialog
        open={openLeft}
        onOpenChange={setOpenLeft}
        title="Mark resident as LEFT?"
        description="Their access and vehicles become inactive. Historical records are preserved."
        confirmLabel="Confirm move-out"
        destructive
        onConfirm={markLeft}
      >
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label>Move-out date</Label>
            <Input type="date" value={moveOutDate} onChange={(e) => setMoveOutDate(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Reason</Label>
            <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Relocation, agreement ended…" />
          </div>
          <div className="space-y-1.5">
            <Label>Final meter reading</Label>
            <Input value={meter} onChange={(e) => setMeter(e.target.value)} placeholder="Optional" />
          </div>
          <div className="space-y-1.5">
            <Label>Remarks</Label>
            <Textarea value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Dues cleared, keys handed over…" />
          </div>
        </div>
      </ConfirmDialog>
    </div>
  );
}
