import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Building2, ShieldCheck, Car, FileText, Ticket, MessagesSquare, Users, Settings2,
  ArrowRight, Fingerprint, ScanSearch, Lock, BadgeCheck, Database, Phone, Mail, MapPin,
  Camera, Wrench, Zap, UserCog
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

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

function Typewriter({ words }: { words: string[] }) {
  const [index, setIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [blink, setBlink] = useState(true);

  useEffect(() => {
    if (subIndex === words[index].length + 1 && !isDeleting) {
      setTimeout(() => setIsDeleting(true), 2000);
      return;
    }

    if (subIndex === 0 && isDeleting) {
      setIsDeleting(false);
      setIndex((prev) => (prev + 1) % words.length);
      return;
    }

    const timeout = setTimeout(() => {
      setSubIndex((prev) => prev + (isDeleting ? -1 : 1));
    }, Math.max(isDeleting ? 50 : 100, parseInt((Math.random() * 150).toString())));

    return () => clearTimeout(timeout);
  }, [subIndex, index, isDeleting, words]);

  useEffect(() => {
    const timeout2 = setInterval(() => {
      setBlink((prev) => !prev);
    }, 500);
    return () => clearInterval(timeout2);
  }, []);

  return (
    <>
      {words[index].substring(0, subIndex)}
      <span className={`${blink ? "opacity-100" : "opacity-0"} transition-opacity duration-100`}>|</span>
    </>
  );
}

function HeroImageCarousel() {
  const images = [
    "/images/building-1.png",
    "/images/building-2.png",
    "/images/building-3.png",
    "/images/building-4.png",
  ];
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [images.length]);

  return (
    <div className="relative mx-auto w-full max-w-sm rounded-[2rem] border border-border bg-card p-2 shadow-[var(--shadow-lift)] animate-float-slow">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-3xl">
        {images.map((src, idx) => (
          <img
            key={src}
            src={src}
            alt={`Hero View ${idx + 1}`}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
              idx === currentIndex ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
      </div>
    </div>
  );
}

function Landing() {
  const { t, i18n } = useTranslation();
  const [showLanguageDialog, setShowLanguageDialog] = useState(false);

  useEffect(() => {
    const isLanguageSelected = window.localStorage.getItem("anupam_language_selected");
    if (!isLanguageSelected) {
      setShowLanguageDialog(true);
    }
  }, []);

  const selectLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
    window.localStorage.setItem("anupam_language_selected", "true");
    setShowLanguageDialog(false);
  };

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === "hi" ? "en" : "hi");
    window.localStorage.setItem("anupam_language_selected", "true");
  };

  return (
    <div className="min-h-screen bg-background">
      <Dialog open={showLanguageDialog} onOpenChange={setShowLanguageDialog}>
        <DialogContent className="max-w-sm rounded-2xl sm:rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-center font-display text-2xl">Choose Language</DialogTitle>
            <DialogDescription className="text-center">
              कृपया अपनी भाषा चुनें / Please select your language
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 pt-4">
            <Button
              size="lg"
              variant="outline"
              className="h-16 rounded-xl text-lg font-medium hover:bg-primary/5 hover:text-primary hover:border-primary/50"
              onClick={() => selectLanguage("en")}
            >
              English
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="h-16 rounded-xl text-lg font-medium font-display hover:bg-primary/5 hover:text-primary hover:border-primary/50"
              onClick={() => selectLanguage("hi")}
            >
              हिन्दी
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 md:px-8">
          <span className="grid size-9 place-items-center rounded-xl gradient-brand text-primary-foreground">
            <Building2 className="size-5" />
          </span>
          <div className="mr-auto">
            <p className="font-display text-sm leading-tight font-semibold">{t("landing.title")}</p>
            <p className="text-[11px] text-muted-foreground">{t("landing.subtitle")}</p>
          </div>
          <Button variant="outline" size="sm" onClick={toggleLanguage} className="rounded-full hidden sm:inline-flex text-xs h-8">
            {t("common.toggleLanguage")}
          </Button>
          <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
            <Link to="/login">{t("landing.staffLogin")}</Link>
          </Button>
          <Button asChild size="sm" className="rounded-full">
            <Link to="/login">{t("landing.login")}</Link>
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

            <h1 className="mt-4 font-display text-4xl leading-[1.3] font-bold md:text-6xl min-h-[140px] md:min-h-[200px] pt-4 pb-2">
              <span className="text-gradient-brand inline-block whitespace-pre-line">
                <Typewriter words={[`${t("landing.heroTitle1")}\n${t("landing.heroTitle2")}`]} />
              </span>
            </h1>
            <p className="mt-3 font-display text-lg font-semibold text-muted-foreground md:text-xl">
              {t("landing.heroSubtitle")}
            </p>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground md:text-base">
              {t("landing.heroDesc")}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full px-6">
                <Link to="/login">
                  {t("landing.residentLogin")} <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full px-6">
                <Link to="/login">{t("landing.staffLogin")}</Link>
              </Button>
            </div>
            <div className="mt-7 flex flex-wrap gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><Lock className="size-3.5 text-primary" /> {t("landing.roleAccess")}</span>
              <span className="inline-flex items-center gap-1.5"><Fingerprint className="size-3.5 text-primary" /> {t("landing.maskedAadhaar")}</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="size-3.5 text-primary" /> {t("landing.verifiedResidents")}</span>
            </div>
          </div>

          <div className="relative flex justify-center">
            <HeroImageCarousel />
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="mx-auto max-w-6xl px-4 py-8 md:px-8">
        <div className="flex flex-col items-center text-center mb-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary mb-3">
            <Camera className="size-3.5" /> {t("landing.galleryTitle")}
          </span>
          <h2 className="font-display text-3xl font-bold md:text-4xl">{t("landing.galleryHeading")}</h2>
          <p className="mt-3 max-w-xl text-sm text-muted-foreground md:text-base">
            {t("landing.galleryDesc")}
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 auto-rows-[220px] md:auto-rows-[280px]">
          <div className="md:col-span-2 md:row-span-2 rounded-[2rem] overflow-hidden relative group shadow-xl">
            <img src="/images/building-1.png" alt="Building view 1" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 bg-muted" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="absolute bottom-6 left-6 right-6 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 text-white">
              <p className="font-display font-semibold text-lg">Main Towers</p>
              <p className="text-sm text-white/80">Spacious and well-ventilated apartments</p>
            </div>
          </div>
          <div className="md:col-span-2 rounded-[2rem] overflow-hidden relative group shadow-lg">
            <img src="/images/building-2.png" alt="Building view 2" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 bg-muted" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="absolute bottom-6 left-6 right-6 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 text-white">
              <p className="font-display font-semibold text-lg">Modern Architecture</p>
            </div>
          </div>
          <div className="md:col-span-1 rounded-[2rem] overflow-hidden relative group shadow-md">
            <img src="/images/building-3.png" alt="Building view 3" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 bg-muted" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          </div>
          <div className="md:col-span-1 rounded-[2rem] overflow-hidden relative group shadow-md">
            <img src="/images/building-4.png" alt="Building view 4" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 bg-muted" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-14 md:px-8">
        <h2 className="font-display text-2xl font-semibold md:text-3xl">{t("landing.featuresTitle")}</h2>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          {t("landing.featuresDesc")}
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
            const iconIndex = i - 1;
            const Icon = FEATURES[iconIndex].icon;
            return (
              <Card key={i} className="gap-2 border-border/70 p-5 transition-shadow hover:shadow-[var(--shadow-lift)]">
                <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-2 font-display text-sm font-semibold">{t(`landing.feature${i}Title`)}</h3>
                <p className="text-xs leading-relaxed text-muted-foreground">{t(`landing.feature${i}Desc`)}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Security */}
      <section className="bg-sidebar py-16 text-sidebar-foreground">
        <div className="mx-auto max-w-6xl px-4 md:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sidebar-accent px-3 py-1 text-xs font-medium">
            <ShieldCheck className="size-3.5" /> {t("landing.securityTitle")}
          </span>
          <h2 className="mt-4 font-display text-2xl font-semibold md:text-3xl">
            {t("landing.securityHeading")}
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

      {/* Management Committee */}
      <section className="mx-auto max-w-6xl px-4 py-16 md:px-8">
        <div className="mb-10 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary mb-3">
            <Users className="size-3.5" /> {t("landing.committeeTitle")}
          </span>
          <h2 className="font-display text-2xl font-semibold md:text-3xl">{t("landing.committeeHeading")}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{t("landing.committeeDesc")}</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5">
          <Card className="col-span-full sm:col-span-2 lg:col-span-2 p-6 flex flex-col items-center text-center bg-accent/10 border-primary/20 shadow-lg">
            <div className="size-32 rounded-full overflow-hidden border-4 border-background shadow-sm mb-4">
              <img src="/images/president.png" alt="Abhishek Mishra - Society President" className="w-full h-full object-cover bg-muted" />
            </div>
            <h3 className="font-display text-xl font-bold text-foreground">Abhishek Mishra</h3>
            <p className="text-sm font-medium text-primary mt-1">Society President</p>
            <p className="text-xs text-muted-foreground mt-3 leading-relaxed">
              Leading the Anupam Apartment committee with a vision for a smarter, greener, and more connected community.
            </p>
          </Card>
          
          {[
            { name: "Rajesh Kumar", role: "Vice President" },
            { name: "Priya Sharma", role: "Secretary" },
            { name: "Amit Patel", role: "Treasurer" },
          ].map((member) => (
            <Card key={member.name} className="p-5 flex flex-col items-center text-center border-border/70 hover:shadow-[var(--shadow-soft)] transition-shadow">
              <div className="size-20 rounded-full bg-muted flex items-center justify-center font-display text-xl font-bold text-muted-foreground mb-4">
                {member.name.split(' ').map(n => n[0]).join('')}
              </div>
              <h3 className="font-display text-base font-semibold">{member.name}</h3>
              <p className="text-xs font-medium text-muted-foreground mt-1">{member.role}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Community */}
      <section className="mx-auto max-w-6xl px-4 py-16 md:px-8">
        <div className="grid items-center gap-8 md:grid-cols-2">
          <div>
            <h2 className="font-display text-2xl font-semibold md:text-3xl">{t("landing.platformTitle")}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {t("landing.platformDesc")}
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

      {/* Services & Contacts */}
      <section className="bg-sidebar py-16 text-sidebar-foreground">
        <div className="mx-auto max-w-6xl px-4 md:px-8 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sidebar-accent px-3 py-1 text-xs font-medium mb-3">
            <Phone className="size-3.5" /> {t("landing.servicesTitle")}
          </span>
          <h2 className="font-display text-2xl font-semibold md:text-3xl">{t("landing.servicesHeading")}</h2>
          <p className="mt-2 text-sm text-sidebar-foreground/70 max-w-md mx-auto">
            {t("landing.servicesDesc")}
          </p>
          
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[
              { role: "Supervisor", name: "Mukesh Sharma", phone: "+91 98765 43210", icon: UserCog },
              { role: "Electrician", name: "Raju Bhai", phone: "+91 87654 32109", icon: Zap },
              { role: "Plumber", name: "Suresh Kumar", phone: "+91 76543 21098", icon: Wrench },
            ].map((service) => (
              <div key={service.role} className="rounded-2xl border border-sidebar-border bg-sidebar-accent/40 p-6 flex flex-col items-center hover:bg-sidebar-accent transition-colors">
                <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary mb-4">
                  <service.icon className="size-6" />
                </span>
                <h3 className="font-display text-lg font-semibold">{service.role}</h3>
                <p className="text-sm font-medium mt-1">{service.name}</p>
                <div className="mt-4 w-full pt-4 border-t border-sidebar-border flex items-center justify-center gap-2">
                  <Phone className="size-4 text-primary" />
                  <span className="text-sm font-semibold">{service.phone}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Location Section */}
      <section className="mx-auto max-w-6xl px-4 py-16 md:px-8">
        <div className="mb-12 text-center">
          <Badge variant="outline" className="mb-4 bg-primary/5 text-primary border-primary/20">
            {t("landing.location", "Location")}
          </Badge>
          <h2 className="font-display text-3xl font-bold md:text-4xl">
            {t("landing.findUs", "Find Us on the Map")}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Visit us at Anupam Apartment to experience our vibrant community.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="rounded-3xl border border-border bg-card p-6 md:p-8 lg:col-span-1 shadow-sm flex flex-col justify-center">
            <h3 className="font-display text-2xl font-bold">Anupam Apartment</h3>
            <p className="text-muted-foreground text-sm font-medium mt-1 mb-4">अनुपम अपार्टमेंट</p>
            
            <div className="flex items-center gap-2 mb-6">
              <div className="flex items-center text-amber-500">
                <span className="font-bold mr-1">4.1</span>
                {Array(4).fill(0).map((_, i) => (
                  <svg key={i} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.006 5.404.434c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.434 2.082-5.005Z" clipRule="evenodd" /></svg>
                ))}
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 opacity-30"><path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.006 5.404.434c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.434 2.082-5.005Z" clipRule="evenodd" /></svg>
              </div>
              <span className="text-sm text-muted-foreground underline">(66 reviews)</span>
            </div>

            <div className="space-y-4">
              <div className="flex gap-3">
                <MapPin className="size-5 text-primary shrink-0 mt-0.5" />
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Anupam Apartment, Rana Sanga Marg, Sector 26, Pratap Nagar, Jaipur, Rajasthan 302033
                </p>
              </div>
              <div className="flex gap-3">
                <Building2 className="size-5 text-primary shrink-0" />
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Apartment building
                </p>
              </div>
              <div className="flex gap-3">
                <Phone className="size-5 text-primary shrink-0" />
                <p className="text-sm leading-relaxed text-muted-foreground">
                  090190 00965
                </p>
              </div>
            </div>

            <Button asChild className="w-full mt-8 rounded-xl h-12" variant="outline">
              <a href="https://www.google.com/maps/place/Anupam+Apartment/@26.8012587,75.8404835,17z/data=!3m1!4b1!4m6!3m5!1s0x396dc9002029c6f1:0x3f7b613a4138d2e1!8m2!3d26.8012539!4d75.8430584!16s%2Fg%2F11yd7ptzpd" target="_blank" rel="noreferrer">
                Get Directions
              </a>
            </Button>
          </div>
          
          <div className="lg:col-span-2 overflow-hidden rounded-3xl border border-border shadow-sm h-[400px] md:h-[500px]">
            <iframe
              title="Anupam Apartment Map"
              src="https://maps.google.com/maps?q=Anupam%20Apartment,%20Rana%20Sanga%20Marg,%20Sector%2026,%20Pratap%20Nagar,%20Jaipur,%20Rajasthan%20302033&t=&z=15&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16 md:px-8">
        <div className="rounded-3xl gradient-brand px-6 py-12 text-center text-primary-foreground">
          <h2 className="font-display text-2xl font-semibold md:text-3xl">{t("landing.ctaHeading")}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm opacity-85">
            {t("landing.ctaDesc")}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" variant="secondary" className="rounded-full px-6">
              <Link to="/login">{t("landing.login")}</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full border-white/40 bg-transparent px-6 text-primary-foreground hover:bg-white/15">
              <Link to="/register">{t("landing.registerResident")}</Link>
            </Button>
            <Button asChild size="lg" variant="ghost" className="rounded-full px-6 text-primary-foreground hover:bg-white/15">
              <Link to="/login">{t("landing.contactManagement")}</Link>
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
              <p className="font-display text-sm font-semibold">{t("landing.title")}</p>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              {t("landing.footerDesc")}
            </p>
          </div>
          <div>
            <h3 className="font-display text-sm font-semibold">{t("landing.quickLinks")}</h3>
            <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
              <li><Link to="/login" className="hover:text-primary">{t("landing.login")}</Link></li>
              <li><Link to="/login" className="hover:text-primary">{t("landing.registerResident")}</Link></li>
              <li><Link to="/contact" className="hover:text-primary transition-colors">Contact</Link></li>
              <li><Link to="/privacy" className="hover:text-primary transition-colors">Privacy</Link></li>
              <li><Link to="/terms" className="hover:text-primary transition-colors">Terms</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-display text-sm font-semibold">{t("landing.societyOffice")}</h3>
            <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
              <li className="flex items-start gap-2"><MapPin className="size-3.5 shrink-0 mt-0.5" /> <span>Rana Sanga Marg, Sector 26,<br/>Pratap Nagar, Jaipur 302033</span></li>
              <li className="flex items-center gap-2"><Phone className="size-3.5 shrink-0" /> 090190 00965</li>
              <li className="flex items-center gap-2"><Mail className="size-3.5 shrink-0" /> anupamapartmentofficial@gmail.com</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border px-4 py-4 text-center text-[11px] text-muted-foreground">
          {t("landing.copyright", { year: new Date().getFullYear() })}
        </div>
      </footer>
    </div>
  );
}
