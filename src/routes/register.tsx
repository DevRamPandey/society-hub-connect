import { useState } from "react";
import { useTranslation } from "react-i18next";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Building2, Eye, EyeOff, Loader2, ArrowLeft, UploadCloud, Plus, Trash2, Check, ChevronRight, FileText } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/api";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Resident Registration — Anupam Apartment" },
      { name: "description", content: "Register as a new resident at Anupam Apartment." },
    ],
  }),
  ssr: false,
  component: RegisterPage,
});

const STEPS = ["Personal Info", "Family Members", "Vehicles"];

const UploadDropzone = ({ file, accept, onChange, label, className = "" }: { file: File | null, accept: string, onChange: (e: any) => void, label: string, className?: string }) => {
  return (
    <div className={`space-y-2 ${className}`}>
      <Label>{label}</Label>
      <label className={`flex flex-col items-center justify-center w-full transition bg-background border-2 border-dashed rounded-xl cursor-pointer overflow-hidden relative group
        ${file ? 'border-primary/50 bg-primary/5 min-h-[100px]' : 'border-muted-foreground/30 hover:border-primary/50 hover:bg-accent/30 min-h-[100px]'}`}>
        {file ? (
          <div className="flex items-center gap-3 p-4 text-left w-full relative z-10 bg-background/80 backdrop-blur-sm">
            {file.type.startsWith("image/") ? (
              <img src={URL.createObjectURL(file)} alt="Preview" className="h-12 w-12 object-cover rounded-lg border shadow-sm shrink-0" />
            ) : (
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                <FileText className="size-6" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <span className="text-sm font-medium text-foreground block truncate">{file.name}</span>
              <span className="text-xs text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
            </div>
            <div className="text-xs text-primary font-medium px-2 py-1 bg-primary/10 rounded-md group-hover:bg-primary group-hover:text-primary-foreground transition-colors">Change</div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 text-muted-foreground py-6">
            <div className="p-3 bg-muted rounded-full group-hover:scale-110 transition-transform">
              <UploadCloud className="size-5" />
            </div>
            <div className="text-center">
              <span className="text-sm font-medium text-foreground block">Click to upload</span>
              <span className="text-xs">Image or PDF</span>
            </div>
          </div>
        )}
        <input type="file" accept={accept} onChange={onChange} className="hidden" />
      </label>
    </div>
  );
};

function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  // Form States
  const [primaryDetails, setPrimaryDetails] = useState({
    name: "", email: "", phone: "", password: "", role: "tenant", 
    flatNumber: "", aadhaar: "", rentAmount: "", moveInDate: "",
    photoFile: null as File | null, aadhaarFile: null as File | null, rentAgreementFile: null as File | null
  });

  const [members, setMembers] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [showPwd, setShowPwd] = useState(false);

  const addMember = () => setMembers([...members, { name: "", phone: "", aadhaar: "", relationship: "", photoFile: null, aadhaarFile: null }]);
  const removeMember = (index: number) => setMembers(members.filter((_, i) => i !== index));
  const updateMember = (index: number, field: string, value: any) => {
    const updated = [...members];
    updated[index][field] = value;
    setMembers(updated);
  };

  const addVehicle = () => setVehicles([...vehicles, { number: "", type: "Car", brand: "", model: "", color: "", ownerName: "", rcFile: null, imageFile: null }]);
  const removeVehicle = (index: number) => setVehicles(vehicles.filter((_, i) => i !== index));
  const updateVehicle = (index: number, field: string, value: any) => {
    const updated = [...vehicles];
    updated[index][field] = value;
    setVehicles(updated);
  };

  const uploadFile = async (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await api.post("/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });
    return res.data.data.url;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const phoneRegex = /^[6-9]\d{9}$/;
    const aadhaarRegex = /^\d{12}$/;
    const flatRegex = /^[A-Z]\d-\d{3,4}$/;

    if (step < STEPS.length - 1) {
      if (step === 0) {
        if (!primaryDetails.name || !primaryDetails.email || !primaryDetails.password || !primaryDetails.phone || !primaryDetails.flatNumber) {
          return toast.error("Please fill all required primary details.");
        }
        if (!phoneRegex.test(primaryDetails.phone)) return toast.error("Invalid phone number format. Must be 10 digits starting with 6-9.");
        if (primaryDetails.aadhaar && !aadhaarRegex.test(primaryDetails.aadhaar)) return toast.error("Aadhaar must be exactly 12 digits.");
        if (!flatRegex.test(primaryDetails.flatNumber)) return toast.error("Flat number must be in format like B3-1006 or A1-609.");
      } else if (step === 1) {
        const allPhones = new Set<string>();
        const allAadhaars = new Set<string>();
        if (primaryDetails.phone) allPhones.add(primaryDetails.phone);
        if (primaryDetails.aadhaar) allAadhaars.add(primaryDetails.aadhaar);

        for (const m of members) {
          if (m.phone && !phoneRegex.test(m.phone)) return toast.error(`Invalid phone format for member: ${m.name || 'Unnamed'}`);
          if (m.aadhaar && !aadhaarRegex.test(m.aadhaar)) return toast.error(`Aadhaar must be exactly 12 digits for member: ${m.name || 'Unnamed'}`);
          
          if (m.phone) {
            if (allPhones.has(m.phone)) return toast.error(`Phone number ${m.phone} is already used by another member or the primary resident.`);
            allPhones.add(m.phone);
          }
          if (m.aadhaar) {
            if (allAadhaars.has(m.aadhaar)) return toast.error(`Aadhaar number ${m.aadhaar} is already used by another member or the primary resident.`);
            allAadhaars.add(m.aadhaar);
          }
        }
      }
      setStep(step + 1);
      return;
    }

    setBusy(true);
    try {
      // 1. Upload Primary Images
      let photo = "", aadhaarImage = "", rentAgreement = "";
      if (primaryDetails.photoFile) photo = await uploadFile(primaryDetails.photoFile);
      if (primaryDetails.aadhaarFile) aadhaarImage = await uploadFile(primaryDetails.aadhaarFile);
      if (primaryDetails.rentAgreementFile) rentAgreement = await uploadFile(primaryDetails.rentAgreementFile);

      // 2. Upload Members Images
      const membersData = await Promise.all(members.map(async (m) => {
        let mPhoto = "", mAadhaar = "";
        if (m.photoFile) mPhoto = await uploadFile(m.photoFile);
        if (m.aadhaarFile) mAadhaar = await uploadFile(m.aadhaarFile);
        return {
          name: m.name, phone: m.phone, aadhaar: m.aadhaar, relationship: m.relationship,
          photo: mPhoto, aadhaarImage: mAadhaar
        };
      }));

      // 3. Upload Vehicles Images
      const vehiclesData = await Promise.all(vehicles.map(async (v) => {
        let rc = "", img = "";
        if (v.rcFile) rc = await uploadFile(v.rcFile);
        if (v.imageFile) img = await uploadFile(v.imageFile);
        return {
          number: v.number, type: v.type, brand: v.brand, model: v.model,
          color: v.color, ownerName: v.ownerName, rc, image: img
        };
      }));

      // 4. Construct Final Payload
      const payload = {
        name: primaryDetails.name,
        email: primaryDetails.email,
        phone: primaryDetails.phone,
        password: primaryDetails.password,
        role: primaryDetails.role,
        flatNumber: primaryDetails.flatNumber,
        aadhaar: primaryDetails.aadhaar,
        rentAmount: primaryDetails.rentAmount ? Number(primaryDetails.rentAmount) : undefined,
        moveInDate: primaryDetails.moveInDate || undefined,
        rentAgreement,
        photo,
        aadhaarImage,
        members: membersData,
        vehicles: vehiclesData
      };

      const res = await api.post("/auth/register", payload);
      if (res.data.success) {
        setSuccess(true);
        toast.success("Registration successful!");
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (success) {
    return (
      <div className="relative min-h-screen overflow-hidden bg-background">
        <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-6 text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-primary/10 text-primary mb-6">
            <Building2 className="size-8" />
          </span>
          <h1 className="font-display text-2xl font-bold mb-3">Registration Successful</h1>
          <p className="text-muted-foreground mb-8">
            Your account has been created and is pending approval from the society administrator. 
            You will be notified once activated.
          </p>
          <Button asChild size="lg" className="rounded-xl w-full">
            <Link to="/login">Return to Login</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-background pb-20">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-24 -left-20 size-72 rounded-full bg-primary/15 blur-3xl animate-float-slow" />
        <div className="absolute right-0 bottom-0 size-80 rounded-full bg-accent/20 blur-3xl animate-float-slow" />
      </div>

      <div className="mx-auto flex min-h-screen max-w-3xl flex-col px-4 py-6">
        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
          <ArrowLeft className="size-4" /> Back to home
        </Link>

        <div className="flex items-center gap-3 mb-8">
          <span className="grid size-12 place-items-center rounded-2xl gradient-brand text-primary-foreground">
            <Building2 className="size-6" />
          </span>
          <div>
            <h1 className="font-display text-xl font-semibold">Comprehensive Registration</h1>
            <p className="text-xs text-muted-foreground">Join the community</p>
          </div>
        </div>

        {/* Step Indicator */}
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

        <Card className="p-4 md:p-8 md:rounded-3xl border-border/50 shadow-sm md:shadow-xl bg-card/80 backdrop-blur-xl overflow-hidden">
          <form onSubmit={submit} className="space-y-6" noValidate>
            
            {step === 0 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Full Name *</Label>
                    <Input value={primaryDetails.name} onChange={(e) => setPrimaryDetails({...primaryDetails, name: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Email *</Label>
                    <Input type="email" value={primaryDetails.email} onChange={(e) => setPrimaryDetails({...primaryDetails, email: e.target.value})} className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Phone *</Label>
                    <Input type="tel" value={primaryDetails.phone} onChange={(e) => setPrimaryDetails({...primaryDetails, phone: e.target.value})} placeholder="9876543210" className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Role *</Label>
                    <Select value={primaryDetails.role} onValueChange={(v) => setPrimaryDetails({...primaryDetails, role: v})}>
                      <SelectTrigger className="h-12 rounded-xl"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="owner">Owner</SelectItem>
                        <SelectItem value="tenant">Tenant</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Password *</Label>
                    <div className="relative">
                      <Input type={showPwd ? "text" : "password"} value={primaryDetails.password} onChange={(e) => setPrimaryDetails({...primaryDetails, password: e.target.value})} className="h-12 rounded-xl pr-11" />
                      <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground">
                        {showPwd ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Flat Number *</Label>
                    <Input value={primaryDetails.flatNumber} onChange={(e) => setPrimaryDetails({...primaryDetails, flatNumber: e.target.value.toUpperCase()})} placeholder="e.g. B3-1006" className="h-12 rounded-xl" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Aadhaar Number</Label>
                    <Input value={primaryDetails.aadhaar} onChange={(e) => setPrimaryDetails({...primaryDetails, aadhaar: e.target.value})} placeholder="12 digit Aadhaar" className="h-12 rounded-xl" />
                  </div>
                  {primaryDetails.role === "tenant" && (
                    <>
                      <div className="space-y-1.5">
                        <Label>Move-in Date</Label>
                        <Input type="date" value={primaryDetails.moveInDate} onChange={(e) => setPrimaryDetails({...primaryDetails, moveInDate: e.target.value})} className="h-12 rounded-xl" />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Rent Amount (₹)</Label>
                        <Input type="number" value={primaryDetails.rentAmount} onChange={(e) => setPrimaryDetails({...primaryDetails, rentAmount: e.target.value})} className="h-12 rounded-xl" />
                      </div>
                    </>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                  <UploadDropzone 
                    label="Profile Photo"
                    accept="image/*"
                    file={primaryDetails.photoFile}
                    onChange={(e) => setPrimaryDetails({...primaryDetails, photoFile: e.target.files?.[0] || null})}
                  />
                  <UploadDropzone 
                    label="Aadhaar Card Image (or Ownership proof)"
                    accept="image/*,.pdf"
                    file={primaryDetails.aadhaarFile}
                    onChange={(e) => setPrimaryDetails({...primaryDetails, aadhaarFile: e.target.files?.[0] || null})}
                  />
                  {primaryDetails.role === "tenant" && (
                    <UploadDropzone 
                      label="Rent Agreement Document"
                      accept="image/*,.pdf"
                      className="md:col-span-2"
                      file={primaryDetails.rentAgreementFile}
                      onChange={(e) => setPrimaryDetails({...primaryDetails, rentAgreementFile: e.target.files?.[0] || null})}
                    />
                  )}
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold text-lg">Family Members</h3>
                  <Button type="button" variant="outline" size="sm" onClick={addMember} className="rounded-xl">
                    <Plus className="size-4 mr-1" /> Add Member
                  </Button>
                </div>
                
                {members.length === 0 ? (
                  <p className="text-muted-foreground text-sm text-center py-4">No family members added. Click the button above to add one.</p>
                ) : (
                  <div className="space-y-6">
                    {members.map((m, i) => (
                      <Card key={i} className="p-4 relative">
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeMember(i)} className="absolute top-2 right-2 text-destructive">
                          <Trash2 className="size-4" />
                        </Button>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                          <div className="space-y-1.5">
                            <Label>Name</Label>
                            <Input value={m.name} onChange={(e) => updateMember(i, "name", e.target.value)} />
                          </div>
                          <div className="space-y-1.5">
                            <Label>Relationship</Label>
                            <Input value={m.relationship} onChange={(e) => updateMember(i, "relationship", e.target.value)} placeholder="e.g. Spouse, Son" />
                          </div>
                          <div className="space-y-1.5">
                            <Label>Phone</Label>
                            <Input value={m.phone} onChange={(e) => updateMember(i, "phone", e.target.value)} placeholder="9876543210" />
                          </div>
                          <div className="space-y-1.5">
                            <Label>Aadhaar Number</Label>
                            <Input value={m.aadhaar} onChange={(e) => updateMember(i, "aadhaar", e.target.value)} placeholder="12 digit Aadhaar" />
                          </div>
                          <UploadDropzone 
                            label="Photo"
                            accept="image/*"
                            file={m.photoFile}
                            onChange={(e) => updateMember(i, "photoFile", e.target.files?.[0])}
                          />
                          <UploadDropzone 
                            label="Aadhaar Image"
                            accept="image/*,.pdf"
                            file={m.aadhaarFile}
                            onChange={(e) => updateMember(i, "aadhaarFile", e.target.files?.[0])}
                          />
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold text-lg">Vehicles</h3>
                  <Button type="button" variant="outline" size="sm" onClick={addVehicle} className="rounded-xl">
                    <Plus className="size-4 mr-1" /> Add Vehicle
                  </Button>
                </div>
                
                {vehicles.length === 0 ? (
                  <p className="text-muted-foreground text-sm text-center py-4">No vehicles added.</p>
                ) : (
                  <div className="space-y-6">
                    {vehicles.map((v, i) => (
                      <Card key={i} className="p-4 relative">
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeVehicle(i)} className="absolute top-2 right-2 text-destructive">
                          <Trash2 className="size-4" />
                        </Button>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                          <div className="space-y-1.5">
                            <Label>Vehicle Number</Label>
                            <Input value={v.number} onChange={(e) => updateVehicle(i, "number", e.target.value)} placeholder="MH 12 AB 1234" />
                          </div>
                          <div className="space-y-1.5">
                            <Label>Owner Name</Label>
                            <Input value={v.ownerName} onChange={(e) => updateVehicle(i, "ownerName", e.target.value)} />
                          </div>
                          <div className="space-y-1.5">
                            <Label>Type</Label>
                            <Select value={v.type} onValueChange={(val) => updateVehicle(i, "type", val)}>
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Car">Car (4 Wheeler)</SelectItem>
                                <SelectItem value="Bike">Bike (2 Wheeler)</SelectItem>
                                <SelectItem value="Scooter">Scooter (2 Wheeler)</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-1.5">
                            <Label>Brand & Model</Label>
                            <div className="flex gap-2">
                              <Input value={v.brand} onChange={(e) => updateVehicle(i, "brand", e.target.value)} placeholder="Brand" />
                              <Input value={v.model} onChange={(e) => updateVehicle(i, "model", e.target.value)} placeholder="Model" />
                            </div>
                          </div>
                          <div className="space-y-1.5">
                            <Label>Color</Label>
                            <Input value={v.color} onChange={(e) => updateVehicle(i, "color", e.target.value)} />
                          </div>
                          <UploadDropzone 
                            label="Vehicle Photo"
                            accept="image/*"
                            file={v.imageFile}
                            onChange={(e) => updateVehicle(i, "imageFile", e.target.files?.[0])}
                          />
                          <UploadDropzone 
                            label="RC Copy"
                            accept="image/*,.pdf"
                            className="md:col-span-2"
                            file={v.rcFile}
                            onChange={(e) => updateVehicle(i, "rcFile", e.target.files?.[0])}
                          />
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex gap-4 pt-4 border-t">
              {step > 0 && (
                <Button type="button" variant="outline" onClick={() => setStep(step - 1)} className="h-12 rounded-xl flex-1 max-w-[120px]">
                  Back
                </Button>
              )}
              <Button type="submit" className="h-12 flex-1 rounded-xl" disabled={busy}>
                {busy && <Loader2 className="size-4 animate-spin mr-2" />}
                {step < STEPS.length - 1 ? (
                  <>Continue <ChevronRight className="size-4 ml-1" /></>
                ) : (
                  <>{busy ? "Submitting..." : "Complete Registration"}</>
                )}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
