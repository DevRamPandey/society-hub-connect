import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Building2, Users, Car, Ticket, ShieldCheck, UserPlus, Home, FileText, TrendingUp,
  Activity as ActivityIcon, ChevronRight, MessagesSquare,
} from "lucide-react";
import {
  Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid,
} from "recharts";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader, StatCard, StatusBadge, SectionCard, Initials, EmptyState, timeAgo, formatDate } from "@/components/common";
import { GlobalSearchPanel } from "@/components/guard-search";
import { useAuth, useCollection } from "@/lib/store";
import {
  KEYS, type ActivityLog, type Flat, type Member, type Owner, type Staff, type Tenant,
  type Ticket as TicketType, type Vehicle, type User, type ChatRoom,
} from "@/lib/db";

export const Route = createFileRoute("/app/")({
  component: DashboardRouter,
});

function DashboardRouter() {
  const { user } = useAuth();
  if (!user) return null;
  switch (user.role) {
    case "super_admin":
      return <SuperAdminDashboard />;
    case "admin":
      return <AdminDashboard />;
    case "supervisor":
      return <SupervisorDashboard />;
    case "guard":
      return <GuardDesk />;
    case "broker":
      return <BrokerDashboard />;
    default:
      return <ResidentDashboard />;
  }
}

function useSociety() {
  const users = useCollection<User>(KEYS.users);
  const flats = useCollection<Flat>(KEYS.flats);
  const owners = useCollection<Owner>(KEYS.owners);
  const tenants = useCollection<Tenant>(KEYS.tenants);
  const members = useCollection<Member>(KEYS.members);
  const vehicles = useCollection<Vehicle>(KEYS.vehicles);
  const staff = useCollection<Staff>(KEYS.staff);
  const tickets = useCollection<TicketType>(KEYS.tickets);
  const logs = useCollection<ActivityLog>(KEYS.logs);
  const chats = useCollection<ChatRoom>(KEYS.chats);
  return { users, flats, owners, tenants, members, vehicles, staff, tickets, logs, chats };
}

const CHART_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

