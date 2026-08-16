import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Building2, Eye, EyeOff, Loader2, ShieldCheck, ArrowLeft, Database } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { useAuth, DEMO_PASSWORD, ROLE_LABEL } from "@/lib/store";
import type { Role } from "@/lib/db";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — Anupam Apartment" },
      { name: "description", content: "Sign in to the Anupam Apartment society management platform as a resident, guard, broker, supervisor or administrator." },
      { property: "og:title", content: "Sign in — Anupam Apartment" },
      { property: "og:description", content: "Role-based access for owners, tenants, guards, supervisors, brokers and administrators." },
    ],
  }),
  ssr: false,
  component: LoginPage,
});

const DEMO_ACCOUNTS: { role: Role; email: string }[] = [
  { role: "admin", email: "admin@anupamapartment.com" },
  { role: "supervisor", email: "supervisor@anupamapartment.com" },
  { role: "guard", email: "guard@anupamapartment.com" },
  { role: "broker", email: "broker@anupamapartment.com" },
  { role: "owner", email: "owner@anupamapartment.com" },
  { role: "tenant", email: "tenant@anupamapartment.com" },
];

function LoginPage() {
  const { login, user, ready } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (ready && user) navigate({ to: "/app", replace: true });
  }, [ready, user, navigate]);

  useEffect(() => {
    const saved = window.localStorage.getItem("anupam_remember_email");
    if (saved) setEmail(saved);
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Enter a valid email address.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    setBusy(true);
    setTimeout(() => {
      const res = login(email, password);
      setBusy(false);
      if (!res.ok) {
        setError(res.error ?? "Unable to sign in.");
        return;
      }
      if (remember) window.localStorage.setItem("anupam_remember_email", email);
      else window.localStorage.removeItem("anupam_remember_email");
      toast.success("Welcome back to Anupam Apartment");
      navigate({ to: "/app", replace: true });
    }, 450);
  };

  const fill = (account: { role: Role; email: string }) => {
    setEmail(account.email);
    setPassword(DEMO_PASSWORD);
    setError(null);
  };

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
            <h1 className="font-display text-xl font-semibold">Anupam Apartment</h1>
            <p className="text-xs text-muted-foreground">Sign in to continue</p>
          </div>
        </div>

        <Card className="mt-6 gap-4 p-5">
          <form onSubmit={submit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@anupamapartment.com"
                className="h-12 rounded-xl"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-12 rounded-xl pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground"
                >
                  {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <Checkbox checked={remember} onCheckedChange={(v) => setRemember(Boolean(v))} /> Remember me
              </label>
              <Dialog>
                <DialogTrigger asChild>
                  <button type="button" className="text-sm font-medium text-primary">Forgot password?</button>
                </DialogTrigger>
                <DialogContent className="max-w-sm rounded-2xl">
                  <DialogHeader>
                    <DialogTitle>Reset your password</DialogTitle>
                    <DialogDescription>
                      In this demo the society office resets passwords manually. Every demo account uses the
                      password <strong>{DEMO_PASSWORD}</strong>.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <Button className="w-full" onClick={() => toast.success("Reset instructions sent (demo)")}>
                      Send reset link
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {error ? (
              <p className="rounded-xl border border-destructive/25 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </p>
            ) : null}

            <Button type="submit" className="h-12 w-full rounded-xl text-base" disabled={busy}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : null}
              {busy ? "Signing in…" : "Login"}
            </Button>
          </form>
        </Card>

        <div className="mt-6">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <ShieldCheck className="size-3.5" /> Demo accounts — tap to fill (password: {DEMO_PASSWORD})
          </p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((a) => (
              <button
                key={a.role}
                type="button"
                onClick={() => fill(a)}
                className="rounded-xl border border-border bg-card p-3 text-left transition-colors hover:border-primary/50 hover:bg-primary/5"
              >
                <p className="text-sm font-medium">{ROLE_LABEL[a.role]}</p>
                <p className="truncate text-[11px] text-muted-foreground">{a.email}</p>
              </button>
            ))}
          </div>
        </div>

        <p className="mt-auto pt-8 text-center text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1"><Database className="size-3" /> Demo Mode — data is stored in your browser only</span>
        </p>
      </div>
    </div>
  );
}
