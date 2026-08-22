/**
 * Data layer — localStorage backed.
 *
 * Every read/write in the app goes through this module. To move to a real
 * backend later, re-implement getData/setData (and the collection helpers)
 * against REST/GraphQL; no UI code needs to change.
 */

export type Role = "super_admin" | "admin" | "supervisor" | "guard" | "broker" | "owner" | "tenant";

export type ResidentStatus = "Active" | "Notice Period" | "Left" | "Blocked";
export type VerificationStatus = "Pending" | "Verified" | "Rejected";
export type GuardStatus = "Active" | "On Duty" | "Off Duty" | "Inactive";
export type VehicleStatus = "Active" | "Inactive" | "Sold" | "Removed";
export type FlatStatus = "Owner Occupied" | "Rented" | "Vacant" | "Under Maintenance";
export type TicketStatus = "Open" | "In Progress" | "Waiting for Resident" | "Resolved" | "Closed";
export type TicketPriority = "Low" | "Medium" | "High" | "Urgent";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  phone: string;
  photo?: string | undefined;
  aadhaar?: string | undefined;
  flatNumber?: string | undefined;
  active: boolean;
  createdAt: string;
}

export interface Owner {
  id: string;
  userId?: string | undefined;
  name: string;
  phone: string;
  email: string;
  flatNumber: string;
  address: string;
  aadhaar: string;
  ownershipProof?: string | undefined;
  verification: VerificationStatus;
  status: ResidentStatus;
  photo?: string | undefined;
  createdAt: string;
}

export interface Tenant {
  id: string;
  userId?: string | undefined;
  name: string;
  phone: string;
  email: string;
  dob?: string | undefined;
  gender?: string | undefined;
  currentAddress?: string | undefined;
  permanentAddress?: string | undefined;
  flatNumber: string;
  floor?: string | undefined;
  building?: string | undefined;
  ownerId?: string | undefined;
  ownerName?: string | undefined;
  ownerPhone?: string | undefined;
  rentAmount: number;
  deposit?: number | undefined;
  moveInDate: string;
  moveOutDate?: string | undefined;
  moveOutReason?: string | undefined;
  moveOutRemarks?: string | undefined;
  meterReading?: string | undefined;
  agreementNumber?: string | undefined;
  agreementStart?: string | undefined;
  agreementEnd?: string | undefined;
  aadhaar: string;
  status: ResidentStatus;
  photo?: string | undefined;
  registeredBy?: string | undefined;
  createdAt: string;
}

export interface Member {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  aadhaar: string;
  flatNumber: string;
  residentType: "Owner" | "Tenant";
  parentId: string;
  photo?: string | undefined;
  aadhaarImage?: string | undefined;
  status: ResidentStatus;
  createdAt: string;
}

export interface Vehicle {
  id: string;
  number: string;
  type: "Car" | "Bike" | "Scooter" | "Other";
  brand: string;
  model: string;
  color: string;
  flatNumber: string;
  ownerName: string;
  parentId: string;
  residentType: "Owner" | "Tenant";
  rc?: string | undefined;
  image?: string | undefined;
  status: VehicleStatus;
  createdAt: string;
}

export interface Flat {
  id: string;
  number: string;
  building: string;
  floor: number;
  type: string;
  area: number;
  ownerId?: string | undefined;
  tenantId?: string | undefined;
  status: FlatStatus;
  createdAt: string;
}

export interface Staff {
  id: string;
  userId?: string | undefined;
  name: string;
  phone: string;
  email: string;
  role: "guard" | "supervisor" | "broker";
  shift?: string | undefined;
  location?: string | undefined;
  status: GuardStatus;
  lastActive: string;
  photo?: string | undefined;
  createdAt: string;
}

export interface TicketComment {
  id: string;
  ticketId: string;
  author: string;
  authorRole: Role;
  text: string;
  createdAt: string;
}

