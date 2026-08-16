import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Car, Building2, Users, ChevronRight, ScanSearch } from "lucide-react";
import { Card } from "@/components/ui/card";
import { EmptyState, Initials, SearchBar, StatusBadge, FilterChips } from "@/components/common";
import { globalSearch } from "@/lib/search";
import { useDataVersion, useHydrated } from "@/lib/store";
import { maskAadhaar } from "@/lib/db";

const TABS = ["All", "Users", "Residents", "Vehicles", "Flats", "Tickets", "Staff", "Members"] as const;
type Tab = (typeof TABS)[number];

export function GlobalSearchPanel({
  large,
  showAadhaar = false,
}: {
  large?: boolean | undefined;
  showAadhaar?: boolean | undefined;
}) {
  const [term, setTerm] = useState("");
  const [tab, setTab] = useState<Tab>("All");
  const version = useDataVersion();
  const hydrated = useHydrated();
  const results = useMemo(() => (hydrated ? globalSearch(term) : { residents: [], vehicles: [], flats: [], members: [], users: [], staff: [], tickets: [] }), [term, version, hydrated]);

  const total = results.residents.length + results.vehicles.length + results.flats.length + results.members.length + results.users.length + results.staff.length + results.tickets.length;
  const show = (t: Tab) => tab === "All" || tab === t;

  return (
    <div className="space-y-4">
      <div className="sticky top-[57px] z-20 -mx-4 space-y-3 bg-background/95 px-4 pt-1 pb-3 backdrop-blur md:static md:mx-0 md:bg-transparent md:px-0">
        <SearchBar
          value={term}
          onChange={setTerm}
          autoFocus={large}
          size={large ? "lg" : "md"}
          placeholder="Search resident, vehicle, or flat number"
        />
        <FilterChips options={TABS} value={tab} onChange={setTab} />
      </div>

      {!term ? (
        <EmptyState
          icon={<ScanSearch className="size-6" />}
          title="Start typing to verify"
          description="Search by resident name (Rahul Sharma), vehicle number (RJ14AB1234) or flat number (A-204)."
        />
      ) : total === 0 ? (
        <EmptyState title="No results found" description={`Nothing matched “${term}”. Check the spelling or try a flat number.`} />
      ) : (
        <div className="space-y-5">
          {show("Residents") && results.residents.length > 0 ? (
            <section className="space-y-2">
              <SectionTitle icon={<Users className="size-4" />} label={`Residents (${results.residents.length})`} />
              {results.residents.map((r) => (
                <Link key={r.id} to="/app/residents/$id" params={{ id: r.id }}>
                  <Card className="mb-2 flex-row items-center gap-3 p-3">
                    <Initials name={r.name} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{r.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {r.flatNumber} · {r.kind} · {r.phone}
                      </p>
                      {showAadhaar ? (
                        <p className="text-[11px] text-muted-foreground">Aadhaar {maskAadhaar(r.aadhaar)}</p>
                      ) : null}
                    </div>
                    <StatusBadge status={r.status} />
                    <ChevronRight className="size-4 text-muted-foreground" />
                  </Card>
                </Link>
              ))}
            </section>
          ) : null}

          {show("Vehicles") && results.vehicles.length > 0 ? (
            <section className="space-y-2">
              <SectionTitle icon={<Car className="size-4" />} label={`Vehicles (${results.vehicles.length})`} />
              {results.vehicles.map((v) => (
                <Card key={v.id} className="mb-2 flex-row items-center gap-3 p-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent/20 text-accent-foreground">
                    <Car className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-semibold tracking-wide">{v.number}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {v.brand} {v.model} · {v.color} · {v.type}
                    </p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {v.ownerName} · {v.flatNumber}
                    </p>
                  </div>
                  <StatusBadge status={v.status} />
                </Card>
              ))}
            </section>
          ) : null}

          {show("Flats") && results.flats.length > 0 ? (
            <section className="space-y-2">
              <SectionTitle icon={<Building2 className="size-4" />} label={`Flats (${results.flats.length})`} />
              {results.flats.map((f) => (
                <Card key={f.id} className="mb-2 flex-row items-center gap-3 p-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 font-display text-xs font-semibold text-primary">
                    {f.number}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{f.number}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {f.building} · Floor {f.floor} · {f.type}
                    </p>
                  </div>
                  <StatusBadge status={f.status} />
                </Card>
              ))}
            </section>
          ) : null}

          {show("Members") && results.members.length > 0 ? (
            <section className="space-y-2">
              <SectionTitle icon={<Users className="size-4" />} label={`Family members (${results.members.length})`} />
              {results.members.map((m) => (
                <Card key={m.id} className="mb-2 flex-row items-center gap-3 p-3">
                  <Initials name={m.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{m.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {m.relationship} · {m.flatNumber} · {m.residentType}
                    </p>
                  </div>
                  <StatusBadge status={m.status} />
                </Card>
              ))}
            </section>
          ) : null}

          {show("Users") && results.users.length > 0 ? (
            <section className="space-y-2">
              <SectionTitle icon={<Users className="size-4" />} label={`Users (${results.users.length})`} />
              {results.users.map((u) => (
                <Link key={u.id} to="/app/users/$id" params={{ id: u.id }}>
                  <Card className="mb-2 flex-row items-center gap-3 p-3 hover:border-primary/50 transition-colors">
                    <Initials name={u.name} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{u.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {u.role.toUpperCase()} · {u.email}
                      </p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${u.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {u.active ? "Active" : "Inactive"}
                    </span>
                    <ChevronRight className="size-4 text-muted-foreground" />
                  </Card>
                </Link>
              ))}
            </section>
          ) : null}

          {show("Staff") && results.staff.length > 0 ? (
            <section className="space-y-2">
              <SectionTitle icon={<Users className="size-4" />} label={`Staff (${results.staff.length})`} />
              {results.staff.map((s) => (
                <Card key={s.id} className="mb-2 flex-row items-center gap-3 p-3">
                  <Initials name={s.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{s.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {s.role} · {s.shift} {s.location ? `· ${s.location}` : ""}
                    </p>
                  </div>
                  <StatusBadge status={s.status} />
                </Card>
              ))}
            </section>
          ) : null}

          {show("Tickets") && results.tickets.length > 0 ? (
            <section className="space-y-2">
              <SectionTitle icon={<ScanSearch className="size-4" />} label={`Tickets (${results.tickets.length})`} />
              {results.tickets.map((t) => (
                <Card key={t.id} className="mb-2 flex-row items-center gap-3 p-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{t.title}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {t.id} · {t.category} · {t.flatNumber}
                    </p>
                  </div>
                  <StatusBadge status={t.status} />
                </Card>
              ))}
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}

function SectionTitle({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
      {icon}
      {label}
    </div>
  );
}
