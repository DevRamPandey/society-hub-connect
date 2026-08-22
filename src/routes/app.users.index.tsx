import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, UserPlus, ShieldCheck, MoreVertical, Edit2, Lock, Ban, Activity } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { PageHeader, FilterChips, Initials, EmptyState, AccessDenied } from "@/components/common";
import { useAuth, can, useCollection, ROLE_LABEL } from "@/lib/store";
import { KEYS, type User, type Role, updateItem } from "@/lib/db";
import { toast } from "sonner";

export const Route = createFileRoute("/app/users/")({ component: UsersPage });

const TABS = ["All", "Pending", "admin", "supervisor", "guard", "broker", "owner", "tenant"] as const;

function UsersPage() {
  const { user: currentUser } = useAuth();
  const users = useCollection<User>(KEYS.users);
  const [term, setTerm] = useState("");
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");

  if (!can(currentUser?.role, "userManagement") && currentUser?.role !== "super_admin") return <AccessDenied />;

  const filtered = users
    .filter((u) => {
      if (tab === "All") return true;
      if (tab === "Pending") return !u.active;
      return u.role === tab;
    })
    .filter((u) => {
      const q = term.toLowerCase();
      return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.phone.includes(q);
    });

  const handleToggleStatus = (target: User) => {
    if (target.id === currentUser?.id) {
      return toast.error("You cannot deactivate your own account.");
    }
    if (target.role === "super_admin" && currentUser?.role !== "super_admin") {
      return toast.error("You cannot modify a Super Admin.");
    }
    updateItem(KEYS.users, target.id, { active: !target.active });
    toast.success(`User ${target.name} ${!target.active ? "activated" : "deactivated"}.`);
  };

  return (
    <div className="space-y-4 pb-20">
      <PageHeader 
        title="User Management" 
        subtitle={`Managing ${users.length} total users`}
        action={
          <Button asChild size="sm">
            <Link to="/app/users/create"><UserPlus className="size-4 mr-2" /> Add User</Link>
          </Button>
        }
      />
      
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
        <Input 
          placeholder="Search by name, email or phone..." 
          className="pl-9 bg-card border-none"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
        />
      </div>

      <FilterChips 
        options={TABS} 
        value={tab} 
        onChange={setTab} 
        format={(v) => v === "All" ? "All Users" : v === "Pending" ? "Pending Approvals" : ROLE_LABEL[v as Role]} 
      />

      {filtered.length === 0 ? (
        <EmptyState title="No users found" description="Try adjusting your search or filters." />
      ) : (
        <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((u) => (
            <Card key={u.id} className={`flex items-center gap-3 p-3 ${!u.active ? 'opacity-60 grayscale' : ''}`}>
              {u.photo ? (
                <img src={u.photo} alt={u.name} className="size-12 rounded-full object-cover border border-border shrink-0" />
              ) : (
                <Initials name={u.name} className="size-12 shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <Link to={`/app/users/${u.id}`} className="font-semibold text-sm hover:underline block truncate">
                  {u.name}
                  {u.role === "super_admin" && <ShieldCheck className="size-3 inline-block ml-1 text-primary" />}
                </Link>
                <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                <div className="flex gap-2 mt-1">
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-secondary text-secondary-foreground">
                    {ROLE_LABEL[u.role]}
                  </span>
                  {!u.active && (
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-destructive/10 text-destructive">
                      Inactive
                    </span>
                  )}
                </div>
              </div>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="shrink-0 rounded-full h-8 w-8">
                    <MoreVertical className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                  <DropdownMenuItem asChild>
                    <Link to={`/app/users/${u.id}`}><Activity className="mr-2 size-4" /> View Details</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem disabled={currentUser?.role !== "super_admin" && u.role === "super_admin"}>
                    <Lock className="mr-2 size-4" /> Reset Password
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    disabled={u.id === currentUser?.id || (u.role === "super_admin" && currentUser?.role !== "super_admin")}
                    onClick={() => handleToggleStatus(u)}
                  >
                    <Ban className="mr-2 size-4" /> {u.active ? "Deactivate User" : "Approve User"}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
