import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Building2, ShieldCheck, Car, FileText, Ticket, MessagesSquare, Users, Settings2,
  ArrowRight, Fingerprint, ScanSearch, Lock, BadgeCheck, Database, Phone, Mail, MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Anupam Apartment — Smart. Secure. Connected." },
      {
        name: "description",
        content:
          "Anupam Apartment brings resident management, visitor security, vehicles, documents, complaints and community chat into one premium society platform.",
      },
      { property: "og:title", content: "Anupam Apartment — Smart. Secure. Connected." },
      {
        property: "og:description",
        content:
          "Secure resident and visitor management, vehicle verification, digital documents and complaint tracking for Anupam Apartment.",
      },
    ],
  }),
  component: Landing,
});

const FEATURES = [
  { icon: Users, title: "Secure Resident Management", text: "Owners, tenants and family members with verified records and full history." },
  { icon: ShieldCheck, title: "Smart Security", text: "Guards verify any resident, vehicle or flat in seconds from the gate." },
  { icon: Car, title: "Vehicle Management", text: "Central registry of every car, bike and scooter mapped to a flat." },
  { icon: FileText, title: "Digital Documents", text: "Aadhaar, agreements, ownership proofs and RC copies, safely masked." },
  { icon: Ticket, title: "Complaint Management", text: "Raise, assign, track and resolve society tickets with a clear timeline." },
  { icon: MessagesSquare, title: "Community Chat", text: "Owner, tenant and administrative channels in one messaging space." },
  { icon: Building2, title: "Owner & Tenant Management", text: "Rent agreements, move-in and move-out records preserved forever." },
  { icon: Settings2, title: "Society Administration", text: "Flats, staff, permissions and analytics from a single dashboard." },
];

