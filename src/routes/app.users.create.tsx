import { useState } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { ChevronRight, ArrowLeft, Mail, Copy, Check, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, AccessDenied } from "@/components/common";
import { useAuth, can, ROLE_LABEL } from "@/lib/store";
import { KEYS, addItem, logActivity, uid, type Role, type User } from "@/lib/db";

export const Route = createFileRoute("/app/users/create")({ component: CreateUserPage });

function CreateUserPage() {
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const [success, setSuccess] = useState<User | null>(null);
  const [tempPassword, setTempPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    aadhaar: "",
    photo: "",
    role: "" as Role | "",
    password: "",
    flatNumber: "",
    shift: "",
    location: "",
    agency: "",
    pwdOption: "generate",
  });

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => updateForm("photo", reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  if (!can(currentUser?.role, "userManagement") && currentUser?.role !== "super_admin") {
    return <AccessDenied />;
  }

  const generatePwd = () => Math.random().toString(36).slice(-8) + "!";

  const updateForm = (k: keyof typeof formData, v: any) => setFormData((p) => ({ ...p, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone || !formData.role) {
      return toast.error("Please fill in all mandatory fields.");
    }
    if (formData.role === "super_admin" && currentUser?.role !== "super_admin") {
      return toast.error("Only a Super Admin can create another Super Admin.");
    }

    const finalPwd = formData.pwdOption === "generate" ? generatePwd() : formData.password;
    if (!finalPwd) return toast.error("Password is required.");

    const newUser = addItem<User>(KEYS.users, {
      id: uid("usr"),
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      aadhaar: formData.aadhaar || "XXXX-XXXX-0000",
      photo: formData.photo || undefined,
      role: formData.role as Role,
      password: finalPwd,
      active: true,
      flatNumber: ["owner", "tenant"].includes(formData.role) ? formData.flatNumber : undefined,
      createdAt: new Date().toISOString(),
    });

    logActivity({
      user: currentUser!.name,
      role: currentUser!.role,
      action: "Created user",
      entity: "User",
      description: `Created new user ${newUser.name} with role ${ROLE_LABEL[newUser.role]}`,
    });

    setTempPassword(finalPwd);
    setSuccess(newUser);
  };

  const copyCredentials = () => {
    navigator.clipboard.writeText(`Login Email: ${success?.email}\nPassword: ${tempPassword}`);
    toast.success("Credentials copied to clipboard");
  };

  if (success) {
    return (
      <div className="max-w-xl mx-auto space-y-6 pb-20 mt-10">
        <div className="flex flex-col items-center text-center space-y-2 mb-8">
          <div className="grid size-16 place-items-center rounded-full bg-green-100 text-green-600 dark:bg-green-900/30">
            <Check className="size-8" />
          </div>
          <h2 className="text-2xl font-bold">User Created Successfully</h2>
          <p className="text-muted-foreground">The account is now active and ready for login.</p>
        </div>

        <Card className="p-6 space-y-4 border-2">
          <div className="flex items-center gap-3 border-b pb-4">
            <Mail className="size-5 text-muted-foreground" />
            <div>
              <p className="font-semibold text-sm">Mock Email Preview</p>
              <p className="text-xs text-muted-foreground">Subject: Welcome to Anupam Apartment</p>
            </div>
          </div>
          <div className="text-sm space-y-4 font-mono bg-muted/30 p-4 rounded-xl">
            <p>Hello {success.name},</p>
            <p>Your Anupam Apartment account has been created.</p>
            <div className="space-y-1">
              <p className="text-muted-foreground text-xs">Login Email:</p>
              <p className="font-semibold">{success.email}</p>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground text-xs">Temporary Password:</p>
              <p className="font-semibold">{tempPassword}</p>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground text-xs">Role:</p>
              <p className="font-semibold">{ROLE_LABEL[success.role]}</p>
            </div>
            <p className="text-muted-foreground mt-4">Please change your password after your first login.</p>
          </div>
        </Card>

        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={copyCredentials}>
            <Copy className="size-4 mr-2" /> Copy Credentials
          </Button>
          <Button className="flex-1" asChild>
            <Link to="/app/users">Done</Link>
          </Button>
        </div>
      </div>
    );
  }

  const roleOptions: Role[] = currentUser?.role === "super_admin" 
    ? ["super_admin", "admin", "supervisor", "guard", "broker", "owner", "tenant"]
    : ["supervisor", "guard", "broker", "owner", "tenant"];

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild className="rounded-full">
          <Link to="/app/users"><ArrowLeft className="size-5" /></Link>
        </Button>
        <PageHeader title="Create New User" subtitle="Add an account to the Anupam Apartment system" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="p-5 space-y-4">
          <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Basic Info</h3>
          
          <div className="flex items-center gap-4 py-2">
            <div className="relative size-16 shrink-0 rounded-full border-2 border-dashed border-border bg-muted flex items-center justify-center overflow-hidden">
              {formData.photo ? (
                <img src={formData.photo} alt="Upload preview" className="w-full h-full object-cover" />
              ) : (
                <span className="text-xs text-muted-foreground">Photo</span>
              )}
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
            </div>
            <div className="text-sm">
              <p className="font-medium">Profile Image</p>
              <p className="text-muted-foreground text-xs">Tap to upload a photo</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input placeholder="Rajesh Kumar" required value={formData.name} onChange={(e) => updateForm("name", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Phone Number</Label>
              <Input placeholder="+91 9000000000" required value={formData.phone} onChange={(e) => updateForm("phone", e.target.value)} />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Email Address</Label>
              <Input type="email" placeholder="rajesh@example.com" required value={formData.email} onChange={(e) => updateForm("email", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Aadhaar Number</Label>
              <Input placeholder="XXXX-XXXX-1234" value={formData.aadhaar} onChange={(e) => updateForm("aadhaar", e.target.value)} />
            </div>
          </div>
        </Card>

        <Card className="p-5 space-y-4">
          <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Account & Role</h3>
          <div className="space-y-2">
            <Label>System Role</Label>
            <Select value={formData.role} onValueChange={(v) => updateForm("role", v)}>
              <SelectTrigger><SelectValue placeholder="Select a role..." /></SelectTrigger>
              <SelectContent>
                {roleOptions.map((r) => (
                  <SelectItem key={r} value={r}>{ROLE_LABEL[r]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 pt-2 border-t mt-4">
            <Label>Password Generation</Label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="radio" checked={formData.pwdOption === "generate"} onChange={() => updateForm("pwdOption", "generate")} />
                Auto-generate
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="radio" checked={formData.pwdOption === "manual"} onChange={() => updateForm("pwdOption", "manual")} />
                Set manually
              </label>
            </div>
          </div>

          {formData.pwdOption === "manual" && (
            <div className="space-y-2">
              <Label>Set Password</Label>
              <div className="relative">
                <Input type={showPwd ? "text" : "password"} required value={formData.password} onChange={(e) => updateForm("password", e.target.value)} />
                <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showPwd ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>
          )}
        </Card>

        {(formData.role === "owner" || formData.role === "tenant") && (
          <Card className="p-5 space-y-4 animate-in fade-in">
            <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Resident Details</h3>
            <div className="space-y-2">
              <Label>Flat Number</Label>
              <Input placeholder="e.g. A-101" required value={formData.flatNumber} onChange={(e) => updateForm("flatNumber", e.target.value)} />
            </div>
          </Card>
        )}

        {formData.role === "guard" && (
          <Card className="p-5 space-y-4 animate-in fade-in">
            <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Guard Details</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Shift</Label>
                <Select value={formData.shift} onValueChange={(v) => updateForm("shift", v)}>
                  <SelectTrigger><SelectValue placeholder="Select shift" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Morning">Morning (06:00 - 14:00)</SelectItem>
                    <SelectItem value="Evening">Evening (14:00 - 22:00)</SelectItem>
                    <SelectItem value="Night">Night (22:00 - 06:00)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Assigned Location</Label>
                <Input placeholder="e.g. Main Gate" value={formData.location} onChange={(e) => updateForm("location", e.target.value)} />
              </div>
            </div>
          </Card>
        )}

        {formData.role === "broker" && (
          <Card className="p-5 space-y-4 animate-in fade-in">
            <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Broker Details</h3>
            <div className="space-y-2">
              <Label>Agency/Company</Label>
              <Input placeholder="e.g. Jaipur Real Estate" value={formData.agency} onChange={(e) => updateForm("agency", e.target.value)} />
            </div>
          </Card>
        )}

        <div className="flex justify-end pt-4">
          <Button type="submit" size="lg">Create Account <ChevronRight className="size-4 ml-2" /></Button>
        </div>
      </form>
    </div>
  );
}
