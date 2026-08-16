import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail, MapPin, Phone, Building2, ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/contact")({ component: ContactPage });

function ContactPage() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3 md:px-8">
          <Button asChild variant="ghost" size="icon" className="shrink-0 rounded-full">
            <Link to="/"><ArrowLeft className="size-4" /></Link>
          </Button>
          <span className="grid size-9 place-items-center rounded-xl gradient-brand text-primary-foreground">
            <Building2 className="size-5" />
          </span>
          <div className="mr-auto">
            <p className="font-display text-sm leading-tight font-semibold">Anupam Apartment</p>
          </div>
        </div>
      </header>
      
      <div className="mx-auto max-w-4xl px-4 py-12 md:px-8">
        <h1 className="font-display text-3xl font-bold md:text-4xl">Contact Us</h1>
        <p className="mt-3 text-muted-foreground">Reach out to the society management office for any inquiries, suggestions, or assistance.</p>
        
        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          <Card className="p-6 border-border/70 shadow-sm hover:shadow-md transition-shadow">
            <div className="size-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-4">
              <Phone className="size-6" />
            </div>
            <h3 className="font-display text-lg font-semibold">Phone Support</h3>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">Call the society office during working hours (9 AM to 6 PM, Mon-Sat) for immediate assistance.</p>
            <p className="font-medium mt-4 text-primary">+91 98290 00000</p>
          </Card>
          
          <Card className="p-6 border-border/70 shadow-sm hover:shadow-md transition-shadow">
            <div className="size-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-4">
              <Mail className="size-6" />
            </div>
            <h3 className="font-display text-lg font-semibold">Email</h3>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">For official correspondence, document submissions, or formal requests to the management committee.</p>
            <p className="font-medium mt-4 text-primary">anupamapartmentofficial@gmail.com</p>
          </Card>
          
          <Card className="p-6 sm:col-span-2 border-border/70 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="size-12 shrink-0 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
              <MapPin className="size-6" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold">Society Office</h3>
              <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                Anupam Apartment Management Office<br />
                Vaishali Nagar, Jaipur 302021<br />
                Rajasthan, India
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
