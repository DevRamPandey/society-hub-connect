import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard, Search, Ticket, MessagesSquare, User, Users, Building2, Car,
  ShieldCheck, FileText, Bell, Activity, UserPlus, MoreHorizontal, LogOut, Database, Home, Settings, Shield, List,
} from "lucide-react";
import { useAuth, ROLE_LABEL, useCollection } from "@/lib/store";
import { KEYS, type AppNotification, type Role } from "@/lib/db";
import { Initials } from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";

export interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
}

const ICONS = {
  dashboard: <LayoutDashboard className="size-5" />,
  search: <Search className="size-5" />,
  ticket: <Ticket className="size-5" />,
  chat: <MessagesSquare className="size-5" />,
  profile: <User className="size-5" />,
  residents: <Users className="size-5" />,
  flats: <Building2 className="size-5" />,
  vehicles: <Car className="size-5" />,
  staff: <ShieldCheck className="size-5" />,
  docs: <FileText className="size-5" />,
  bell: <Bell className="size-5" />,
  activity: <Activity className="size-5" />,
  register: <UserPlus className="size-5" />,
  home: <Home className="size-5" />,
  settings: <Settings className="size-5" />,
  shield: <Shield className="size-5" />,
  list: <List className="size-5" />,
};

export function sidebarNav(role: Role): NavItem[] {
  const base: NavItem[] = [{ to: "/app", label: "Dashboard", icon: ICONS.dashboard }];
  const common: NavItem[] = [
    { to: "/app/chat", label: "Chat", icon: ICONS.chat },
    { to: "/app/notifications", label: "Notifications", icon: ICONS.bell },
    { to: "/app/profile", label: "Profile & Settings", icon: ICONS.profile },
  ];
  switch (role) {
    case "super_admin":
      return [
        ...base,
        { to: "/app/users", label: "User Management", icon: <Users className="size-5" /> },
        { to: "/app/flats", label: "Flats", icon: ICONS.flats },
        { to: "/app/residents", label: "Residents", icon: ICONS.residents },
        { to: "/app/members", label: "Family Members", icon: ICONS.residents },
        { to: "/app/vehicles", label: "Vehicles", icon: ICONS.vehicles },
        { to: "/app/tickets", label: "Tickets", icon: ICONS.ticket },
        { to: "/app/chat", label: "Chat", icon: ICONS.chat },
        { to: "/app/notifications", label: "Notifications", icon: ICONS.bell },
        { to: "/app/documents", label: "Documents", icon: ICONS.docs },
        { to: "/app/permissions", label: "Roles & Permissions", icon: ICONS.shield },
        { to: "/app/audit-logs", label: "Audit Logs", icon: ICONS.list },
        { to: "/app/settings", label: "System Settings", icon: ICONS.settings },
        { to: "/app/profile", label: "Profile", icon: ICONS.profile },
      ];
    case "admin":
      return [
        ...base,
        { to: "/app/search", label: "Global Search", icon: ICONS.search },
        { to: "/app/residents", label: "Residents", icon: ICONS.residents },
        { to: "/app/flats", label: "Flats", icon: ICONS.flats },
        { to: "/app/vehicles", label: "Vehicles", icon: ICONS.vehicles },
        { to: "/app/members", label: "Members", icon: ICONS.residents },
        { to: "/app/staff", label: "Staff & Users", icon: ICONS.staff },
        { to: "/app/documents", label: "Documents", icon: ICONS.docs },
        { to: "/app/tickets", label: "Tickets", icon: ICONS.ticket },
        { to: "/app/activity", label: "Activity Log", icon: ICONS.activity },
        ...common,
      ];
    case "supervisor":
      return [
        ...base,
        { to: "/app/search", label: "Global Search", icon: ICONS.search },
        { to: "/app/residents", label: "Residents", icon: ICONS.residents },
        { to: "/app/flats", label: "Flats", icon: ICONS.flats },
        { to: "/app/vehicles", label: "Vehicles", icon: ICONS.vehicles },
        { to: "/app/staff", label: "Guards & Staff", icon: ICONS.staff },
        { to: "/app/documents", label: "Documents", icon: ICONS.docs },
        { to: "/app/tickets", label: "Tickets", icon: ICONS.ticket },
        { to: "/app/activity", label: "Activity Log", icon: ICONS.activity },
        ...common,
      ];
    case "guard":
      return [
        { to: "/app", label: "Search Desk", icon: ICONS.search },
        { to: "/app/residents", label: "Residents", icon: ICONS.residents },
        { to: "/app/vehicles", label: "Vehicles", icon: ICONS.vehicles },
        { to: "/app/chat", label: "Chat", icon: ICONS.chat },
        { to: "/app/notifications", label: "Notifications", icon: ICONS.bell },
        { to: "/app/profile", label: "Profile", icon: ICONS.profile },
      ];
    case "broker":
      return [
        ...base,
        { to: "/app/register-tenant", label: "Register Tenant", icon: ICONS.register },
        { to: "/app/residents", label: "Residents", icon: ICONS.residents },
        { to: "/app/flats", label: "Flats", icon: ICONS.flats },
        { to: "/app/search", label: "Search", icon: ICONS.search },
        { to: "/app/documents", label: "Documents", icon: ICONS.docs },
        ...common,
      ];
    case "owner":
      return [
        ...base,
        { to: "/app/flats", label: "My Flats", icon: ICONS.flats },
        { to: "/app/tickets", label: "My Tickets", icon: ICONS.ticket },
        { to: "/app/vehicles", label: "My Vehicles", icon: ICONS.vehicles },
        { to: "/app/members", label: "Family Members", icon: ICONS.residents },
        { to: "/app/documents", label: "Documents", icon: ICONS.docs },
        ...common,
      ];
    default:
      return [
        ...base,
        { to: "/app/tickets", label: "My Tickets", icon: ICONS.ticket },
        { to: "/app/vehicles", label: "My Vehicles", icon: ICONS.vehicles },
        { to: "/app/members", label: "Family Members", icon: ICONS.residents },
        { to: "/app/documents", label: "Documents", icon: ICONS.docs },
        ...common,
      ];
  }
}

