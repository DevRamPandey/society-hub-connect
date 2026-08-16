import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, ChevronRight, UploadCloud, FileText, Mail, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, EmptyState } from "@/components/common";
import { useAuth, can, useCollection } from "@/lib/store";
import { KEYS, addItem, logActivity, uid, type Role, type Flat, type User } from "@/lib/db";

export const Route = createFileRoute("/app/register-tenant")({ component: RegisterTenantWorkflow });

const STEPS = ["Personal Info", "Flat Details", "Documents", "Family & Vehicles"];

function RegisterTenantWorkflow() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const flats = useCollection<Flat>(KEYS.flats);
  const [step, setStep] = useState(0);
  const [success, setSuccess] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    flatNumber: "",
    aadhaarFile: null as File | null,
    agreementFile: null as File | null,
    familyCount: "0",
    vehicleCount: "0",
  });

  if (!user || (!can(user.role, "tenantRegistration") && user.role !== "admin")) {
    return <EmptyState title="Access denied" description="You don't have permission to register tenants." />;
  }

  const updateForm = (key: keyof typeof formData, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleNext = () => {
    if (step === 0 && (!formData.name || !formData.phone || !formData.email)) {
      return toast.error("Please fill all personal details.");
    }
    if (step === 1 && !formData.flatNumber) {
      return toast.error("Please select a flat.");
    }
    if (step === 2 && (!formData.aadhaarFile || !formData.agreementFile)) {
      return toast.error("Please upload Aadhaar and Rent Agreement.");
    }
    setStep((s) => s + 1);
  };

  const handleBack = () => {
    setStep((s) => Math.max(0, s - 1));
  };

  const handleSubmit = () => {
    // Mock user creation
    const newUserId = uid("usr");
    const newUser: User = {
      id: newUserId,
      name: formData.name,
      phone: formData.phone,
      email: formData.email,
      role: "tenant",
      flatNumber: formData.flatNumber,
      createdAt: new Date().toISOString(),
    };

    addItem(KEYS.users, newUser);

    addItem(KEYS.tenants, {
      id: uid("tnt"),
      userId: newUserId,
      name: formData.name,
      flatNumber: formData.flatNumber,
      status: "Active",
      moveInDate: new Date().toISOString(),
    });

    logActivity({
      user: user.name,
      role: user.role as Role,
      action: "Registered tenant",
      entity: "Tenant",
      description: `Registered new tenant ${formData.name} for flat ${formData.flatNumber}`,
    });

    setSuccess(true);
  };

  if (success) {
    return (
      <div className="flex h-[calc(100vh-8rem)] flex-col items-center justify-center space-y-6 text-center">
        <div className="grid size-20 place-items-center rounded-full bg-green-100 text-green-600 dark:bg-green-900/30">
          <Mail className="size-10" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold tracking-tight">Registration Complete!</h2>
          <p className="text-muted-foreground max-w-sm mx-auto">
            An email with login credentials has been sent to <strong>{formData.email}</strong>.
            The tenant can now download the app and sign in.
          </p>
        </div>
        <Button onClick={() => navigate({ to: "/app/residents" })} className="mt-4">
          Go to Residents
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-20">
      <div className="flex items-center gap-4">
        {step > 0 && (
          <Button variant="ghost" size="icon" onClick={handleBack} className="rounded-full">
            <ArrowLeft className="size-5" />
          </Button>
        )}
        <PageHeader title="Register Tenant" subtitle="Step-by-step onboarding for new rent members" />
      </div>

      <div className="flex justify-between relative mb-8">
        <div className="absolute left-0 top-1/2 w-full h-1 bg-accent -z-10 -translate-y-1/2"></div>
        <div 
          className="absolute left-0 top-1/2 h-1 bg-primary -z-10 -translate-y-1/2 transition-all duration-300"
          style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }}
        ></div>
        
        {STEPS.map((label, i) => {
          const isActive = i === step;
          const isDone = i < step;
          return (
            <div key={label} className="flex flex-col items-center gap-2 bg-background px-2">
              <div className={`grid size-8 place-items-center rounded-full border-2 text-sm font-semibold transition-colors
                ${isActive ? 'border-primary bg-primary text-primary-foreground' : 
                  isDone ? 'border-primary bg-primary text-primary-foreground' : 
                  'border-muted bg-background text-muted-foreground'}`}
              >
                {isDone ? <Check className="size-4" /> : i + 1}
              </div>
              <span className={`text-xs hidden sm:block ${isActive || isDone ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                {label}
              </span>
            </div>
          );
        })}
      </div>

      <Card className="p-6">
        {step === 0 && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
            <h3 className="text-lg font-semibold">Personal Information</h3>
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" placeholder="John Doe" value={formData.name} onChange={(e) => updateForm("name", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input id="phone" type="tel" placeholder="+91 9876543210" value={formData.phone} onChange={(e) => updateForm("phone", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" placeholder="john@example.com" value={formData.email} onChange={(e) => updateForm("email", e.target.value)} />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
            <h3 className="text-lg font-semibold">Flat Allocation</h3>
            <div className="space-y-2">
              <Label>Select Flat</Label>
              <Select value={formData.flatNumber} onValueChange={(val) => updateForm("flatNumber", val)}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a flat" />
                </SelectTrigger>
                <SelectContent>
                  {flats.map((f) => (
                    <SelectItem key={f.id} value={f.number}>{f.number} ({f.type})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <h3 className="text-lg font-semibold">Document Verification</h3>
            
            <div className="space-y-2">
              <Label>Aadhaar Card (Front & Back)</Label>
              <label className="flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-6 cursor-pointer hover:bg-accent/50 transition-colors">
                <UploadCloud className="size-8 text-muted-foreground mb-2" />
                <span className="text-sm font-medium">Click to upload or drag and drop</span>
                <span className="text-xs text-muted-foreground mt-1">PDF, JPG or PNG (max. 5MB)</span>
                <input type="file" className="hidden" accept=".pdf,image/*" onChange={(e) => updateForm("aadhaarFile", e.target.files?.[0])} />
              </label>
              {formData.aadhaarFile && (
                <div className="flex items-center gap-2 text-sm text-green-600 bg-green-100 dark:bg-green-900/20 p-2 rounded-md">
                  <FileText className="size-4" /> {formData.aadhaarFile.name}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label>Registered Rent Agreement</Label>
              <label className="flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-6 cursor-pointer hover:bg-accent/50 transition-colors">
                <UploadCloud className="size-8 text-muted-foreground mb-2" />
                <span className="text-sm font-medium">Click to upload or drag and drop</span>
                <span className="text-xs text-muted-foreground mt-1">PDF only (max. 10MB)</span>
                <input type="file" className="hidden" accept=".pdf" onChange={(e) => updateForm("agreementFile", e.target.files?.[0])} />
              </label>
              {formData.agreementFile && (
                <div className="flex items-center gap-2 text-sm text-green-600 bg-green-100 dark:bg-green-900/20 p-2 rounded-md">
                  <FileText className="size-4" /> {formData.agreementFile.name}
                </div>
              )}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
            <h3 className="text-lg font-semibold">Family & Vehicles (Optional)</h3>
            <p className="text-sm text-muted-foreground">The tenant can add specific details later via the app.</p>
            
            <div className="space-y-2">
              <Label>Number of Family Members</Label>
              <Select value={formData.familyCount} onValueChange={(val) => updateForm("familyCount", val)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["0", "1", "2", "3", "4", "5+"].map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Number of Vehicles</Label>
              <Select value={formData.vehicleCount} onValueChange={(val) => updateForm("vehicleCount", val)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["0", "1", "2", "3"].map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        <div className="mt-8 flex justify-end">
          {step < STEPS.length - 1 ? (
            <Button onClick={handleNext} className="w-full sm:w-auto">
              Continue <ChevronRight className="size-4 ml-1" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} className="w-full sm:w-auto">
              Complete Registration <Check className="size-4 ml-1" />
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
