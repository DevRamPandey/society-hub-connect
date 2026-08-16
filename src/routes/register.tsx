import { useState } from "react";
import { useTranslation } from "react-i18next";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Building2, Eye, EyeOff, Loader2, ArrowLeft } from "lucide-react";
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

function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"owner" | "tenant">("owner");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) return setError("Please enter your full name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Enter a valid email address.");
    if (phone.length < 10) return setError("Enter a valid phone number.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    
    setBusy(true);
    try {
      const res = await api.post("/auth/register", {
        name, email, phone, password, role
      });
      if (res.data.success) {
        setSuccess(true);
        toast.success("Registration successful!");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (success) {
    return (
      <div className="relative min-h-screen overflow-hidden bg-background">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-24 -left-20 size-72 rounded-full bg-primary/15 blur-3xl animate-float-slow" />
          <div className="absolute right-0 bottom-0 size-80 rounded-full bg-accent/20 blur-3xl animate-float-slow" />
        </div>
        <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-6 text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-primary/10 text-primary mb-6">
            <Building2 className="size-8" />
          </span>
          <h1 className="font-display text-2xl font-bold mb-3">Registration Successful</h1>
          <p className="text-muted-foreground mb-8">
            Your account has been created, but it requires approval from the society administrator before you can log in. 
            You will be notified once your account is activated.
          </p>
          <Button asChild size="lg" className="rounded-xl w-full">
            <Link to="/login">Return to Login</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-24 -left-20 size-72 rounded-full bg-primary/15 blur-3xl animate-float-slow" />
        <div className="absolute right-0 bottom-0 size-80 rounded-full bg-accent/20 blur-3xl animate-float-slow" />
      </div>

      <div className="mx-auto flex min-h-screen max-w-md flex-col px-4 py-6">
        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
          <ArrowLeft className="size-4" /> Back to home
        </Link>

        <div className="flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-2xl gradient-brand text-primary-foreground">
            <Building2 className="size-6" />
          </span>
          <div>
            <h1 className="font-display text-xl font-semibold">{t("auth.createAccount")}</h1>
            <p className="text-xs text-muted-foreground">{t("auth.enterDetails")}</p>
          </div>
        </div>

        <Card className="mt-6 gap-4 p-5">
          <form onSubmit={submit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="name">{t("auth.nameLabel")}</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Rahul Sharma"
                className="h-12 rounded-xl"
              />
            </div>
            
            <div className="space-y-1.5">
              <Label htmlFor="email">{t("auth.emailLabel")}</Label>
              <Input
                id="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-12 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 9876543210"
                className="h-12 rounded-xl"
              />
            </div>

            <div className="space-y-1.5">
              <Label>{t("auth.roleLabel")}</Label>
              <Select value={role} onValueChange={(v: "owner" | "tenant") => setRole(v)}>
                <SelectTrigger className="h-12 rounded-xl bg-background border-input">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="owner">{t("auth.ownerRole")}</SelectItem>
                  <SelectItem value="tenant">{t("auth.tenantRole")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">{t("auth.passwordLabel")}</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={show ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-12 rounded-xl pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground"
                >
                  {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            {error ? (
              <p className="rounded-xl border border-destructive/25 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </p>
            ) : null}

            <Button type="submit" className="h-12 w-full rounded-xl text-base" disabled={busy}>
              {busy ? <Loader2 className="size-4 animate-spin mr-2" /> : null}
              {busy ? t("auth.creatingAccount") : t("auth.register")}
            </Button>
          </form>
        </Card>
        
        <p className="mt-8 text-center text-sm text-muted-foreground">
          {t("auth.alreadyHaveAccount")}{" "}
          <Link to="/login" className="font-semibold text-primary hover:underline">
            {t("auth.login")}
          </Link>
        </p>
      </div>
    </div>
  );
}
