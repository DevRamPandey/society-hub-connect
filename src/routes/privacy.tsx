import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/privacy")({ component: PrivacyPage });

function PrivacyPage() {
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
      
      <div className="mx-auto max-w-4xl px-4 py-12 md:px-8 prose prose-slate dark:prose-invert">
        <h1 className="font-display text-3xl font-bold md:text-4xl mb-6 text-foreground">Privacy Policy</h1>
        <div className="text-muted-foreground space-y-6">
          <p>Last updated: {new Date().toLocaleDateString()}</p>
          
          <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">1. Information We Collect</h2>
          <p>Anupam Apartment Management System collects personal information necessary to manage the society efficiently. This includes, but is not limited to: names, phone numbers, email addresses, flat numbers, vehicle registration numbers, and identity documents (such as Aadhaar cards) for security verification.</p>
          
          <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">2. How We Use Information</h2>
          <p>We use the collected information to:
            <ul className="list-disc pl-6 mt-2 space-y-2">
              <li>Verify the identity of residents, staff, and visitors.</li>
              <li>Manage gate security and vehicle entry.</li>
              <li>Communicate important society notices and updates.</li>
              <li>Resolve maintenance requests and complaints.</li>
            </ul>
          </p>
          
          <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">3. Data Security and Masking</h2>
          <p>We take security seriously. Sensitive information like Aadhaar numbers are securely masked in the interface (e.g., XXXX-XXXX-1234) and are only fully accessible by authorized administrators when strictly necessary. All data transfers are encrypted.</p>
          
          <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">4. Sharing of Information</h2>
          <p>Your personal information is not sold or rented to third parties. Information may be shared with local law enforcement only if required by law or to ensure the safety of the society members.</p>
          
          <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">5. Contact Us</h2>
          <p>If you have any questions regarding this privacy policy or your personal data, please contact the society management office at <a href="mailto:anupamapartmentofficial@gmail.com" className="text-primary hover:underline">anupamapartmentofficial@gmail.com</a>.</p>
        </div>
      </div>
    </div>
  );
}
