import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { FileText, Download, Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader, SearchBar, FilterChips, StatusBadge, EmptyState, formatDate } from "@/components/common";
import { useAuth } from "@/lib/store";
import { api } from "@/lib/api";

export const Route = createFileRoute("/app/documents")({ component: DocumentsPage });
const TABS = ["All", "Aadhaar", "Rent Agreement", "Ownership Proof"] as const;

function DocumentsPage() {
  const { user } = useAuth();
  const [docs, setDocs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [term, setTerm] = useState("");
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  
  useEffect(() => {
    api.get("/documents").then(res => {
      setDocs(res.data.data);
    }).catch(() => {
      toast.error("Failed to load documents");
    }).finally(() => {
      setLoading(false);
    });
  }, []);

  const isResident = user?.role === "owner" || user?.role === "tenant";
  const rows = docs
    .filter((d) => (isResident ? d.ownerName === user?.name : true))
    .filter((d) => tab === "All" || d.type === tab)
    .filter((d) => `${d.ownerName} ${d.flatNumber} ${d.type}`.toLowerCase().includes(term.toLowerCase()));

  return (
    <div className="space-y-4">
      <PageHeader title="Documents" subtitle="Aadhaar, agreements, ownership proofs and RC copies" />
      <p className="rounded-xl border border-warning/30 bg-warning/10 px-3 py-2 text-xs text-warning-foreground">
        Sensitive identity numbers are always masked.
      </p>
      <SearchBar value={term} onChange={setTerm} placeholder="Search documents" />
      <FilterChips options={TABS} value={tab} onChange={setTab} />
      {loading ? (
        <div className="flex justify-center py-8"><Loader2 className="animate-spin text-primary" /></div>
      ) : rows.length === 0 ? (
        <EmptyState icon={<FileText className="size-6" />} title="No documents found" description="Upload a document to keep resident records complete." actionLabel="Upload document" onAction={() => { toast.info("Uploads are simulated in demo mode"); }} />
      ) : (
        <div className="space-y-2">
          {rows.map((d) => (
            <Card key={d.id} className="flex-row items-center gap-3 p-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><FileText className="size-5" /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{d.type}</p>
                <p className="truncate text-xs text-muted-foreground">{d.ownerName} · {d.flatNumber}</p>
                <p className="text-[11px] text-muted-foreground">Uploaded {formatDate(d.uploadedAt)} · {d.fileName}</p>
              </div>
              <StatusBadge status={d.status} />
              <Button size="icon" variant="ghost" onClick={() => toast.info("Download simulated in demo mode")} aria-label="Download">
                <Download className="size-4" />
              </Button>
            </Card>
          ))}
        </div>
      )}
      <Button variant="outline" className="w-full rounded-xl" onClick={() => toast.info("Uploads are simulated in demo mode")}>
        <Upload className="size-4" /> Upload / replace document
      </Button>
    </div>
  );
}
