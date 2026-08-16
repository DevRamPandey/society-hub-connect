import { createFileRoute, Link } from "@tanstack/react-router";
import { Building2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/terms")({ component: TermsPage });

function TermsPage() {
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
        <h1 className="font-display text-3xl font-bold md:text-4xl mb-6 text-foreground">Terms of Service</h1>
        <div className="text-muted-foreground space-y-6">
          <p>Last updated: {new Date().toLocaleDateString()}</p>
          
          <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">1. Acceptance of Terms</h2>
          <p>By accessing and using the Anupam Apartment Management System, you accept and agree to be bound by the terms and provisions of this agreement.</p>
          
          <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">2. User Accounts</h2>
          <p>Residents, owners, staff, and administrators must maintain the confidentiality of their login credentials. You are responsible for all activities that occur under your account.</p>
          
          <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">3. Prohibited Conduct</h2>
          <p>Users agree not to:
            <ul className="list-disc pl-6 mt-2 space-y-2">
              <li>Use the community chat for spamming, harassment, or abusive language.</li>
              <li>Submit false information regarding resident status or vehicle ownership.</li>
              <li>Attempt to bypass the role-based security access controls.</li>
            </ul>
          </p>
          
          <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">4. Society Rules and Guidelines</h2>
          <p>The use of this platform is subject to the broader rules and bylaws set forth by the Anupam Apartment Management Committee. Violation of society rules may result in the suspension of platform access privileges.</p>
          
          <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">5. Modifications to Service</h2>
          <p>The Management Committee reserves the right to modify or discontinue, temporarily or permanently, the service with or without notice to the user.</p>
        </div>
      </div>
    </div>
  );
}