function AdminDashboard() {
  const { user } = useAuth();
  const { flats, owners, tenants, members, vehicles, staff, tickets, logs } = useSociety();

  const occupied = flats.filter((f) => f.status !== "Vacant").length;
  const activeTenants = tenants.filter((t) => t.status !== "Left");
  const openTickets = tickets.filter((t) => t.status !== "Closed" && t.status !== "Resolved");

  const occupancyData = useMemo(
    () =>
      ["Owner Occupied", "Rented", "Vacant", "Under Maintenance"].map((s) => ({
        name: s,
        value: flats.filter((f) => f.status === s).length,
      })),
    [flats],
  );
  const vehicleData = useMemo(
    () => ["Car", "Bike", "Scooter", "Other"].map((t) => ({ name: t, value: vehicles.filter((v) => v.type === t).length })),
    [vehicles],
  );
  const ticketData = useMemo(
    () =>
      ["Open", "In Progress", "Waiting for Resident", "Resolved", "Closed"].map((s) => ({
        name: s.replace("Waiting for Resident", "Waiting"),
        value: tickets.filter((t) => t.status === s).length,
      })),
    [tickets],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${user?.name.split(" ")[0]}`}
        subtitle="Society-wide overview for Anupam Apartment"
        action={
          <Button asChild size="sm" className="hidden rounded-full sm:inline-flex">
            <Link to="/app/search">Search society</Link>
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total flats" value={flats.length} icon={<Building2 className="size-5" />} tone="primary" to="/app/flats" />
        <StatCard label="Occupied flats" value={occupied} icon={<Home className="size-5" />} tone="success" to="/app/flats" />
        <StatCard label="Vacant flats" value={flats.length - occupied} icon={<Home className="size-5" />} to="/app/flats" />
        <StatCard label="Total owners" value={owners.length} icon={<Users className="size-5" />} tone="primary" to="/app/residents" />
        <StatCard label="Active tenants" value={activeTenants.length} icon={<Users className="size-5" />} tone="accent" to="/app/residents" />
        <StatCard label="Family members" value={members.length} icon={<Users className="size-5" />} to="/app/members" />
        <StatCard label="Vehicles" value={vehicles.length} icon={<Car className="size-5" />} tone="accent" to="/app/vehicles" />
        <StatCard label="Open tickets" value={openTickets.length} icon={<Ticket className="size-5" />} tone="destructive" to="/app/tickets" />
        <StatCard label="Active guards" value={staff.filter((s) => s.role === "guard" && s.status !== "Inactive").length} icon={<ShieldCheck className="size-5" />} tone="success" to="/app/staff" />
        <StatCard label="Supervisors" value={staff.filter((s) => s.role === "supervisor" && s.status !== "Inactive").length} icon={<ShieldCheck className="size-5" />} to="/app/staff" />
        <StatCard label="Brokers" value={staff.filter((s) => s.role === "broker" && s.status !== "Inactive").length} icon={<UserPlus className="size-5" />} to="/app/staff" />
        <StatCard label="Documents" value={useCollection(KEYS.documents).length} icon={<FileText className="size-5" />} to="/app/documents" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard title="Occupancy">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={occupancyData} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80} paddingAngle={3}>
                  {occupancyData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-1 text-[11px] text-muted-foreground">
            {occupancyData.map((d, i) => (
              <span key={d.name} className="flex items-center gap-1.5">
                <span className="size-2 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                {d.name} ({d.value})
              </span>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Owners vs tenants">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[{ name: "Owners", value: owners.length }, { name: "Tenants", value: activeTenants.length }, { name: "Members", value: members.length }]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} />
                <YAxis tickLine={false} axisLine={false} fontSize={11} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="var(--chart-1)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Tickets by status">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ticketData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={10} interval={0} angle={-15} height={40} />
                <YAxis tickLine={false} axisLine={false} fontSize={11} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="var(--chart-2)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Vehicle distribution">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vehicleData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border)" />
                <XAxis type="number" tickLine={false} axisLine={false} fontSize={11} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} fontSize={11} width={60} />
                <Tooltip />
                <Bar dataKey="value" fill="var(--chart-3)" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Monthly registrations">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyRegistrations(tenants)}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} />
                <YAxis tickLine={false} axisLine={false} fontSize={11} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="var(--chart-4)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard
          title="Recent activity"
          action={
            <Link to="/app/activity" className="text-xs font-medium text-primary">
              View all
            </Link>
          }
        >
          <div className="space-y-3">
            {logs.slice(0, 6).map((l) => (
              <div key={l.id} className="flex gap-3">
                <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
                  <ActivityIcon className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm leading-snug">{l.description}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {l.user} · {timeAgo(l.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}

function monthlyRegistrations(tenants: Tenant[]) {
  const months: { name: string; value: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = d.toLocaleDateString("en-IN", { month: "short" });
    const value = tenants.filter((t) => {
      const c = new Date(t.createdAt);
      return c.getMonth() === d.getMonth() && c.getFullYear() === d.getFullYear();
    }).length;
    months.push({ name: key, value });
  }
  return months;
}

function SupervisorDashboard() {
  const { user } = useAuth();
  const { flats, tenants, vehicles, staff, tickets } = useSociety();
  const guards = staff.filter((s) => s.role === "guard");

  return (
    <div className="space-y-6">
      <PageHeader title={`Hello, ${user?.name.split(" ")[0]}`} subtitle="Operations overview & guard duty status" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Occupied flats" value={flats.filter((f) => f.status !== "Vacant").length} icon={<Building2 className="size-5" />} tone="primary" to="/app/flats" />
        <StatCard label="Active residents" value={tenants.filter((t) => t.status === "Active").length} icon={<Users className="size-5" />} tone="success" to="/app/residents" />
        <StatCard label="Vehicles" value={vehicles.length} icon={<Car className="size-5" />} tone="accent" to="/app/vehicles" />
        <StatCard label="Open tickets" value={tickets.filter((t) => t.status === "Open").length} icon={<Ticket className="size-5" />} tone="destructive" to="/app/tickets" />
      </div>

      <SectionCard title="Guards on duty" action={<Link to="/app/staff" className="text-xs font-medium text-primary">All guards</Link>}>
        <div className="space-y-2">
          {guards.slice(0, 5).map((g) => (
            <div key={g.id} className="flex items-center gap-3 rounded-xl border border-border p-3">
              <Initials name={g.name} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{g.name}</p>
                <p className="truncate text-xs text-muted-foreground">{g.location} · {g.shift}</p>
              </div>
              <StatusBadge status={g.status} />
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Latest tickets" action={<Link to="/app/tickets" className="text-xs font-medium text-primary">All tickets</Link>}>
        <div className="space-y-2">
          {tickets.slice(0, 5).map((t) => (
            <Link key={t.id} to="/app/tickets/$id" params={{ id: t.id }} className="flex items-center gap-3 rounded-xl border border-border p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{t.code} · {t.title}</p>
                <p className="truncate text-xs text-muted-foreground">{t.flatNumber} · {t.category} · {timeAgo(t.createdAt)}</p>
              </div>
              <StatusBadge status={t.status} />
              <ChevronRight className="size-4 text-muted-foreground" />
            </Link>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

function GuardDesk() {
  const { user } = useAuth();
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-semibold">Gate verification</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {user?.name} · Search a resident, vehicle or flat before allowing entry.
        </p>
      </div>
      <GlobalSearchPanel large />
    </div>
  );
}

function BrokerDashboard() {
  const { user } = useAuth();
  const { tenants, owners } = useSociety();
  const mine = tenants.filter((t) => t.registeredBy === user?.name);
  const pendingOwners = owners.filter((o) => o.verification !== "Verified");

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Namaste, ${user?.name.split(" ")[0]}`}
        subtitle="Tenant onboarding & owner verification"
        action={
          <Button asChild size="sm" className="rounded-full">
            <Link to="/app/register-tenant">
              <UserPlus className="size-4" /> Register
            </Link>
          </Button>
        }
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Tenants registered" value={mine.length} icon={<Users className="size-5" />} tone="primary" />
        <StatCard label="Active tenants" value={tenants.filter((t) => t.status === "Active").length} icon={<Users className="size-5" />} tone="success" />
        <StatCard label="Owners pending verification" value={pendingOwners.length} icon={<ShieldCheck className="size-5" />} tone="accent" to="/app/residents" />
        <StatCard label="Total owners" value={owners.length} icon={<Building2 className="size-5" />} to="/app/residents" />
      </div>

      <SectionCard title="Owner verification queue" action={<Link to="/app/residents" className="text-xs font-medium text-primary">Manage</Link>}>
        {pendingOwners.length === 0 ? (
          <EmptyState title="All owners verified" description="No ownership records are awaiting verification right now." />
        ) : (
          <div className="space-y-2">
            {pendingOwners.map((o) => (
              <Link key={o.id} to="/app/residents/$id" params={{ id: o.id }} className="flex items-center gap-3 rounded-xl border border-border p-3">
                <Initials name={o.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{o.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{o.flatNumber} · {o.phone}</p>
                </div>
                <StatusBadge status={o.verification} />
              </Link>
            ))}
          </div>
        )}
      </SectionCard>

      <SectionCard title="Recently onboarded">
        {mine.length === 0 ? (
          <EmptyState
            title="No registrations yet"
            description="Register a tenant to create their account and welcome email."
          />
        ) : (
          <div className="space-y-2">
            {mine.slice(0, 6).map((t) => (
              <Link key={t.id} to="/app/residents/$id" params={{ id: t.id }} className="flex items-center gap-3 rounded-xl border border-border p-3">
                <Initials name={t.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{t.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{t.flatNumber} · Moved in {formatDate(t.moveInDate)}</p>
                </div>
                <StatusBadge status={t.status} />
              </Link>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}

function ResidentDashboard() {
  const { user } = useAuth();
  const { owners, tenants, members, vehicles, tickets } = useSociety();
  const isOwner = user?.role === "owner";
  const record = isOwner
    ? owners.find((o) => o.userId === user?.id)
    : tenants.find((t) => t.userId === user?.id);
  const flatNumber = record?.flatNumber ?? user?.flatNumber ?? "—";
  const myMembers = members.filter((m) => m.parentId === record?.id);
  const myVehicles = vehicles.filter((v) => v.parentId === record?.id);
  const myTickets = tickets.filter((t) => t.createdBy === user?.id || t.flatNumber === flatNumber);
  const tenantForFlat = tenants.find((t) => t.flatNumber === flatNumber && t.status !== "Left");
  const ownerForFlat = owners.find((o) => o.flatNumber === flatNumber);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl gradient-brand p-5 text-primary-foreground shadow-[var(--shadow-lift)]">
        <p className="text-xs opacity-80">{isOwner ? "Flat Owner" : "Tenant"} · Anupam Apartment</p>
        <h1 className="mt-1 font-display text-2xl font-semibold">{user?.name}</h1>
        <div className="mt-4 flex flex-wrap gap-4 text-sm">
          <span className="rounded-xl bg-white/15 px-3 py-1.5">Flat {flatNumber}</span>
          <span className="rounded-xl bg-white/15 px-3 py-1.5">{myMembers.length} family members</span>
          <span className="rounded-xl bg-white/15 px-3 py-1.5">{myVehicles.length} vehicles</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="My vehicles" value={myVehicles.length} icon={<Car className="size-5" />} tone="accent" to="/app/vehicles" />
        <StatCard label="Family members" value={myMembers.length} icon={<Users className="size-5" />} tone="primary" to="/app/members" />
        <StatCard label="Open tickets" value={myTickets.filter((t) => t.status !== "Closed" && t.status !== "Resolved").length} icon={<Ticket className="size-5" />} tone="destructive" to="/app/tickets" />
        <StatCard label="Community chat" value={"Open"} icon={<MessagesSquare className="size-5" />} to="/app/chat" />
      </div>

      {isOwner ? (
        <SectionCard title="Current tenant">
          {tenantForFlat ? (
            <Link to="/app/residents/$id" params={{ id: tenantForFlat.id }} className="flex items-center gap-3 rounded-xl border border-border p-3">
              <Initials name={tenantForFlat.name} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{tenantForFlat.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  ₹{tenantForFlat.rentAmount.toLocaleString("en-IN")}/month · since {formatDate(tenantForFlat.moveInDate)}
                </p>
              </div>
              <StatusBadge status={tenantForFlat.status} />
            </Link>
          ) : (
            <EmptyState title="No active tenant" description="Your flat is currently owner-occupied or vacant." />
          )}
        </SectionCard>
      ) : (
        <SectionCard title="Owner details">
          {ownerForFlat ? (
            <div className="flex items-center gap-3 rounded-xl border border-border p-3">
              <Initials name={ownerForFlat.name} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{ownerForFlat.name}</p>
                <p className="truncate text-xs text-muted-foreground">{ownerForFlat.phone} · {ownerForFlat.email}</p>
              </div>
              <StatusBadge status={ownerForFlat.verification} />
            </div>
          ) : (
            <EmptyState title="Owner not linked" description="The society office has not linked an owner to this flat yet." />
          )}
        </SectionCard>
      )}

      <SectionCard title="My recent tickets" action={<Link to="/app/tickets" className="text-xs font-medium text-primary">All tickets</Link>}>
        {myTickets.length === 0 ? (
          <EmptyState title="No tickets yet" description="Raise a complaint and the society team will pick it up." />
        ) : (
          <div className="space-y-2">
            {myTickets.slice(0, 4).map((t) => (
              <Link key={t.id} to="/app/tickets/$id" params={{ id: t.id }} className="flex items-center gap-3 rounded-xl border border-border p-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{t.title}</p>
                  <p className="truncate text-xs text-muted-foreground">{t.code} · {timeAgo(t.createdAt)}</p>
                </div>
                <StatusBadge status={t.status} />
              </Link>
            ))}
          </div>
        )}
      </SectionCard>

      <div className="grid gap-3 sm:grid-cols-2">
        <Button asChild variant="outline" className="h-14 justify-start rounded-2xl">
          <Link to="/app/tickets"><Ticket className="size-5" /> Raise a complaint</Link>
        </Button>
        <Button asChild variant="outline" className="h-14 justify-start rounded-2xl">
          <Link to="/app/vehicles"><Car className="size-5" /> Manage vehicles</Link>
        </Button>
        <Button asChild variant="outline" className="h-14 justify-start rounded-2xl">
          <Link to="/app/members"><Users className="size-5" /> Family members</Link>
        </Button>
        <Button asChild variant="outline" className="h-14 justify-start rounded-2xl">
          <Link to="/app/documents"><FileText className="size-5" /> My documents</Link>
        </Button>
      </div>

    </div>
  );
}

export function SuperAdminDashboard() {
  const { user } = useAuth();
  const { users, flats, owners, tenants, members, vehicles, staff, tickets, logs, chats } = useSociety();

  const occupied = flats.filter((f) => f.status !== "Vacant").length;
  const activeTenants = tenants.filter((t) => t.status !== "Left");
  const openTickets = tickets.filter((t) => t.status !== "Closed" && t.status !== "Resolved");
  const resolvedTickets = tickets.filter((t) => t.status === "Resolved" || t.status === "Closed");
  const activeUsers = users.filter((u) => u.active).length;
  const adminCount = users.filter((u) => u.role === "admin").length;
  
  const occupancyData = useMemo(() => ["Owner Occupied", "Rented", "Vacant", "Under Maintenance"].map((s) => ({
    name: s, value: flats.filter((f) => f.status === s).length
  })), [flats]);
  const vehicleData = useMemo(() => ["Car", "Bike", "Scooter", "Other"].map((t) => ({
    name: t, value: vehicles.filter((v) => v.type === t).length
  })), [vehicles]);
  const ticketData = useMemo(() => ["Open", "In Progress", "Waiting for Resident", "Resolved", "Closed"].map((s) => ({
    name: s.replace("Waiting for Resident", "Waiting"), value: tickets.filter((t) => t.status === s).length
  })), [tickets]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <PageHeader
        title={`Super Admin: ${user?.name}`}
        subtitle="Master system control and society-wide analytics"
        action={
          <Button asChild size="sm" className="hidden rounded-full sm:inline-flex bg-primary">
            <Link to="/app/search"><Search className="size-4 mr-2" /> Global Search</Link>
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        <StatCard label="Total Flats" value={flats.length} icon={<Building2 className="size-5" />} tone="primary" to="/app/flats" />
        <StatCard label="Occupied" value={occupied} icon={<Home className="size-5" />} tone="success" to="/app/flats" />
        <StatCard label="Vacant" value={flats.length - occupied} icon={<Home className="size-5" />} to="/app/flats" />
        <StatCard label="Owners" value={owners.length} icon={<Users className="size-5" />} tone="primary" to="/app/residents" />
        <StatCard label="Tenants" value={activeTenants.length} icon={<Users className="size-5" />} tone="accent" to="/app/residents" />
        <StatCard label="Family Members" value={members.length} icon={<Users className="size-5" />} to="/app/members" />
        
        <StatCard label="Vehicles" value={vehicles.length} icon={<Car className="size-5" />} tone="accent" to="/app/vehicles" />
        <StatCard label="Open Tickets" value={openTickets.length} icon={<Ticket className="size-5" />} tone="destructive" to="/app/tickets" />
        <StatCard label="Resolved Tickets" value={resolvedTickets.length} icon={<Ticket className="size-5" />} tone="success" to="/app/tickets" />
        
        <StatCard label="Active Users" value={activeUsers} icon={<UserPlus className="size-5" />} tone="success" to="/app/users" />
        <StatCard label="Admins" value={adminCount} icon={<ShieldCheck className="size-5" />} tone="destructive" to="/app/users" />
        <StatCard label="Guards" value={staff.filter(s => s.role === "guard").length} icon={<ShieldCheck className="size-5" />} to="/app/users" />
        <StatCard label="Supervisors" value={staff.filter(s => s.role === "supervisor").length} icon={<ShieldCheck className="size-5" />} to="/app/users" />
        <StatCard label="Brokers" value={staff.filter(s => s.role === "broker").length} icon={<UserPlus className="size-5" />} to="/app/users" />
        <StatCard label="Active Chats" value={chats.length} icon={<MessagesSquare className="size-5" />} to="/app/chat" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard title="Occupancy Overview">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={occupancyData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={4}>
                  {occupancyData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
            {occupancyData.map((d, i) => (
              <span key={d.name} className="flex items-center gap-2">
                <span className="size-2.5 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
                {d.name} ({d.value})
              </span>
            ))}
          </div>
        </SectionCard>

        <SectionCard title="Population Metrics">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[{ name: "Owners", value: owners.length }, { name: "Tenants", value: activeTenants.length }, { name: "Members", value: members.length }]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="var(--chart-1)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Support Tickets">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ticketData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} interval={0} angle={-15} height={40} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="var(--chart-2)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Vehicle Types">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vehicleData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border)" />
                <XAxis type="number" tickLine={false} axisLine={false} fontSize={12} allowDecimals={false} />
                <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} fontSize={12} width={70} />
                <Tooltip />
                <Bar dataKey="value" fill="var(--chart-3)" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Recent System Activities" className="lg:col-span-2" action={<Link to="/app/audit-logs" className="text-xs font-medium text-primary">View Full Logs</Link>}>
          <div className="space-y-3 mt-2">
            {logs.slice(0, 5).map((l) => (
              <div key={l.id} className="flex items-center gap-4 py-2 border-b last:border-0 border-border/50">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted/60 text-muted-foreground border">
                  <ActivityIcon className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{l.description}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {l.user} ({l.role}) · {timeAgo(l.createdAt)}
                  </p>
                </div>
                <StatusBadge status={l.entity} />
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
