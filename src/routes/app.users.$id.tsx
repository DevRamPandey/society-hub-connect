import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { ArrowLeft, User as UserIcon, Mail, Phone, Calendar, Clock, Activity, ShieldCheck, MapPin } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader, Initials, StatusBadge, EmptyState, timeAgo } from "@/components/common";
import { useAuth, ROLE_LABEL, useCollection } from "@/lib/store";
import { KEYS, type User, type ActivityLog, type Flat, type Staff } from "@/lib/db";

export const Route = createFileRoute("/app/users/$id")({ component: UserDetailsPage });

function UserDetailsPage() {
  const { id } = Route.useParams();
  const { user: currentUser } = useAuth();
  
  const users = useCollection<User>(KEYS.users);
  const logs = useCollection<ActivityLog>(KEYS.logs);
  const flats = useCollection<Flat>(KEYS.flats);
  const staff = useCollection<Staff>(KEYS.staff);

  const target = users.find((u) => u.id === id);

  if (!target) return <EmptyState title="User not found" description="This user account may have been deleted." />;

  const userLogs = logs.filter((l) => l.user === target.name).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const userFlat = target.flatNumber ? flats.find(f => f.number === target.flatNumber) : null;
  const staffProfile = staff.find(s => s.userId === target.id || s.email === target.email);

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild className="rounded-full shrink-0">
          <Link to="/app/users"><ArrowLeft className="size-5" /></Link>
        </Button>
        <PageHeader title="User Details" subtitle={`Viewing profile of ${target.name}`} />
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Profile Card */}
        <Card className="p-6 md:col-span-1 text-center space-y-4">
          {target.photo ? (
            <img src={target.photo} alt={target.name} className="size-24 mx-auto rounded-full object-cover border-4 border-background shadow-sm" />
          ) : (
            <Initials name={target.name} className="size-24 mx-auto text-3xl shadow-sm" />
          )}
          <div>
            <h2 className="text-xl font-bold flex items-center justify-center gap-1">
              {target.name}
              {target.role === "super_admin" && <ShieldCheck className="size-5 text-primary" />}
            </h2>
            <p className="text-sm text-muted-foreground font-medium">{ROLE_LABEL[target.role]}</p>
          </div>
          <div className="inline-flex">
            <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${target.active ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
              {target.active ? "Active Account" : "Inactive / Blocked"}
            </span>
          </div>

          <div className="pt-4 border-t space-y-3 text-left text-sm">
            <div className="flex items-center gap-3 text-muted-foreground">
              <Mail className="size-4 shrink-0" />
              <span className="truncate">{target.email}</span>
            </div>
            <div className="flex items-center gap-3 text-muted-foreground">
              <Phone className="size-4 shrink-0" />
              <span className="truncate">{target.phone}</span>
            </div>
            {target.aadhaar && (
              <div className="flex items-center gap-3 text-muted-foreground">
                <UserIcon className="size-4 shrink-0" />
                <span className="truncate">{target.aadhaar}</span>
              </div>
            )}
            <div className="flex items-center gap-3 text-muted-foreground">
              <Calendar className="size-4 shrink-0" />
              <span className="truncate">Joined {new Date(target.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </Card>

        {/* Details & Activity */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Associated Data */}
          {(userFlat || staffProfile) && (
            <Card className="p-6 space-y-4">
              <h3 className="font-semibold flex items-center gap-2 border-b pb-3">
                <UserIcon className="size-5" /> Associated Information
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {userFlat && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Associated Flat</p>
                    <Link to="/app/flats" className="font-medium text-primary flex items-center gap-1.5 hover:underline">
                      <MapPin className="size-4" /> {userFlat.number} ({userFlat.building})
                    </Link>
                  </div>
                )}
                {staffProfile && staffProfile.shift && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Duty Shift</p>
                    <p className="font-medium flex items-center gap-1.5">
                      <Clock className="size-4 text-muted-foreground" /> {staffProfile.shift}
                    </p>
                  </div>
                )}
                {staffProfile && staffProfile.location && (
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Assigned Location</p>
                    <p className="font-medium flex items-center gap-1.5">
                      <MapPin className="size-4 text-muted-foreground" /> {staffProfile.location}
                    </p>
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* Activity Timeline */}
          <Card className="p-6">
            <h3 className="font-semibold flex items-center gap-2 border-b pb-3 mb-4">
              <Activity className="size-5" /> Recent Activity
            </h3>
            
            {userLogs.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground text-sm">
                No activity recorded for this user yet.
              </div>
            ) : (
              <div className="space-y-4 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                {userLogs.slice(0, 10).map((log) => (
                  <div key={log.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-background bg-muted text-muted-foreground shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm z-10">
                      <Activity className="size-4" />
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-xl border bg-card shadow-sm">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-sm">{log.action}</span>
                        <StatusBadge status={log.entity} />
                      </div>
                      <p className="text-xs text-muted-foreground">{log.description}</p>
                      <time className="block mt-2 text-[10px] font-medium text-muted-foreground/80 uppercase">
                        {timeAgo(log.createdAt)}
                      </time>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {userLogs.length > 10 && (
              <div className="mt-6 text-center">
                <Button variant="outline" asChild size="sm">
                  <Link to="/app/audit-logs">View Full Audit Log</Link>
                </Button>
              </div>
            )}
          </Card>

        </div>
      </div>
    </div>
  );
}
