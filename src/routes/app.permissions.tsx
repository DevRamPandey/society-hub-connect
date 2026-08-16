import React from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, X, ShieldAlert } from "lucide-react";
import { Card } from "@/components/ui/card";
import { PageHeader, AccessDenied } from "@/components/common";
import { useAuth, can, ROLE_LABEL, type Permission } from "@/lib/store";
import { type Role } from "@/lib/db";

export const Route = createFileRoute("/app/permissions")({ component: PermissionsPage });

const ALL_ROLES: Role[] = ["super_admin", "admin", "supervisor", "guard", "broker", "owner", "tenant"];

const PERMISSION_GROUPS: { label: string; permissions: { id: Permission; label: string }[] }[] = [
  {
    label: "Super Admin Exclusives",
    permissions: [
      { id: "superAdminControl", label: "Master System Control" },
      { id: "systemSettings", label: "Manage System Settings" },
      { id: "manageAdmins", label: "Manage Admins" },
      { id: "viewAuditLogs", label: "View Audit Logs" },
    ],
  },
  {
    label: "Resident Management",
    permissions: [
      { id: "viewAllResidents", label: "View All Residents" },
      { id: "registerTenant", label: "Register Tenants" },
      { id: "manageOwners", label: "Manage Owners" },
      { id: "markLeft", label: "Mark Resident Left" },
    ],
  },
  {
    label: "Operations & Security",
    permissions: [
      { id: "searchVehicle", label: "Search Vehicles (Gate)" },
      { id: "manageVehicles", label: "Manage Vehicles" },
      { id: "viewGuards", label: "View Guards & Staff" },
      { id: "manageTickets", label: "Manage Helpdesk Tickets" },
    ],
  },
  {
    label: "General Administration",
    permissions: [
      { id: "userManagement", label: "Basic User Management" },
      { id: "analytics", label: "View Analytics & Dashboard" },
      { id: "flats", label: "View Flats Data" },
      { id: "activity", label: "View Recent Activity" },
      { id: "documents", label: "Manage Documents" },
    ],
  },
];

function PermissionsPage() {
  const { user } = useAuth();

  if (!can(user?.role, "superAdminControl") && user?.role !== "super_admin") {
    return <AccessDenied />;
  }

  return (
    <div className="space-y-6 pb-20 max-w-6xl mx-auto">
      <PageHeader 
        title="Roles & Permissions" 
        subtitle="Access control matrix across the Anupam Apartment system" 
      />

      <div className="flex items-center gap-3 p-4 border border-primary/20 bg-primary/5 rounded-xl text-sm text-primary/90 font-medium">
        <ShieldAlert className="size-5 shrink-0" />
        <p>Permissions are hard-coded in the system matrix. This table provides a read-only overview of exactly what each role is authorized to perform.</p>
      </div>

      <Card className="overflow-x-auto border-2">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-muted/50 border-b">
            <tr>
              <th className="px-4 py-3 font-semibold text-muted-foreground w-64 sticky left-0 bg-muted/90 backdrop-blur z-10 shadow-[1px_0_0_var(--border)]">
                Permission Level
              </th>
              {ALL_ROLES.map((r) => (
                <th key={r} className="px-4 py-3 font-semibold text-center min-w-28">
                  {ROLE_LABEL[r]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {PERMISSION_GROUPS.map((group, gIdx) => (
              <React.Fragment key={gIdx}>
                <tr className="bg-muted/20">
                  <td colSpan={ALL_ROLES.length + 1} className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-muted-foreground sticky left-0">
                    {group.label}
                  </td>
                </tr>
                {group.permissions.map((perm) => (
                  <tr key={perm.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground sticky left-0 bg-background md:bg-transparent z-10 shadow-[1px_0_0_var(--border)] md:shadow-none">
                      {perm.label}
                    </td>
                    {ALL_ROLES.map((role) => {
                      const hasAccess = can(role, perm.id);
                      return (
                        <td key={`${role}-${perm.id}`} className="px-4 py-3 text-center">
                          {hasAccess ? (
                            <Check className="size-4 mx-auto text-green-500" />
                          ) : (
                            <X className="size-4 mx-auto text-muted-foreground/30" />
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