export function bottomNav(role: Role): NavItem[] {
  switch (role) {
    case "guard":
      return [
        { to: "/app", label: "Search", icon: ICONS.search },
        { to: "/app/residents", label: "Residents", icon: ICONS.residents },
        { to: "/app/vehicles", label: "Vehicles", icon: ICONS.vehicles },
        { to: "/app/profile", label: "Profile", icon: ICONS.profile },
      ];
    case "super_admin":
      return [
        { to: "/app", label: "Home", icon: ICONS.dashboard },
        { to: "/app/search", label: "Search", icon: ICONS.search },
        { to: "/app/users", label: "Users", icon: <Users className="size-5" /> },
        { to: "/app/tickets", label: "Tickets", icon: ICONS.ticket },
        { to: "/app/more", label: "More", icon: <MoreHorizontal className="size-5" /> },
      ];
    case "admin":
    case "supervisor":
      return [
        { to: "/app", label: "Home", icon: ICONS.dashboard },
        { to: "/app/search", label: "Search", icon: ICONS.search },
        { to: "/app/tickets", label: "Tickets", icon: ICONS.ticket },
        { to: "/app/chat", label: "Chat", icon: ICONS.chat },
        { to: "/app/more", label: "More", icon: <MoreHorizontal className="size-5" /> },
      ];
    case "broker":
      return [
        { to: "/app", label: "Home", icon: ICONS.dashboard },
        { to: "/app/register-tenant", label: "Register", icon: ICONS.register },
        { to: "/app/residents", label: "Residents", icon: ICONS.residents },
        { to: "/app/chat", label: "Chat", icon: ICONS.chat },
        { to: "/app/more", label: "More", icon: <MoreHorizontal className="size-5" /> },
      ];
    default:
      return [
        { to: "/app", label: "Home", icon: ICONS.home },
        { to: "/app/tickets", label: "Tickets", icon: ICONS.ticket },
        { to: "/app/chat", label: "Chat", icon: ICONS.chat },
        { to: "/app/vehicles", label: "Vehicles", icon: ICONS.vehicles },
        { to: "/app/profile", label: "Profile", icon: ICONS.profile },
      ];
  }
}

