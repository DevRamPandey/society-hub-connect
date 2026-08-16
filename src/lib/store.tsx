import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  KEYS,
  DEMO_PASSWORD,
  getData,
  list,
  seedIfNeeded,
  setData,
  logActivity,
  type Role,
  type Session,
  type User,
} from "./db";

/** Re-render a component whenever any collection changes. */
export function useDataVersion() {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const bump = () => setVersion((v) => v + 1);
    window.addEventListener("anupam:data", bump);
    window.addEventListener("storage", bump);
    return () => {
      window.removeEventListener("anupam:data", bump);
      window.removeEventListener("storage", bump);
    };
  }, []);
  return version;
}

/** Reactive read of a localStorage collection. */
export function useCollection<T>(key: string): T[] {
  const version = useDataVersion();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return useMemo(() => (ready ? list<T>(key) : []), [key, version, ready]);
}

export function useHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  return hydrated;
}

interface AuthValue {
  user: User | null;
  ready: boolean;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  updateProfile: (patch: Partial<User>) => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    seedIfNeeded();
    const session = getData<Session | null>(KEYS.session, null);
    if (session) {
      const found = list<User>(KEYS.users).find((u) => u.id === session.userId) ?? null;
      setUser(found && found.active ? found : null);
    }
    setReady(true);
  }, []);

  const login = useCallback((email: string, password: string) => {
    seedIfNeeded();
    const found = list<User>(KEYS.users).find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
    );
    if (!found) return { ok: false, error: "No account found with this email." };
    if (found.password !== password) return { ok: false, error: "Incorrect password. Try again." };
    if (!found.active) return { ok: false, error: "This account is deactivated. Contact the admin." };
    setData<Session>(KEYS.session, { userId: found.id, loggedInAt: new Date().toISOString() });
    setUser(found);
    logActivity({
      user: found.name,
      role: found.role,
      action: "Logged in",
      entity: "Session",
      description: `${found.name} signed in as ${found.role}.`,
    });
    return { ok: true };
  }, []);

  const logout = useCallback(() => {
    if (typeof window !== "undefined") window.localStorage.removeItem(KEYS.session);
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<User>) => {
      if (!user) return;
      const next = list<User>(KEYS.users).map((u) => (u.id === user.id ? { ...u, ...patch } : u));
      setData(KEYS.users, next);
      setUser({ ...user, ...patch });
    },
    [user],
  );

  const value = useMemo(
    () => ({ user, ready, login, logout, updateProfile }),
    [user, ready, login, logout, updateProfile],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

/* -------------------------------------------------------- permissions */

export type Permission =
  | "viewAllResidents"
  | "registerTenant"
  | "markLeft"
  | "manageOwners"
  | "searchVehicle"
  | "manageVehicles"
  | "viewGuards"
  | "manageTickets"
  | "userManagement"
  | "analytics"
  | "flats"
  | "activity"
  | "documents";

const MATRIX: Record<Role, Permission[]> = {
  admin: [
    "viewAllResidents", "registerTenant", "markLeft", "manageOwners", "searchVehicle",
    "manageVehicles", "viewGuards", "manageTickets", "userManagement", "analytics",
    "flats", "activity", "documents",
  ],
  supervisor: [
    "viewAllResidents", "markLeft", "searchVehicle", "manageVehicles", "viewGuards",
    "manageTickets", "analytics", "flats", "activity", "documents",
  ],
  guard: ["searchVehicle"],
  broker: ["viewAllResidents", "registerTenant", "markLeft", "manageOwners", "searchVehicle", "documents"],
  owner: ["manageVehicles", "manageTickets", "documents"],
  tenant: ["manageVehicles", "manageTickets", "documents"],
};

export function can(role: Role | undefined, permission: Permission) {
  if (!role) return false;
  return MATRIX[role].includes(permission);
}

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Administrator",
  supervisor: "Supervisor",
  guard: "Security Guard",
  broker: "Broker",
  owner: "Flat Owner",
  tenant: "Tenant",
};

export { DEMO_PASSWORD };
