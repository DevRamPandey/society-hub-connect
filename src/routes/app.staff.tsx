import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, ShieldCheck, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, EmptyState, Initials, StatusBadge, timeAgo } from "@/components/common";
import { useAuth, can } from "@/lib/store";
import { api } from "@/lib/api";
import { Loader2 } from "lucide-react";
import type { Staff, GuardStatus, Role } from "@/lib/db";

export const Route = createFileRoute("/app/staff")({ component: StaffDirectory });

function StaffDirectory() {
  const { user } = useAuth();
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "guard" | "supervisor" | "broker">("all");

  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newRole, setNewRole] = useState<"guard" | "supervisor" | "broker">("guard");
  const [newShift, setNewShift] = useState("");

  useEffect(() => {
    const fetchStaff = async () => {
      try {
        const res = await api.get("/staff");
        setStaffList(res.data.data);
      } catch (error) {
        console.error("Failed to fetch staff", error);
      } finally {
        setLoading(false);
      }
    };
    if (user && (can(user.role, "userManagement") || can(user.role, "viewGuards"))) {
      fetchStaff();
    }
  }, [user]);

  if (!user || (!can(user.role, "userManagement") && !can(user.role, "viewGuards"))) {
    return <EmptyState title="Access denied" description="You don't have permission to view staff." />;
  }

  const isManager = can(user.role, "userManagement");

  const filtered = staffList.filter((s) => {
    if (filter !== "all" && s.role !== filter) return false;
    if (search && !s.name.toLowerCase().includes(search.toLowerCase()) && !s.phone.includes(search)) return false;
    return true;
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) return;

    try {
      const res = await api.post("/staff", {
        name: newName,
        phone: newPhone,
        email: `${newName.split(" ")[0]!.toLowerCase()}.${newRole}@anupamapartment.com`,
        role: newRole,
        shift: newShift,
        location: "Main Gate"
      });
      if (res.data.success) {
        setStaffList([res.data.data, ...staffList]);
        toast.success("Staff member added");
        setAddOpen(false);
        setNewName("");
        setNewPhone("");
        setNewShift("");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to add staff");
    }
  };

  const toggleStatus = async (staff: Staff) => {
    const nextStatus = staff.status === "Active" ? "Inactive" : "Active";
    try {
      const res = await api.patch(`/staff/${staff.id || (staff as any)._id}/status`, { status: nextStatus });
      if (res.data.success) {
        setStaffList(staffList.map((s) => (s.id || (s as any)._id) === (staff.id || (staff as any)._id) ? { ...s, status: nextStatus as GuardStatus, lastActive: res.data.data.lastActive } : s));
        toast.success(`${staff.name} is now ${nextStatus}`);
      }
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  return (
    <div className="space-y-6 pb-20">
      <PageHeader 
        title="Staff & Users" 
        subtitle="Manage guards, supervisors, and brokers"
        action={
          isManager && (
            <Dialog open={addOpen} onOpenChange={setAddOpen}>
              <DialogTrigger asChild>
                <Button size="sm" className="rounded-full">
                  <Plus className="size-4" /> Add
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Add Staff Member</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAdd} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" required value={newName} onChange={(e) => setNewName(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" required value={newPhone} onChange={(e) => setNewPhone(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Role</Label>
                    <Select value={newRole} onValueChange={(v: any) => setNewRole(v)}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="guard">Guard</SelectItem>
                        <SelectItem value="supervisor">Supervisor</SelectItem>
                        <SelectItem value="broker">Broker</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {newRole === "guard" && (
                    <div className="space-y-1.5">
                      <Label htmlFor="shift">Shift</Label>
                      <Input id="shift" placeholder="e.g. Night 8PM - 8AM" value={newShift} onChange={(e) => setNewShift(e.target.value)} />
                    </div>
                  )}
                  <DialogFooter>
                    <Button type="submit">Save Staff</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input
          placeholder="Search name or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-xl bg-card"
        />
        <Select value={filter} onValueChange={(v: any) => setFilter(v)}>
          <SelectTrigger className="w-full rounded-xl sm:w-[180px] bg-card">
            <SelectValue placeholder="All roles" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All roles</SelectItem>
            <SelectItem value="guard">Guards</SelectItem>
            <SelectItem value="supervisor">Supervisors</SelectItem>
            <SelectItem value="broker">Brokers</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex justify-center p-8 text-muted-foreground"><Loader2 className="size-6 animate-spin" /></div>
      ) : filtered.length === 0 ? (
        <EmptyState title="No staff found" description="No members match your search criteria." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => (
            <Card key={s.id || (s as any)._id} className="p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Initials name={s.name} className="size-10" />
                    <div>
                      <h3 className="font-semibold">{s.name}</h3>
                      <p className="text-xs font-medium text-muted-foreground capitalize">{s.role}</p>
                    </div>
                  </div>
                  <StatusBadge status={s.status} />
                </div>
                
                <div className="mt-4 space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Phone</span>
                    <span className="font-medium">{s.phone}</span>
                  </div>
                  {s.location && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Location</span>
                      <span className="font-medium">{s.location}</span>
                    </div>
                  )}
                  {s.shift && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Shift</span>
                      <span className="font-medium">{s.shift}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Last active</span>
                    <span className="font-medium">{timeAgo(s.lastActive)}</span>
                  </div>
                </div>
              </div>
              
              {isManager && (
                <div className="mt-4 pt-4 border-t border-border flex justify-end gap-2">
                  <Button variant="outline" size="sm" className="h-8 rounded-full" onClick={() => toggleStatus(s)}>
                    {s.status === "Active" ? "Deactivate" : "Activate"}
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