const SECURITY = [
  { icon: BadgeCheck, title: "Resident verification", text: "Every resident is onboarded by a broker and verified by the owner." },
  { icon: Fingerprint, title: "Aadhaar & document records", text: "Sensitive IDs are always masked as XXXX-XXXX-1234 in the interface." },
  { icon: Lock, title: "Secure access", text: "Session-based sign in with role indicators on every screen." },
  { icon: Car, title: "Vehicle verification", text: "Match a number plate to a resident and flat before allowing entry." },
  { icon: ScanSearch, title: "Guard-assisted search", text: "Single search box across residents, vehicles and flat numbers." },
  { icon: ShieldCheck, title: "Role-based permissions", text: "Guards never see admin tools; residents never see each other's data." },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 md:px-8">
          <span className="grid size-9 place-items-center rounded-xl gradient-brand text-primary-foreground">
            <Building2 className="size-5" />
          </span>
          <div className="mr-auto">
            <p className="font-display text-sm leading-tight font-semibold">Anupam Apartment</p>
            <p className="text-[11px] text-muted-foreground">Smart. Secure. Connected.</p>
          </div>
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
            <Link to="/login">Staff Login</Link>
          </Button>
          <Button asChild size="sm" className="rounded-full">
            <Link to="/login">Login</Link>
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-32 -right-24 size-80 rounded-full bg-primary/15 blur-3xl animate-float-slow" />
          <div className="absolute top-40 -left-24 size-72 rounded-full bg-accent/25 blur-3xl animate-float-slow" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_oklch(0.95_0.02_190),transparent_60%)]" />
        </div>
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-12 pb-16 md:grid-cols-2 md:px-8 md:pt-20">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/15 px-3 py-1 text-xs font-medium text-accent-foreground">
              <Database className="size-3" /> Demo Mode — Local Storage
            </span>
            <h1 className="mt-4 font-display text-4xl leading-[1.05] font-bold md:text-6xl">
              <span className="text-gradient-brand">Anupam Apartment</span>
            </h1>
            <p className="mt-3 font-display text-lg font-semibold text-muted-foreground md:text-xl">
              Smart. Secure. Connected.
            </p>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground md:text-base">
              One platform for secure resident management, gate-side visitor and vehicle verification,
              digital documents, complaints, community communication and complete society administration —
              built mobile-first for every family, guard and administrator in the society.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full px-6">
                <Link to="/login">
                  Resident Login <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full px-6">
                <Link to="/login">Staff Login</Link>
              </Button>
            </div>
            <div className="mt-7 flex flex-wrap gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><Lock className="size-3.5 text-primary" /> Role-based access</span>
              <span className="inline-flex items-center gap-1.5"><Fingerprint className="size-3.5 text-primary" /> Masked Aadhaar</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="size-3.5 text-primary" /> Verified residents</span>
            </div>
          </div>

          <div className="relative">
            <div className="mx-auto w-full max-w-sm rounded-[2rem] border border-border bg-card p-4 shadow-[var(--shadow-lift)]">
              <div className="rounded-3xl gradient-brand p-5 text-primary-foreground">
                <p className="text-xs opacity-80">Good evening, Guard</p>
                <p className="font-display text-lg font-semibold">Main Gate · Tower A</p>
                <div className="mt-4 rounded-2xl bg-white/15 px-4 py-3 text-sm backdrop-blur">
                  Search resident, vehicle or flat…
                </div>
              </div>
              <div className="mt-4 space-y-3">
                {[
                  ["Rahul Sharma", "A-204 · Tenant", "Active"],
                  ["RJ14AB1234", "Honda City · A-204", "Verified"],
                  ["Meena Agarwal", "A-204 · Owner", "Active"],
                ].map(([a, b, c]) => (
                  <div key={a} className="flex items-center gap-3 rounded-2xl border border-border bg-background p-3">
                    <span className="grid size-9 place-items-center rounded-full bg-primary/10 font-display text-xs font-semibold text-primary">
                      {a!.slice(0, 2)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{a}</p>
                      <p className="truncate text-[11px] text-muted-foreground">{b}</p>
                    </div>
                    <span className="rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-medium text-success">{c}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-14 md:px-8">
        <h2 className="font-display text-2xl font-semibold md:text-3xl">Everything a society needs</h2>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          Designed for Indian apartment complexes — from the guard at the gate to the managing committee.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <Card key={f.title} className="gap-2 border-border/70 p-5 transition-shadow hover:shadow-[var(--shadow-lift)]">
              <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                <f.icon className="size-5" />
              </span>
              <h3 className="mt-2 font-display text-sm font-semibold">{f.title}</h3>
              <p className="text-xs leading-relaxed text-muted-foreground">{f.text}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Security */}
      <section className="bg-sidebar py-16 text-sidebar-foreground">
        <div className="mx-auto max-w-6xl px-4 md:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sidebar-accent px-3 py-1 text-xs font-medium">
            <ShieldCheck className="size-3.5" /> Security first
          </span>
          <h2 className="mt-4 font-display text-2xl font-semibold md:text-3xl">
            Resident information stays protected
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SECURITY.map((s) => (
              <div key={s.title} className="rounded-2xl border border-sidebar-border bg-sidebar-accent/40 p-5">
                <s.icon className="size-5 text-sidebar-primary" />
                <h3 className="mt-3 font-display text-sm font-semibold">{s.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-sidebar-foreground/70">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Community */}
      <section className="mx-auto max-w-6xl px-4 py-16 md:px-8">
        <div className="grid items-center gap-8 md:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-semibold md:text-3xl">One society, one platform</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Owners, tenants, guards, supervisors, brokers and administrators each get a workspace tuned
              to their responsibilities — and they all work off the same trusted resident records. Brokers
              onboard new families, owners verify them, guards confirm them at the gate, supervisors run
              day-to-day operations, and admins see everything.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {["Owners", "Tenants", "Guards", "Supervisors", "Brokers", "Administrators"].map((r) => (
              <div key={r} className="rounded-2xl border border-border bg-card p-4 text-sm font-medium shadow-[var(--shadow-soft)]">
                {r}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-16 md:px-8">
        <div className="rounded-3xl gradient-brand px-6 py-12 text-center text-primary-foreground">
          <h2 className="font-display text-2xl font-semibold md:text-3xl">Welcome to Anupam Apartment</h2>
          <p className="mx-auto mt-2 max-w-md text-sm opacity-85">
            Sign in with a demo account to explore each role, or reach out to the management office.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" variant="secondary" className="rounded-full px-6">
              <Link to="/login">Login</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full border-white/40 bg-transparent px-6 text-primary-foreground hover:bg-white/15">
              <Link to="/login">Resident Registration</Link>
            </Button>
            <Button asChild size="lg" variant="ghost" className="rounded-full px-6 text-primary-foreground hover:bg-white/15">
              <Link to="/login">Contact Management</Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-3 md:px-8">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl gradient-brand text-primary-foreground">
                <Building2 className="size-5" />
              </span>
              <p className="font-display text-sm font-semibold">Anupam Apartment</p>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              A residential society of 32 flats across four towers, managed digitally for safer and
              simpler community living.
            </p>
          </div>
          <div>
            <h3 className="font-display text-sm font-semibold">Quick links</h3>
            <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
              <li><Link to="/login" className="hover:text-primary">Login</Link></li>
              <li><Link to="/login" className="hover:text-primary">Resident Registration</Link></li>
              <li><Link to="/login" className="hover:text-primary">Contact</Link></li>
              <li><Link to="/login" className="hover:text-primary">Privacy</Link></li>
              <li><Link to="/login" className="hover:text-primary">Terms</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-display text-sm font-semibold">Society office</h3>
            <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
              <li className="flex items-center gap-2"><MapPin className="size-3.5" /> Vaishali Nagar, Jaipur 302021</li>
              <li className="flex items-center gap-2"><Phone className="size-3.5" /> +91 98290 00000</li>
              <li className="flex items-center gap-2"><Mail className="size-3.5" /> office@anupamapartment.com</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border px-4 py-4 text-center text-[11px] text-muted-foreground">
          © {new Date().getFullYear()} Anupam Apartment · Prototype running on local storage
        </div>
      </footer>
    </div>
  );
}
