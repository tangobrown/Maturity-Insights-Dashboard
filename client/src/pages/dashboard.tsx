import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { OverviewView } from "@/components/overview-view";
import { PillarView } from "@/components/pillar-view";
import type { DashboardData } from "@shared/schema";
import { AlertTriangle, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import logoSrc from "@assets/PIM-PAM_Logo_Transparent_1772526432809.png";

function downloadCSV(data: DashboardData) {
  const rows: string[][] = [];
  rows.push(["Pillar", "Indicator", "Georgia", "Kosovo", "Serbia"]);
  data.pillars.forEach((pillar) => {
    pillar.indicators.forEach((ind) => {
      rows.push([
        pillar.name,
        ind.indicatorName,
        ind.countries.georgia.maturity,
        ind.countries.kosovo.maturity,
        ind.countries.serbia.maturity,
      ]);
    });
  });
  const csvContent = rows.map((r) => r.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "pag_fa_data.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export default function Dashboard() {
  const [selectedPillar, setSelectedPillar] = useState<string>("overview");
  const [showFullIntro, setShowFullIntro] = useState(false);

  const { data, isLoading, error } = useQuery<DashboardData>({
    queryKey: ["/api/dashboard"],
  });

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-3">
          <AlertTriangle className="h-12 w-12 text-destructive mx-auto" />
          <h2 className="text-lg font-semibold">Unable to Load Data</h2>
          <p className="text-sm text-muted-foreground max-w-md">
            There was an issue fetching the governance data. Please try
            refreshing the page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 z-50" style={{ backgroundColor: "#1C2027" }}>
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 h-16">
            <div
              className="flex items-center gap-3 cursor-pointer"
              onClick={() => {
                setSelectedPillar("overview");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              data-testid="link-logo-home"
            >
              <img
                src={logoSrc}
                alt="PIM-PAM Logo"
                className="h-10 w-auto"
                data-testid="img-logo"
              />
              <div className="leading-tight">
                <h1 className="text-lg font-bold tracking-tight text-white">
                  Public Asset Governance
                </h1>
                <p className="text-xs text-gray-400 hidden sm:block -mt-0.5">
                  Functional Analysis
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-400 hidden sm:block">Select Pillar:</span>
              <Select
                value={selectedPillar}
                onValueChange={(value) => {
                  setSelectedPillar(value);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
              >
                <SelectTrigger
                  className="w-[280px] bg-white/10 border-white/20 text-white"
                  data-testid="select-pillar-filter"
                >
                  <SelectValue placeholder="Select a view" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="overview" data-testid="option-overview">
                    Overview
                  </SelectItem>
                  {data?.pillars.map((pillar) => (
                    <SelectItem
                      key={pillar.number}
                      value={pillar.number}
                      data-testid={`option-pillar-${pillar.number}`}
                    >
                      {pillar.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {isLoading ? (
          <LoadingSkeleton />
        ) : data ? (
          <>
            {selectedPillar === "overview" ? (
              <>
                <div className="mb-6 grid grid-cols-4 gap-6">
                  <div className="col-span-3">
                    <h2 className="text-xl font-bold">Overview</h2>
                    <div className="text-sm leading-relaxed mt-2" style={{ color: "#1C2027" }}>
                      <p>
                        The PAG-FA (Public Asset Governance Functional Analysis) presents a more detailed benchmarking exercise based on the nine benchmarking questions in InfraGov 2.0 framework. The PAG-FA maturity benchmarking indicators are organized around five pillars and 3 cross-cutting areas.{" "}
                        {!showFullIntro && (
                          <button
                            className="font-medium cursor-pointer hover:underline"
                            style={{ color: "#4345AA" }}
                            onClick={() => setShowFullIntro(true)}
                            data-testid="button-read-more"
                          >
                            Read more
                          </button>
                        )}
                      </p>
                      {showFullIntro && (
                        <div className="space-y-4 mt-3">
                          <p className="font-semibold" style={{ color: "#1C2027" }}>Indicators are based on 4 maturity levels:</p>
                          <div className="grid grid-cols-4 gap-4">
                            <div className="flex flex-col items-center text-center gap-2">
                              <div className="w-full rounded-lg py-3 px-2 flex items-center justify-center font-semibold text-sm" style={{ backgroundColor: "#d73a3a20", color: "#d73a3a", border: "1px solid #d73a3a40" }}>
                                Incipient
                              </div>
                              <p className="text-xs" style={{ color: "#1C2027" }}>No or minimal frameworks, policies, or practices are in place.</p>
                            </div>
                            <div className="flex flex-col items-center text-center gap-2">
                              <div className="w-full rounded-lg py-3 px-2 flex items-center justify-center font-semibold text-sm" style={{ backgroundColor: "#f6cc5520", color: "#8a7020", border: "1px solid #f6cc5540" }}>
                                Nascent
                              </div>
                              <p className="text-xs" style={{ color: "#1C2027" }}>Basic frameworks exist but are incomplete or inconsistently applied.</p>
                            </div>
                            <div className="flex flex-col items-center text-center gap-2">
                              <div className="w-full rounded-lg py-3 px-2 flex items-center justify-center font-semibold text-sm" style={{ backgroundColor: "#3675b720", color: "#3675b7", border: "1px solid #3675b740" }}>
                                Emerging
                              </div>
                              <p className="text-xs" style={{ color: "#1C2027" }}>Functional frameworks are in place and increasingly applied in practice.</p>
                            </div>
                            <div className="flex flex-col items-center text-center gap-2">
                              <div className="w-full rounded-lg py-3 px-2 flex items-center justify-center font-semibold text-sm" style={{ backgroundColor: "#37b37f20", color: "#37b37f", border: "1px solid #37b37f40" }}>
                                Advanced
                              </div>
                              <p className="text-xs" style={{ color: "#1C2027" }}>Comprehensive and well-functioning frameworks are fully embedded in practice.</p>
                            </div>
                          </div>
                          <p>The PAG-FA benchmarks are not intended to establish cross-country rankings, but rather to provide a baseline and orient countries on their current positions on PAG policies and practices. Applications of a PAG-FA usually produce an analytical report for one country, whose depth and specific focus can depend on the current client engagement.</p>
                          <p>The application allows for the capture of a summary of key country information, as well as documentation, internet references, and relevant consolidated information folders. Teams are encouraged to use this application to provide systematic documentation of their maturity benchmarking exercises and the summary overview of current indicated maturities.{" "}
                            <button
                              className="font-medium cursor-pointer hover:underline"
                              style={{ color: "#4345AA" }}
                              onClick={() => setShowFullIntro(false)}
                              data-testid="button-read-less"
                            >
                              Show less
                            </button>
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="col-span-1 flex items-start justify-end">
                    <Button
                      onClick={() => downloadCSV(data)}
                      className="gap-2"
                      style={{ backgroundColor: "#4345AA" }}
                      data-testid="button-download-csv"
                    >
                      <Download className="h-4 w-4" />
                      Download CSV
                    </Button>
                  </div>
                </div>
                <OverviewView data={data} onPillarSelect={setSelectedPillar} />
              </>
            ) : (
              (() => {
                const pillar = data.pillars.find(
                  (p) => p.number === selectedPillar
                );
                if (!pillar) return null;
                return (
                  <>
                    <div className="mb-6">
                      <button
                        className="text-sm font-medium cursor-pointer hover:underline mb-2"
                        style={{ color: "#4345AA" }}
                        onClick={() => setSelectedPillar("overview")}
                        data-testid="link-back-overview"
                      >
                        ← Back to overview
                      </button>
                      <h2 className="text-xl font-bold">{pillar.name}</h2>
                      <p className="text-sm text-muted-foreground mt-1">
                        {pillar.indicators.length} indicators assessed across 3
                        countries
                      </p>
                    </div>
                    <PillarView pillar={pillar} />
                  </>
                );
              })()
            )}
          </>
        ) : null}
      </main>

      <footer style={{ backgroundColor: "#1C2027", padding: "50px 0" }}>
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm" style={{ color: "#ffffff" }}>
            Brought to you by{" "}
            <a
              href="https://pim-pam.net"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:opacity-80"
              style={{ color: "#ffffff" }}
              data-testid="link-pim-pam"
            >
              PIM-PAM.net
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="h-7 w-48 mb-2" />
        <Skeleton className="h-4 w-96" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-md" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Skeleton className="h-96 rounded-md" />
        <Skeleton className="h-96 rounded-md" />
      </div>
      <Skeleton className="h-64 rounded-md" />
    </div>
  );
}
