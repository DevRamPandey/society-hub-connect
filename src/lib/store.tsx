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
import { api } from "./api";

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
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (patch: Partial<User>) => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    seedIfNeeded(); // keep for other local collections temporarily
    const initAuth = async () => {
      try {
        const res = await api.get("/auth/me");
        if (res.data.success) {
          setUser(res.data.data);
        }
      } catch (error) {
        setUser(null);
      } finally {
        setReady(true);
      }
    };
    initAuth();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await api.post("/auth/login", { email, password });
      if (res.data.success) {
        setUser(res.data.data.user);
        return { ok: true };
      }
      return { ok: false, error: res.data.message || "Failed to login" };
    } catch (error: any) {
      return { ok: false, error: error.response?.data?.message || "Failed to login" };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch (e) {
      console.error("Logout error", e);
    } finally {
      setUser(null);
    }
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<User>) => {
      if (!user) return;
      // In phase 1, we just update local state until we have an update profile API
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
  | "documents"
  | "superAdminControl"
  | "systemSettings"
  | "manageAdmins"
  | "viewAuditLogs";

const MATRIX: Record<Role, Permission[]> = {
  super_admin: [
    "viewAllResidents", "registerTenant", "markLeft", "manageOwners", "searchVehicle",
    "manageVehicles", "viewGuards", "manageTickets", "userManagement", "analytics",
    "flats", "activity", "documents", "superAdminControl", "systemSettings",
    "manageAdmins", "viewAuditLogs"
  ],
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
  broker: ["viewAllResidents", "registerTenant", "markLeft", "manageOwners", "searchVehicle", "documents", "flats"],
  owner: ["manageVehicles", "manageTickets", "documents", "flats"],
  tenant: ["manageVehicles", "manageTickets", "documents"],
};

export function can(role: Role | undefined, permission: Permission) {
  if (!role) return false;
  return MATRIX[role].includes(permission);
}

export const ROLE_LABEL: Record<Role, string> = {
  super_admin: "Super Admin",
  admin: "Administrator",
  supervisor: "Supervisor",
  guard: "Security Guard",
  broker: "Broker",
  owner: "Flat Owner",
  tenant: "Tenant",
};

export { DEMO_PASSWORD };
