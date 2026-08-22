import { createFileRoute } from "@tanstack/react-router";
import { User as UserIcon, Mail, Phone, MapPin, KeyRound, Bell, LogOut, Check } from "lucide-react";
import { toast } from "sonner";
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { PageHeader, Initials } from "@/components/common";
import { useAuth } from "@/lib/store";
import { api } from "@/lib/api";

export const Route = createFileRoute("/app/profile")({ component: ProfileView });

function ProfileView() {
  const { user, logout, login } = useAuth(); // Assuming login or setUser might be available, actually we can just reload or rely on token. Let's just update context if possible, but simplest is to inform user.

  if (!user) return null;

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = fd.get("name");
    const phone = fd.get("phone");
    try {
      await api.patch("/auth/me", { name, phone });
      toast.success("Profile updated successfully. Reload to see changes.");
    } catch (err) {
      toast.error("Failed to update profile");
    }
  };

  const handlePasswordReset = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const current = fd.get("current");
    const newPass = fd.get("new");
    const confirm = fd.get("confirm");
    
    if (newPass !== confirm) {
      return toast.error("Passwords do not match");
    }

    try {
      await api.patch("/auth/password", { currentPassword: current, newPassword: newPass });
      toast.success("Password updated successfully");
      e.currentTarget.reset();
    } catch (err) {
      toast.error("Failed to update password");
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-20">
      <PageHeader title="Profile & Settings" subtitle="Manage your account preferences" />

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-1 space-y-6">
          <Card className="text-center">
            <CardContent className="pt-6">
              <Initials name={user.name} className="size-24 mx-auto text-3xl mb-4 shadow-sm" />
              <h2 className="text-xl font-bold">{user.name}</h2>
              <p className="text-muted-foreground capitalize font-medium text-sm">{user.role}</p>
              
              <div className="mt-6 flex flex-col gap-3 text-sm text-left">
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Mail className="size-4 shrink-0" />
                  <span className="truncate">{user.email}</span>
                </div>
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Phone className="size-4 shrink-0" />
                  <span className="truncate">{user.phone}</span>
                </div>
                {user.flatNumber && (
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <MapPin className="size-4 shrink-0" />
                    <span className="truncate">Flat {user.flatNumber}</span>
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter>
              <Button variant="destructive" className="w-full" onClick={logout}>
                <LogOut className="size-4 mr-2" /> Log out
              </Button>
            </CardFooter>
          </Card>
        </div>

        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><UserIcon className="size-5" /> Personal Information</CardTitle>
              <CardDescription>Update your personal details here.</CardDescription>
            </CardHeader>
            <form onSubmit={handleSave}>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" name="name" defaultValue={user.name} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" name="phone" defaultValue={user.phone} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input id="email" name="email" defaultValue={user.email} disabled />
                  <p className="text-xs text-muted-foreground">Contact admin to change your registered email address.</p>
                </div>
              </CardContent>
              <CardFooter className="bg-muted/50 py-4 mt-4">
                <Button type="submit"><Check className="size-4 mr-2" /> Save Changes</Button>
              </CardFooter>
            </form>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><KeyRound className="size-5" /> Security</CardTitle>
              <CardDescription>Update your password to keep your account secure.</CardDescription>
            </CardHeader>
            <form onSubmit={handlePasswordReset}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="current">Current Password</Label>
                  <Input id="current" name="current" type="password" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="new">New Password</Label>
                    <Input id="new" name="new" type="password" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm">Confirm Password</Label>
                    <Input id="confirm" name="confirm" type="password" />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="bg-muted/50 py-4 mt-4">
                <Button type="submit"><Check className="size-4 mr-2" /> Update Password</Button>
              </CardFooter>
            </form>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Bell className="size-5" /> Notifications</CardTitle>
              <CardDescription>Choose what you want to be notified about.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between space-x-2">
                <div className="space-y-0.5">
                  <Label className="text-base">Push Notifications</Label>
                  <p className="text-sm text-muted-foreground">Receive push notifications on this device.</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between space-x-2">
                <div className="space-y-0.5">
                  <Label className="text-base">Email Updates</Label>
                  <p className="text-sm text-muted-foreground">Receive weekly summaries and important announcements.</p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between space-x-2">
                <div className="space-y-0.5">
                  <Label className="text-base">SMS Alerts</Label>
                  <p className="text-sm text-muted-foreground">Receive SMS for emergency alerts and visitor approvals.</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