function useUnreadCount() {
  const { user } = useAuth();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!user) return;
    api.get("/notifications")
      .then(res => {
        const mine = res.data?.data || [];
        setUnread(mine.filter((n: any) => !n.read).length);
      })
      .catch(() => {});
  }, [user]);

  return unread;
}

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const unread = useUnreadCount();
  const { t, i18n } = useTranslation();

  if (!user) return null;

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === "hi" ? "en" : "hi");
  };

  const side = sidebarNav(user.role);
  const bottom = bottomNav(user.role);
  const isActive = (to: string) => (to === "/app" ? pathname === "/app" : pathname.startsWith(to));

  const handleLogout = () => {
    logout();
    navigate({ to: "/", replace: true });
  };

  return (
    <div className="min-h-screen bg-background md:flex">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground md:flex">
        <div className="flex items-center gap-2.5 px-5 py-5">
          <span className="grid size-9 place-items-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground">
            <Building2 className="size-5" />
          </span>
          <div>
            <p className="font-display text-sm leading-tight font-semibold">Anupam Apartment</p>
            <p className="text-[11px] text-sidebar-foreground/60">Society Management</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {side.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                isActive(item.to)
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
              )}
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
              {item.label === "Notifications" && unread > 0 ? (
                <Badge className="ml-auto h-5 rounded-full bg-sidebar-primary px-1.5 text-[10px] text-sidebar-primary-foreground">
                  {unread}
                </Badge>
              ) : null}
            </Link>
          ))}
        </nav>
        <div className="border-t border-sidebar-border p-3">
          <button
            onClick={toggleLanguage}
            className="mb-2 w-full rounded-xl border border-border bg-sidebar-accent/50 px-3 py-1.5 text-xs font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent"
          >
            {t("common.toggleLanguage")}
          </button>
          <div className="flex items-center gap-3 rounded-xl px-2 py-2">
            <Initials name={user.name} className="size-9 bg-sidebar-accent text-sidebar-accent-foreground" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-[11px] text-sidebar-foreground/60">{ROLE_LABEL[user.role]}</p>
            </div>
            <button onClick={handleLogout} aria-label="Log out" className="text-sidebar-foreground/70 hover:text-sidebar-primary">
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-background/85 px-4 py-3 backdrop-blur-md md:px-8">
          <span className="grid size-9 place-items-center rounded-xl gradient-brand text-primary-foreground md:hidden">
            <Building2 className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-sm font-semibold">Anupam Apartment</p>
            <p className="truncate text-[11px] text-muted-foreground">{ROLE_LABEL[user.role]} · {user.name}</p>
          </div>
          <button
            onClick={toggleLanguage}
            className="rounded-full border border-border bg-card px-2.5 py-1 text-[10px] font-medium transition-colors md:hidden"
          >
            {i18n.language === "hi" ? "EN" : "HI"}
          </button>

          <Link to="/app/notifications" className="relative grid size-9 place-items-center rounded-xl border border-border bg-card">
            <Bell className="size-4" />
            {unread > 0 ? (
              <span className="absolute -top-1 -right-1 grid min-w-4.5 place-items-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground">
                {unread}
              </span>
            ) : null}
          </Link>
        </header>

        <main className="min-h-0 flex-1 px-4 pt-4 pb-28 md:px-8 md:pb-10">{children}</main>

        {/* Mobile bottom navigation */}
        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur-md safe-bottom md:hidden">
          <div className="mx-auto flex max-w-md items-stretch justify-between px-2 pt-1.5">
            {bottom.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex flex-1 flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-[10px] font-medium transition-colors",
                  isActive(item.to) ? "text-primary" : "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "grid size-8 place-items-center rounded-lg transition-colors",
                    isActive(item.to) ? "bg-primary/10" : "",
                  )}
                >
                  {item.icon}
                </span>
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}