export interface Ticket {
  id: string;
  code: string;
  title: string;
  description: string;
  category: string;
  priority: TicketPriority;
  status: TicketStatus;
  flatNumber: string;
  createdBy: string;
  createdByName: string;
  assignedTo?: string | undefined;
  attachment?: string | undefined;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentRecord {
  id: string;
  type: string;
  ownerName: string;
  flatNumber: string;
  status: "Verified" | "Pending" | "Rejected";
  uploadedAt: string;
  fileName: string;
}

export interface ChatRoom {
  id: string;
  name: string;
  description: string;
  roles: Role[];
}

export interface Message {
  id: string;
  roomId: string;
  authorId: string;
  authorName: string;
  authorRole: Role;
  text: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  category: string;
  forRoles: Role[];
  read: boolean;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  user: string;
  role: Role;
  action: string;
  entity: string;
  description: string;
  createdAt: string;
}

export interface Session {
  userId: string;
  loggedInAt: string;
}

export const KEYS = {
  users: "anupam_users",
  flats: "anupam_flats",
  owners: "anupam_owners",
  tenants: "anupam_tenants",
  members: "anupam_members",
  vehicles: "anupam_vehicles",
  documents: "anupam_documents",
  tickets: "anupam_tickets",
  comments: "anupam_ticket_comments",
  chats: "anupam_chats",
  messages: "anupam_messages",
  notifications: "anupam_notifications",
  staff: "anupam_staff",
  logs: "anupam_activity_logs",
  session: "anupam_auth_session",
  seeded: "anupam_seed_version",
  superAdmins: "anupam_super_admins",
  roles: "anupam_roles",
  permissions: "anupam_permissions",
  systemSettings: "anupam_system_settings",
  auditLogs: "anupam_audit_logs",
} as const;

const isBrowser = () => typeof window !== "undefined";

export function getData<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function setData<T>(key: string, value: T): T {
  if (isBrowser()) {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("anupam:data", { detail: key }));
  }
  return value;
}

export const uid = (prefix = "id") =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

export function list<T>(key: string): T[] {
  return getData<T[]>(key, []);
}

export function addItem<T extends { id: string }>(key: string, item: Omit<T, "id"> & { id?: string }): T {
  const rows = list<T>(key);
  const created = { ...item, id: item.id ?? uid(key.replace("anupam_", "")) } as T;
  setData(key, [created, ...rows]);
  return created;
}

export function updateItem<T extends { id: string }>(key: string, id: string, patch: Partial<T>): T | undefined {
  const rows = list<T>(key);
  let updated: T | undefined;
  const next = rows.map((r) => {
    if (r.id !== id) return r;
    updated = { ...r, ...patch };
    return updated;
  });
  setData(key, next);
  return updated;
}

export function deleteItem(key: string, id: string) {
  setData(
    key,
    list<{ id: string }>(key).filter((r) => r.id !== id),
  );
}

export function findItem<T extends { id: string }>(key: string, id?: string): T | undefined {
  if (!id) return undefined;
  return list<T>(key).find((r) => r.id === id);
}

export function searchItems<T>(key: string, term: string, fields: (keyof T)[]): T[] {
  const q = term.trim().toLowerCase();
  if (!q) return [];
  return list<T>(key).filter((row) =>
    fields.some((f) => String(row[f] ?? "").toLowerCase().includes(q)),
  );
}

export function maskAadhaar(value?: string) {
  if (!value) return "—";
  const digits = value.replace(/\D/g, "");
  const last = digits.slice(-4) || "0000";
  return `XXXX-XXXX-${last}`;
}

export function logActivity(entry: Omit<ActivityLog, "id" | "createdAt">) {
  addItem<ActivityLog>(KEYS.logs, { ...entry, createdAt: new Date().toISOString() });
}

export function notify(entry: Omit<AppNotification, "id" | "createdAt" | "read">) {
  addItem<AppNotification>(KEYS.notifications, {
    ...entry,
    read: false,
    createdAt: new Date().toISOString(),
  });
}

/* ------------------------------------------------------------------ seed */

const now = Date.now();
const daysAgo = (d: number) => new Date(now - d * 86400000).toISOString();

const OWNER_NAMES: [string, string][] = [
  ["Rajesh Sharma", "A-101"],
  ["Meena Agarwal", "A-204"],
  ["Vikram Choudhary", "A-302"],
  ["Sunita Verma", "B-101"],
  ["Anil Kapoor", "B-205"],
  ["Deepa Nair", "B-304"],
  ["Suresh Reddy", "C-102"],
  ["Kavita Joshi", "C-203"],
  ["Manoj Gupta", "C-401"],
  ["Pooja Malhotra", "D-105"],
];

