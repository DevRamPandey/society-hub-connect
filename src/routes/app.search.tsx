import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, AccessDenied } from "@/components/common";
import { GlobalSearchPanel } from "@/components/guard-search";
import { useAuth, can } from "@/lib/store";

export const Route = createFileRoute("/app/search")({ component: SearchPage });

function SearchPage() {
  const { user } = useAuth();
  if (!can(user?.role, "searchVehicle")) return <AccessDenied />;
  return (
    <div className="space-y-4">
      <PageHeader title="Global search" subtitle="Residents, vehicles, flats and family members" />
      <GlobalSearchPanel large showAadhaar={user?.role === "admin" || user?.role === "supervisor"} />
    </div>
  );
}
