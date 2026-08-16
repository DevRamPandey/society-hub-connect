import { KEYS, list, type Flat, type Member, type Owner, type Tenant, type Vehicle } from "./db";

export interface ResidentRecord {
  id: string;
  kind: "Owner" | "Tenant";
  name: string;
  phone: string;
  email: string;
  flatNumber: string;
  status: string;
  aadhaar: string;
  ownerName?: string | undefined;
}

export function allResidents(): ResidentRecord[] {
  const owners = list<Owner>(KEYS.owners).map<ResidentRecord>((o) => ({
    id: o.id,
    kind: "Owner",
    name: o.name,
    phone: o.phone,
    email: o.email,
    flatNumber: o.flatNumber,
    status: o.status,
    aadhaar: o.aadhaar,
    ownerName: o.name,
  }));
  const tenants = list<Tenant>(KEYS.tenants).map<ResidentRecord>((t) => ({
    id: t.id,
    kind: "Tenant",
    name: t.name,
    phone: t.phone,
    email: t.email,
    flatNumber: t.flatNumber,
    status: t.status,
    aadhaar: t.aadhaar,
    ownerName: t.ownerName,
  }));
  return [...owners, ...tenants];
}

export interface GlobalResults {
  residents: ResidentRecord[];
  vehicles: Vehicle[];
  flats: Flat[];
  members: Member[];
  users: import("./db").User[];
  staff: import("./db").Staff[];
  tickets: import("./db").Ticket[];
}

export function globalSearch(term: string): GlobalResults {
  const q = term.trim().toLowerCase();
  if (q.length < 1) return { residents: [], vehicles: [], flats: [], members: [], users: [], staff: [], tickets: [] };
  const match = (...values: (string | undefined)[]) =>
    values.some((v) => (v ?? "").toLowerCase().replace(/[\s-]/g, "").includes(q.replace(/[\s-]/g, "")));

  return {
    residents: allResidents().filter((r) => match(r.name, r.flatNumber, r.phone, r.email)),
    vehicles: list<Vehicle>(KEYS.vehicles).filter((v) => match(v.number, v.ownerName, v.flatNumber, v.brand, v.model)),
    flats: list<Flat>(KEYS.flats).filter((f) => match(f.number, f.building, f.type)),
    members: list<Member>(KEYS.members).filter((m) => match(m.name, m.flatNumber, m.phone)),
    users: list<import("./db").User>(KEYS.users).filter((u) => match(u.name, u.email, u.phone, u.role, u.flatNumber)),
    staff: list<import("./db").Staff>(KEYS.staff).filter((s) => match(s.name, s.role, s.phone, s.agency, s.location)),
    tickets: list<import("./db").Ticket>(KEYS.tickets).filter((t) => match(t.title, t.description, t.category, t.flatNumber, t.status, t.id)),
  };
}