const TENANT_NAMES: [string, string][] = [
  ["Rahul Sharma", "A-204"],
  ["Priya Menon", "B-205"],
  ["Amit Patel", "C-203"],
  ["Neha Singh", "D-105"],
  ["Karan Bhatia", "A-302"],
  ["Shweta Rao", "B-304"],
  ["Imran Khan", "C-401"],
  ["Divya Iyer", "A-101"],
  ["Rohit Kulkarni", "B-101"],
  ["Ananya Das", "C-102"],
];

const phone = (i: number) => `+91 9${(820000000 + i * 137917).toString().slice(0, 9)}`;
const aadhaarOf = (i: number) => `XXXX-XXXX-${(1000 + i * 37).toString().slice(0, 4)}`;

export const DEMO_PASSWORD = "anupam123";

export function seedIfNeeded(force = false) {
  if (!isBrowser()) return;
  if (!force && window.localStorage.getItem(KEYS.seeded) === "v2") return;

  const users: User[] = [];
  const owners: Owner[] = [];
  const tenants: Tenant[] = [];
  const members: Member[] = [];
  const vehicles: Vehicle[] = [];
  const flats: Flat[] = [];
  const staff: Staff[] = [];
  const documents: DocumentRecord[] = [];

  const mkUser = (name: string, email: string, role: Role, i: number, flatNumber?: string): User => {
    const u: User = {
      id: uid("usr"),
      name,
      email,
      password: DEMO_PASSWORD,
      role,
      phone: phone(i),
      flatNumber,
      active: true,
      createdAt: daysAgo(200 - i),
    };
    users.push(u);
    return u;
  };

  mkUser("Super Admin", "superadmin@anupamapartment.com", "super_admin", 0);
  mkUser("Anupam Admin", "admin@anupamapartment.com", "admin", 1);
  const supUser = mkUser("Ramesh Yadav", "supervisor@anupamapartment.com", "supervisor", 2);
  const guardUser = mkUser("Shyam Singh", "guard@anupamapartment.com", "guard", 3);
  const brokerUser = mkUser("Nitin Bansal", "broker@anupamapartment.com", "broker", 4);

  // Flats
  const buildings = ["A", "B", "C", "D"];
  const types: string[] = ["2 BHK", "3 BHK", "1 BHK", "3 BHK"];
  let fi = 0;
  buildings.forEach((b) => {
    [1, 2, 3, 4].forEach((floor) => {
      ["01", "02"].forEach((unit) => {
        const number = `${b}-${floor}0${unit.slice(-1)}`;
        flats.push({
          id: uid("flat"),
          number,
          building: `Tower ${b}`,
          floor,
          type: types[fi % 4]!,
          area: 780 + (fi % 5) * 210,
          status: "Vacant",
          createdAt: daysAgo(365),
        });
        fi++;
      });
    });
  });

  const flatByNumber = (n: string) => flats.find((f) => f.number === n);

  // Owners
  OWNER_NAMES.forEach(([name, flatNumber], i) => {
    const email = i === 0 ? "owner@anupamapartment.com" : `${name.split(" ")[0]!.toLowerCase()}.owner@mail.com`;
    const u = mkUser(name, email, "owner", 10 + i, flatNumber);
    const o: Owner = {
      id: uid("own"),
      userId: u.id,
      name,
      phone: u.phone,
      email,
      flatNumber,
      address: `${flatNumber}, Anupam Apartment, Jaipur, Rajasthan 302021`,
      aadhaar: aadhaarOf(i + 3),
      verification: i % 5 === 0 ? "Pending" : "Verified",
      status: "Active",
      createdAt: daysAgo(300 - i * 5),
    };
    owners.push(o);
    const f = flatByNumber(flatNumber);
    if (f) {
      f.ownerId = o.id;
      f.status = "Owner Occupied";
    }
    documents.push({
      id: uid("doc"),
      type: "Ownership Proof",
      ownerName: name,
      flatNumber,
      status: o.verification === "Verified" ? "Verified" : "Pending",
      uploadedAt: daysAgo(280 - i * 4),
      fileName: `ownership-${flatNumber.toLowerCase()}.pdf`,
    });
  });

  // Tenants
  TENANT_NAMES.forEach(([name, flatNumber], i) => {
    const email = i === 0 ? "tenant@anupamapartment.com" : `${name.split(" ")[0]!.toLowerCase()}.tenant@mail.com`;
    const u = mkUser(name, email, "tenant", 40 + i, flatNumber);
    const owner = owners.find((o) => o.flatNumber === flatNumber);
    const t: Tenant = {
      id: uid("ten"),
      userId: u.id,
      name,
      phone: u.phone,
      email,
      gender: i % 2 === 0 ? "Male" : "Female",
      currentAddress: `${flatNumber}, Anupam Apartment, Jaipur`,
      permanentAddress: "Village Road, Sikar, Rajasthan",
      flatNumber,
      building: `Tower ${flatNumber[0]!}`,
      floor: flatNumber[2]!,
      ownerId: owner?.id,
      ownerName: owner?.name,
      ownerPhone: owner?.phone,
      rentAmount: 14000 + i * 1500,
      deposit: (14000 + i * 1500) * 3,
      moveInDate: daysAgo(240 - i * 12).slice(0, 10),
      agreementNumber: `AGR-2025-${100 + i}`,
      agreementStart: daysAgo(240 - i * 12).slice(0, 10),
      agreementEnd: daysAgo(-120 + i * 6).slice(0, 10),
      aadhaar: aadhaarOf(i + 20),
      status: i === 9 ? "Left" : i === 8 ? "Notice Period" : "Active",
      registeredBy: "Nitin Bansal",
      createdAt: daysAgo(240 - i * 12),
    };
    if (t.status === "Left") {
      t.moveOutDate = daysAgo(20).slice(0, 10);
      t.moveOutReason = "Relocation";
      t.moveOutRemarks = "Dues cleared, keys handed over.";
    }
    tenants.push(t);
    const f = flatByNumber(flatNumber);
    if (f && t.status !== "Left") {
      f.tenantId = t.id;
      f.status = "Rented";
    }
    documents.push({
      id: uid("doc"),
      type: "Rent Agreement",
      ownerName: name,
      flatNumber,
      status: "Verified",
      uploadedAt: t.createdAt,
      fileName: `agreement-${t.agreementNumber}.pdf`,
    });
    documents.push({
      id: uid("doc"),
      type: "Aadhaar",
      ownerName: name,
      flatNumber,
      status: i % 4 === 0 ? "Pending" : "Verified",
      uploadedAt: t.createdAt,
      fileName: `aadhaar-${name.split(" ")[0]!.toLowerCase()}.jpg`,
    });
  });

  // Members
  const relationships = ["Spouse", "Son", "Daughter", "Father", "Mother"];
  const memberNames = [
    "Anita", "Aarav", "Ishita", "Ramlal", "Savitri", "Kunal", "Tara", "Devendra",
    "Nisha", "Aditya", "Riya", "Mohan", "Lata", "Yash", "Sneha", "Gopal",
    "Kiran", "Vivek", "Aisha", "Naveen", "Payal", "Harsh",
  ];
  let mi = 0;
  [...owners.slice(0, 6), ...tenants.slice(0, 6)].forEach((p) => {
    const isOwner = "verification" in p;
    const count = 2;
    for (let k = 0; k < count; k++) {
      const surname = p.name.split(" ")[1] ?? "Sharma";
      members.push({
        id: uid("mem"),
        name: `${memberNames[mi % memberNames.length]!} ${surname}`,
        relationship: relationships[(mi + k) % relationships.length]!,
        phone: phone(70 + mi),
        aadhaar: aadhaarOf(mi + 40),
        flatNumber: p.flatNumber,
        residentType: isOwner ? "Owner" : "Tenant",
        parentId: p.id,
        status: "Active",
        createdAt: daysAgo(150 - mi),
      });
      mi++;
    }
  });

  // Vehicles
  const vTypes: Vehicle["type"][] = ["Car", "Bike", "Scooter", "Car", "Bike"];
  const brands: [string, string, string][] = [
    ["Maruti", "Swift", "White"],
    ["Honda", "Activa", "Grey"],
    ["Hyundai", "Creta", "Black"],
    ["Royal Enfield", "Classic 350", "Green"],
    ["Tata", "Nexon", "Blue"],
  ];
  [...owners, ...tenants.slice(0, 8)].forEach((p, i) => {
    const isOwner = "verification" in p;
    const [brand, model, color] = brands[i % 5]!;
    vehicles.push({
      id: uid("veh"),
      number: `RJ14${String.fromCharCode(65 + (i % 26))}${String.fromCharCode(66 + (i % 20))}${1000 + i * 137}`,
      type: vTypes[i % 5]!,
      brand,
      model,
      color,
      flatNumber: p.flatNumber,
      ownerName: p.name,
      parentId: p.id,
      residentType: isOwner ? "Owner" : "Tenant",
      status: (p as Tenant).status === "Left" ? "Inactive" : "Active",
      createdAt: daysAgo(200 - i * 3),
    });
  });
  vehicles.push({
    id: uid("veh"),
    number: "RJ14AB1234",
    type: "Car",
    brand: "Honda",
    model: "City",
    color: "Silver",
    flatNumber: "A-204",
    ownerName: "Rahul Sharma",
    parentId: tenants[0]!.id,
    residentType: "Tenant",
    status: "Active",
    createdAt: daysAgo(60),
  });

  // Staff
  const guardNames = ["Shyam Singh", "Bhanu Pratap", "Om Prakash", "Devi Lal", "Jagdish Meena"];
  guardNames.forEach((name, i) => {
    const u = i === 0 ? guardUser : mkUser(name, `${name.split(" ")[0]!.toLowerCase()}.guard@anupamapartment.com`, "guard", 80 + i);
    staff.push({
      id: uid("stf"),
      userId: u.id,
      name,
      phone: u.phone,
      email: u.email,
      role: "guard",
      shift: (["Morning 6AM–2PM", "Evening 2PM–10PM", "Night 10PM–6AM"] as string[])[i % 3]!,
      location: (["Main Gate", "Tower A Lobby", "Basement Parking", "Back Gate", "Clubhouse"] as string[])[i]!,
      status: (["On Duty", "Active", "Off Duty", "On Duty", "Inactive"] as GuardStatus[])[i]!,
      lastActive: daysAgo(i * 0.1),
      createdAt: daysAgo(300),
    });
  });
  ["Ramesh Yadav", "Sanjay Tiwari"].forEach((name, i) => {
    const u = i === 0 ? supUser : mkUser(name, "sanjay.supervisor@anupamapartment.com", "supervisor", 90 + i);
    staff.push({
      id: uid("stf"),
      userId: u.id,
      name,
      phone: u.phone,
      email: u.email,
      role: "supervisor",
      shift: "General 9AM–6PM",
      location: "Society Office",
      status: "Active",
      lastActive: daysAgo(0.05),
      createdAt: daysAgo(320),
    });
  });
  ["Nitin Bansal", "Farhan Ali", "Preeti Saxena"].forEach((name, i) => {
    const u = i === 0 ? brokerUser : mkUser(name, `${name.split(" ")[0]!.toLowerCase()}.broker@anupamapartment.com`, "broker", 95 + i);
    staff.push({
      id: uid("stf"),
      userId: u.id,
      name,
      phone: u.phone,
      email: u.email,
      role: "broker",
      location: "Estate Desk",
      status: i === 2 ? "Inactive" : "Active",
      lastActive: daysAgo(i),
      createdAt: daysAgo(310),
    });
  });

  // Tickets
  const ticketSeed: Array<[string, string, string, TicketPriority, TicketStatus, string, string]> = [
    ["Lift not working in Tower A", "The lift stops between 2nd and 3rd floor intermittently.", "Maintenance", "High", "In Progress", "A-204", "Rahul Sharma"],
    ["Water leakage in bathroom", "Continuous seepage from ceiling near the shower area.", "Plumbing", "Urgent", "Open", "B-205", "Priya Menon"],
    ["Corridor light fused", "Third floor corridor lights are out since two days.", "Electrical", "Medium", "Open", "C-203", "Amit Patel"],
    ["Unauthorised parking", "A visitor car is parked in my allotted slot P-14.", "Parking", "Medium", "Waiting for Resident", "D-105", "Neha Singh"],
    ["Garbage not collected", "Wet waste not picked up for two consecutive days.", "Cleaning", "Low", "Resolved", "A-302", "Karan Bhatia"],
    ["Gate intercom faulty", "Guard cannot reach my flat over intercom.", "Security", "High", "In Progress", "B-304", "Shweta Rao"],
    ["Low water pressure", "Very low pressure on the top floor in mornings.", "Water", "Medium", "Open", "C-401", "Imran Khan"],
    ["Society park bench broken", "Bench near the play area needs repair.", "Maintenance", "Low", "Closed", "A-101", "Divya Iyer"],
    ["CCTV blind spot", "No camera coverage near the back gate ramp.", "Security", "High", "Open", "B-101", "Rohit Kulkarni"],
    ["Pest control request", "Requesting scheduled pest control for the flat.", "Other", "Low", "Resolved", "C-102", "Ananya Das"],
  ];
  const tickets: Ticket[] = ticketSeed.map(([title, description, category, priority, status, flatNumber, createdByName], i) => ({
    id: uid("tkt"),
    code: `TKT-${101 + i}`,
    title,
    description,
    category,
    priority,
    status,
    flatNumber,
    createdBy: tenants.find((t) => t.name === createdByName)?.userId ?? "",
    createdByName,
    assignedTo: i % 3 === 0 ? "Ramesh Yadav" : undefined,
    createdAt: daysAgo(20 - i),
    updatedAt: daysAgo(10 - i * 0.5),
  }));

  const comments: TicketComment[] = tickets.slice(0, 5).flatMap((t, i) => [
    {
      id: uid("cmt"),
      ticketId: t.id,
      author: "Ramesh Yadav",
      authorRole: "supervisor" as Role,
      text: "Noted. Our technician will inspect this today.",
      createdAt: daysAgo(9 - i * 0.4),
    },
    {
      id: uid("cmt"),
      ticketId: t.id,
      author: t.createdByName,
      authorRole: "tenant" as Role,
      text: "Thank you, please share the visit time in advance.",
      createdAt: daysAgo(8 - i * 0.4),
    },
  ]);

  // Chats
  const chats: ChatRoom[] = [
    { id: "room_owners", name: "Owner Community", description: "All flat owners", roles: ["owner", "admin"] },
    { id: "room_tenants", name: "Tenant Community", description: "All rent members", roles: ["tenant", "admin"] },
    { id: "room_admin", name: "Administrative Desk", description: "Admin, supervisors, guards & brokers", roles: ["admin", "supervisor", "guard", "broker"] },
    { id: "room_society", name: "Society Announcements", description: "Everyone in Anupam Apartment", roles: ["admin", "supervisor", "guard", "broker", "owner", "tenant"] },
  ];

  const messageSeed: [string, string, Role, string][] = [
    ["room_society", "Anupam Admin", "admin", "Water tanker cleaning is scheduled for Sunday 9 AM. Please store water."],
    ["room_society", "Rajesh Sharma", "owner", "Noted, thanks for the early heads-up."],
    ["room_society", "Ramesh Yadav", "supervisor", "Tower B lift AMC visit tomorrow between 11 AM and 1 PM."],
    ["room_owners", "Meena Agarwal", "owner", "Can we discuss the maintenance revision in this month's meeting?"],
    ["room_owners", "Vikram Choudhary", "owner", "Agreed, let's add it to the agenda."],
    ["room_owners", "Rajesh Sharma", "owner", "I'll circulate the draft agenda by Friday."],
    ["room_tenants", "Rahul Sharma", "tenant", "Is anyone else facing low water pressure in Tower A?"],
    ["room_tenants", "Priya Menon", "tenant", "Yes, mostly in the mornings."],
    ["room_tenants", "Amit Patel", "tenant", "I raised a ticket for this yesterday."],
    ["room_admin", "Shyam Singh", "guard", "Visitor rush at main gate during evening hours."],
    ["room_admin", "Ramesh Yadav", "supervisor", "Deploying one more guard between 6 and 9 PM."],
    ["room_admin", "Nitin Bansal", "broker", "New tenant onboarding for C-401 completed."],
    ["room_admin", "Anupam Admin", "admin", "Great, please ensure agreement copies are uploaded."],
    ["room_society", "Deepa Nair", "owner", "Diwali decoration committee volunteers needed."],
    ["room_society", "Sunita Verma", "owner", "Count me in."],
    ["room_tenants", "Neha Singh", "tenant", "Parking slot markings are faded in the basement."],
    ["room_owners", "Anil Kapoor", "owner", "Requesting a security audit of the back gate."],
    ["room_admin", "Bhanu Pratap", "guard", "Back gate ramp camera still pending installation."],
    ["room_society", "Anupam Admin", "admin", "Monthly general body meeting: Saturday, 6 PM, Clubhouse."],
    ["room_tenants", "Shweta Rao", "tenant", "Will the meeting minutes be shared here?"],
  ];
  const messages: Message[] = messageSeed.map(([roomId, authorName, authorRole, text], i) => ({
    id: uid("msg"),
    roomId,
    authorId: users.find((u) => u.name === authorName)?.id ?? "",
    authorName,
    authorRole,
    text,
    createdAt: daysAgo(6 - i * 0.25),
  }));

  const notifications: AppNotification[] = [
    { title: "New ticket raised", body: "TKT-102 — Water leakage in bathroom (B-205)", category: "Ticket", forRoles: ["admin", "supervisor"] },
    { title: "Ticket resolved", body: "TKT-105 — Garbage not collected has been resolved.", category: "Ticket", forRoles: ["admin", "supervisor", "tenant"] },
    { title: "New tenant registered", body: "Imran Khan registered for flat C-401 by Nitin Bansal.", category: "Registration", forRoles: ["admin", "supervisor", "broker"] },
    { title: "Vehicle updated", body: "RJ14AB1234 details were updated by the resident.", category: "Vehicle", forRoles: ["admin", "guard", "supervisor"] },
    { title: "Document uploaded", body: "Rent agreement uploaded for flat D-105.", category: "Document", forRoles: ["admin", "broker"] },
    { title: "Resident moved out", body: "Ananya Das (C-102) marked as LEFT.", category: "Move-out", forRoles: ["admin", "supervisor", "guard", "broker"] },
    { title: "New announcement", body: "General body meeting on Saturday at 6 PM.", category: "Announcement", forRoles: ["admin", "supervisor", "guard", "broker", "owner", "tenant"] },
    { title: "New chat message", body: "Administrative Desk has 3 unread messages.", category: "Chat", forRoles: ["admin", "supervisor", "guard", "broker"] },
  ].map((n, i) => ({ ...n, id: uid("ntf"), read: i > 4, createdAt: daysAgo(i * 0.4) })) as AppNotification[];

  const logSeed: [string, Role, string, string, string][] = [
    ["Nitin Bansal", "broker", "Registered tenant", "Tenant", "Broker registered Imran Khan for flat C-401."],
    ["Rajesh Sharma", "owner", "Updated vehicle", "Vehicle", "Owner updated vehicle RJ14AB1234 details."],
    ["Shyam Singh", "guard", "Searched vehicle", "Vehicle", "Guard searched vehicle RJ14AB1234 at main gate."],
    ["Ramesh Yadav", "supervisor", "Changed ticket status", "Ticket", "Supervisor moved TKT-104 to Waiting for Resident."],
    ["Rahul Sharma", "tenant", "Added family member", "Member", "Tenant added Anita Sharma as Spouse."],
    ["Anupam Admin", "admin", "Marked tenant LEFT", "Tenant", "Admin marked Ananya Das (C-102) as LEFT."],
    ["Anupam Admin", "admin", "Added guard", "Staff", "Admin added guard Jagdish Meena to the night shift."],
    ["Preeti Saxena", "broker", "Owner verification", "Owner", "Broker submitted ownership proof for flat B-304."],
  ];
  const logs: ActivityLog[] = logSeed.map(([user, role, action, entity, description], i) => ({
    id: uid("log"),
    user,
    role,
    action,
    entity,
    description,
    createdAt: daysAgo(i * 0.3),
  }));

  setData(KEYS.users, users);
  setData(KEYS.flats, flats);
  setData(KEYS.owners, owners);
  setData(KEYS.tenants, tenants);
  setData(KEYS.members, members);
  setData(KEYS.vehicles, vehicles);
  setData(KEYS.staff, staff);
  setData(KEYS.documents, documents);
  setData(KEYS.tickets, tickets);
  setData(KEYS.comments, comments);
  setData(KEYS.chats, chats);
  setData(KEYS.messages, messages);
  setData(KEYS.notifications, notifications);
  setData(KEYS.logs, logs);
  
  // New Super Admin keys initialization
  setData(KEYS.superAdmins, [users[0]]);
  setData(KEYS.roles, []);
  setData(KEYS.permissions, []);
  setData(KEYS.systemSettings, {
    societyName: "Anupam Apartment",
    address: "Jaipur, Rajasthan",
    contactEmail: "anupamapartmentofficial@gmail.com",
    contactPhone: "+91 9876543210",
  });
  setData(KEYS.auditLogs, logs);

  window.localStorage.setItem(KEYS.seeded, "v2");
}

export function resetDemoData() {
  if (!isBrowser()) return;
  Object.values(KEYS).forEach((k) => window.localStorage.removeItem(k));
  seedIfNeeded(true);
}
