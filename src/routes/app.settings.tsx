import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Building, Shield, Bell, Lock, Save, Globe } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader, AccessDenied } from "@/components/common";
import { useAuth, can } from "@/lib/store";
import { api } from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/app/settings")({ component: SettingsPage });

const TABS = [
  { id: "society", label: "Society Info", icon: <Building className="size-4" /> },
  { id: "security", label: "Security", icon: <Shield className="size-4" /> },
  { id: "notifications", label: "Notifications", icon: <Bell className="size-4" /> },
  { id: "system", label: "System Preferences", icon: <Globe className="size-4" /> },
] as const;

function SettingsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]["id"]>("society");
  const [loading, setLoading] = useState(false);

  // Default state for demonstration
  const [formData, setFormData] = useState({
    societyName: "Anupam Apartment",
    address: "Anupam Apartment, Jaipur, Rajasthan 302021",
    contactEmail: "anupamapartmentofficial@gmail.com",
    contactPhone: "+91 9876543210",
    emergencyContact: "100",
    
    passwordMinLength: "8",
    sessionTimeout: "30",
    
    emailNotifs: true,
    smsNotifs: true,
    pushNotifs: true,
  });

  useEffect(() => {
    api.get("/settings").then(res => {
      if (res.data?.data) {
        setFormData(prev => ({ ...prev, ...res.data.data }));
      }
    }).catch(() => {
      toast.error("Failed to load settings");
    });
  }, []);

  if (!can(user?.role, "systemSettings") && user?.role !== "super_admin") {
    return <AccessDenied />;
  }

  const updateForm = (k: keyof typeof formData, v: any) => setFormData(p => ({ ...p, [k]: v }));

  const handleSave = async () => {
    setLoading(true);
    try {
      await api.patch("/settings", formData);
      toast.success("Settings saved successfully.");
    } catch (err) {
      toast.error("Failed to save settings.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-20 max-w-4xl mx-auto">
      <PageHeader title="System Settings" subtitle="Manage society configuration and application preferences" />

      <div className="flex flex-col md:flex-row gap-6">
        <aside className="md:w-64 shrink-0 flex gap-2 overflow-x-auto md:flex-col md:overflow-visible pb-2 md:pb-0">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap md:whitespace-normal ${
                activeTab === tab.id 
                  ? "bg-primary text-primary-foreground" 
                  : "hover:bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </aside>

        <div className="flex-1 space-y-6">
          {activeTab === "society" && (
            <Card className="p-6 space-y-6 animate-in fade-in">
              <div>
                <h3 className="text-lg font-semibold">Society Information</h3>
                <p className="text-sm text-muted-foreground">Basic details about the apartment complex.</p>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Society Name</Label>
                  <Input value={formData.societyName} onChange={e => updateForm("societyName", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Full Address</Label>
                  <Input value={formData.address} onChange={e => updateForm("address", e.target.value)} />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Contact Email</Label>
                    <Input type="email" value={formData.contactEmail} onChange={e => updateForm("contactEmail", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label>Contact Phone</Label>
                    <Input value={formData.contactPhone} onChange={e => updateForm("contactPhone", e.target.value)} />
                  </div>
                </div>
                <div className="space-y-2 pt-2 border-t mt-4">
                  <Label>Emergency Helpline</Label>
                  <Input value={formData.emergencyContact} onChange={e => updateForm("emergencyContact", e.target.value)} />
                  <p className="text-xs text-muted-foreground">Displayed prominently to all residents.</p>
                </div>
              </div>
            </Card>
          )}

          {activeTab === "security" && (
            <Card className="p-6 space-y-6 animate-in fade-in">
              <div>
                <h3 className="text-lg font-semibold">Security Settings</h3>
                <p className="text-sm text-muted-foreground">Configure access and security policies.</p>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Minimum Password Length</Label>
                  <Input type="number" min="6" value={formData.passwordMinLength} onChange={e => updateForm("passwordMinLength", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Session Timeout (Minutes)</Label>
                  <Input type="number" min="15" value={formData.sessionTimeout} onChange={e => updateForm("sessionTimeout", e.target.value)} />
                </div>
                <div className="pt-4 border-t">
                  <h4 className="font-medium text-sm mb-2">Two-Factor Authentication (2FA)</h4>
                  <p className="text-xs text-muted-foreground mb-4">Require 2FA for all administrative accounts.</p>
                  <Button variant="outline" size="sm">Enable Global 2FA</Button>
                </div>
              </div>
            </Card>
          )}

          {activeTab === "notifications" && (
            <Card className="p-6 space-y-6 animate-in fade-in">
              <div>
                <h3 className="text-lg font-semibold">Notification Preferences</h3>
                <p className="text-sm text-muted-foreground">Manage how system alerts are delivered.</p>
              </div>
              <div className="space-y-4">
                <label className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors">
                  <div>
                    <p className="font-medium text-sm">Email Notifications</p>
                    <p className="text-xs text-muted-foreground">Send daily digests and critical alerts via email.</p>
                  </div>
                  <input type="checkbox" className="size-4" checked={formData.emailNotifs} onChange={e => updateForm("emailNotifs", e.target.checked)} />
                </label>
                <label className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors">
                  <div>
                    <p className="font-medium text-sm">SMS Alerts</p>
                    <p className="text-xs text-muted-foreground">Send SMS for emergency broadcasts and OTPs.</p>
                  </div>
                  <input type="checkbox" className="size-4" checked={formData.smsNotifs} onChange={e => updateForm("smsNotifs", e.target.checked)} />
                </label>
                <label className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors">
                  <div>
                    <p className="font-medium text-sm">Push Notifications</p>
                    <p className="text-xs text-muted-foreground">Browser and app push notifications.</p>
                  </div>
                  <input type="checkbox" className="size-4" checked={formData.pushNotifs} onChange={e => updateForm("pushNotifs", e.target.checked)} />
                </label>
              </div>
            </Card>
          )}

          {activeTab === "system" && (
            <Card className="p-6 space-y-6 animate-in fade-in">
              <div>
                <h3 className="text-lg font-semibold">System Actions</h3>
                <p className="text-sm text-muted-foreground">Advanced operations and maintenance.</p>
              </div>
              <div className="space-y-4">
                <div className="p-4 border border-destructive/20 bg-destructive/5 rounded-lg space-y-3">
                  <div className="flex items-start gap-3 text-destructive">
                    <Lock className="size-5 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-sm">System Lockdown</h4>
                      <p className="text-xs text-destructive/80 mt-1">Temporarily block all logins except Super Admins.</p>
                    </div>
                  </div>
                  <Button variant="destructive" size="sm" className="ml-8">Initiate Lockdown</Button>
                </div>
              </div>
            </Card>
          )}

          <div className="flex justify-end border-t pt-6">
            <Button onClick={handleSave} disabled={loading}>
              {loading ? "Saving..." : <><Save className="size-4 mr-2" /> Save Settings</>}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
