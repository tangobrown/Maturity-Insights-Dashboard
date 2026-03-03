import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MaturityBadge } from "./maturity-badge";
import { COUNTRY_COLORS, MATURITY_NUMERIC } from "@/lib/constants";
import type { DashboardData, PillarSummary } from "@shared/schema";
import { TrendingUp, Globe, BarChart3, Target } from "lucide-react";

interface OverviewViewProps {
  data: DashboardData;
  onPillarSelect?: (pillarNumber: string) => void;
}

function computePillarSummaries(data: DashboardData): PillarSummary[] {
  return data.pillars.map((pillar) => {
    const count = pillar.indicators.length || 1;
    const georgiaAvg =
      pillar.indicators.reduce(
        (sum, ind) =>
          sum + (MATURITY_NUMERIC[ind.countries.georgia.maturity] || 0),
        0
      ) / count;
    const kosovoAvg =
      pillar.indicators.reduce(
        (sum, ind) =>
          sum + (MATURITY_NUMERIC[ind.countries.kosovo.maturity] || 0),
        0
      ) / count;
    const serbiaAvg =
      pillar.indicators.reduce(
        (sum, ind) =>
          sum + (MATURITY_NUMERIC[ind.countries.serbia.maturity] || 0),
        0
      ) / count;

    return {
      pillarNumber: pillar.number,
      pillarName: pillar.name,
      georgia: parseFloat(georgiaAvg.toFixed(2)),
      kosovo: parseFloat(kosovoAvg.toFixed(2)),
      serbia: parseFloat(serbiaAvg.toFixed(2)),
      indicatorCount: count,
    };
  });
}

function getOverallAverage(
  summaries: PillarSummary[],
  country: "georgia" | "kosovo" | "serbia"
): number {
  const total = summaries.reduce((sum, s) => sum + s[country], 0);
  return parseFloat((total / summaries.length).toFixed(2));
}

function getMaturityLabel(score: number): string {
  if (score >= 3.5) return "Advanced";
  if (score >= 2.5) return "Emerging";
  if (score >= 1.5) return "Nascent";
  return "Incipient";
}

const CustomRadarTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-md p-3 shadow-md border" style={{ backgroundColor: "#ffffff", borderColor: "#e5e5e5" }}>
        <p className="font-semibold text-sm mb-1" style={{ color: "#1C2027" }}>
          {payload[0]?.payload?.pillar}
        </p>
        {payload.map((entry: any, index: number) => (
          <p key={index} className="text-xs" style={{ color: entry.color }}>
            {entry.name}: {entry.value.toFixed(2)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const CustomBarTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-md p-3 shadow-md border" style={{ backgroundColor: "#ffffff", borderColor: "#e5e5e5" }}>
        <p className="font-semibold text-sm mb-1" style={{ color: "#1C2027" }}>{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} className="text-xs" style={{ color: entry.color }}>
            {entry.name}: {entry.value.toFixed(2)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

function getOverallTotal(
  data: DashboardData,
  country: "georgia" | "kosovo" | "serbia"
): number {
  return data.pillars.reduce((sum, pillar) => {
    return sum + pillar.indicators.reduce((iSum, ind) => {
      return iSum + (MATURITY_NUMERIC[ind.countries[country].maturity] || 0);
    }, 0);
  }, 0);
}

export function OverviewView({ data, onPillarSelect }: OverviewViewProps) {
  const [scoreMode, setScoreMode] = useState<"average" | "total">("average");
  const [pillarChartMode, setPillarChartMode] = useState<"average" | "total">("average");
  const summaries = computePillarSummaries(data);

  const radarData = summaries.map((s) => ({
    pillar: s.pillarName.length > 20 ? s.pillarName.substring(0, 18) + "..." : s.pillarName,
    fullName: s.pillarName,
    Georgia: s.georgia,
    Kosovo: s.kosovo,
    Serbia: s.serbia,
  }));

  const georgiaOverall = getOverallAverage(summaries, "georgia");
  const kosovoOverall = getOverallAverage(summaries, "kosovo");
  const serbiaOverall = getOverallAverage(summaries, "serbia");

  const totalIndicators = data.pillars.reduce(
    (sum, p) => sum + p.indicators.length,
    0
  );

  const countryCards = [
    {
      name: "Georgia",
      score: georgiaOverall,
      color: COUNTRY_COLORS.Georgia,
      icon: Globe,
    },
    {
      name: "Kosovo",
      score: kosovoOverall,
      color: COUNTRY_COLORS.Kosovo,
      icon: Globe,
    },
    {
      name: "Serbia",
      score: serbiaOverall,
      color: COUNTRY_COLORS.Serbia,
      icon: Globe,
    },
  ];

  const maturityDistribution = data.pillars.flatMap((p) =>
    p.indicators.flatMap((ind) => [
      { country: "Georgia", maturity: ind.countries.georgia.maturity },
      { country: "Kosovo", maturity: ind.countries.kosovo.maturity },
      { country: "Serbia", maturity: ind.countries.serbia.maturity },
    ])
  );

  const distributionData = ["Georgia", "Kosovo", "Serbia"].map((country) => {
    const countryData = maturityDistribution.filter(
      (d) => d.country === country
    );
    return {
      country,
      Advanced: countryData.filter((d) => d.maturity === "Advanced").length,
      Emerging: countryData.filter(
        (d) => d.maturity === "Emerging" || d.maturity === "Intermediate"
      ).length,
      Nascent: countryData.filter((d) => d.maturity === "Nascent").length,
      Incipient: countryData.filter((d) => d.maturity === "Incipient").length,
    };
  });

  return (
    <div className="space-y-6">
      <Card data-testid="card-overview-intro">
        <CardContent className="pt-6">
          <div className="space-y-3 text-sm leading-relaxed" style={{ color: "#1C2027" }}>
            <p>The PAG-FA (Public Asset Governance Functional Analysis) presents a more detailed benchmarking exercise based on the nine benchmarking questions in InfraGov 2.0 framework. The PAG-FA maturity benchmarking indicators are organized around five pillars and 3 cross-cutting areas.</p>
            <p>The PAG-FA benchmarks are not intended to establish cross-country rankings, but rather to provide a baseline and orient countries on their current positions on PAG policies and practices. Applications of a PAG-FA usually produce an analytical report for one country, whose depth and specific focus can depend on the current client engagement.</p>
            <p>The application allows for the capture of a summary of key country information, as well as documentation, internet references, and relevant consolidated information folders. Teams are encouraged to use this application to provide systematic documentation of their maturity benchmarking exercises and the summary overview of current indicated maturities.</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {countryCards.map((c) => (
          <Card key={c.name} data-testid={`card-country-${c.name.toLowerCase()}`}>
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {c.name}
              </CardTitle>
              <c.icon className="h-4 w-4" style={{ color: "#4345AA" }} />
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span
                  className="text-3xl font-bold"
                  style={{ color: "#4345AA" }}
                >
                  {c.score.toFixed(2)}
                </span>
                <span className="text-sm text-muted-foreground">/ 4.00</span>
              </div>
              <div className="mt-2">
                <MaturityBadge level={getMaturityLabel(c.score)} size="sm" />
              </div>
            </CardContent>
          </Card>
        ))}
        <Card data-testid="card-total-indicators">
          <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Indicators
            </CardTitle>
            <Target className="h-4 w-4" style={{ color: "#4345AA" }} />
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold" style={{ color: "#4345AA" }}>
                {totalIndicators}
              </span>
              <span className="text-sm text-muted-foreground">
                across {data.pillars.length} pillars
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-radar-chart">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg font-semibold">
              <TrendingUp className="h-4 w-4" style={{ color: "#4345AA" }} />
              Maturity Comparison by Pillar
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={380}>
              <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis
                  dataKey="pillar"
                  tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 4]}
                  tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                  tickCount={5}
                />
                <Radar
                  name="Georgia"
                  dataKey="Georgia"
                  stroke={COUNTRY_COLORS.Georgia}
                  fill={COUNTRY_COLORS.Georgia}
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
                <Radar
                  name="Kosovo"
                  dataKey="Kosovo"
                  stroke={COUNTRY_COLORS.Kosovo}
                  fill={COUNTRY_COLORS.Kosovo}
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
                <Radar
                  name="Serbia"
                  dataKey="Serbia"
                  stroke={COUNTRY_COLORS.Serbia}
                  fill={COUNTRY_COLORS.Serbia}
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
                <Tooltip content={<CustomRadarTooltip />} />
                <Legend
                  wrapperStyle={{ fontSize: "12px" }}
                  formatter={(value: string) => <span style={{ color: "#222222" }}>{value}</span>}
                />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card data-testid="card-distribution-chart">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg font-semibold">
              <BarChart3 className="h-4 w-4" style={{ color: "#4345AA" }} />
              Maturity Level Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={380}>
              <BarChart data={distributionData} layout="vertical">
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(var(--border))"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                />
                <YAxis
                  dataKey="country"
                  type="category"
                  width={70}
                  tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                />
                <Tooltip content={<CustomBarTooltip />} />
                <Legend wrapperStyle={{ fontSize: "12px" }} formatter={(value: string) => <span style={{ color: "#222222" }}>{value}</span>} />
                <Bar
                  dataKey="Advanced"
                  stackId="a"
                  fill="#37b37f"
                  radius={[0, 0, 0, 0]}
                />
                <Bar dataKey="Emerging" stackId="a" fill="#3675b7" />
                <Bar dataKey="Nascent" stackId="a" fill="#f6cc55" />
                <Bar
                  dataKey="Incipient"
                  stackId="a"
                  fill="#d73a3a"
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-pillar-comparison">
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-lg font-semibold">
            Pillar-by-Pillar Comparison
          </CardTitle>
          <div className="flex items-center rounded-lg border overflow-hidden" style={{ borderColor: "#CED3DF" }}>
            <button
              className="px-3 py-1.5 text-sm font-medium transition-colors"
              style={{
                backgroundColor: pillarChartMode === "average" ? "#4345AA" : "transparent",
                color: pillarChartMode === "average" ? "#ffffff" : "#222222",
              }}
              onClick={() => setPillarChartMode("average")}
              data-testid="toggle-pillar-average"
            >
              Average
            </button>
            <button
              className="px-3 py-1.5 text-sm font-medium transition-colors"
              style={{
                backgroundColor: pillarChartMode === "total" ? "#4345AA" : "transparent",
                color: pillarChartMode === "total" ? "#ffffff" : "#222222",
              }}
              onClick={() => setPillarChartMode("total")}
              data-testid="toggle-pillar-total"
            >
              Total
            </button>
          </div>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={Math.max(350, summaries.length * 80)}>
            <BarChart
              barCategoryGap="20%"
              data={summaries.map((s) => {
                const pillarData = data.pillars.find(p => p.number === s.pillarNumber);
                const gTotal = pillarData ? pillarData.indicators.reduce((sum, ind) => sum + (MATURITY_NUMERIC[ind.countries.georgia.maturity] || 0), 0) : 0;
                const kTotal = pillarData ? pillarData.indicators.reduce((sum, ind) => sum + (MATURITY_NUMERIC[ind.countries.kosovo.maturity] || 0), 0) : 0;
                const sTotal = pillarData ? pillarData.indicators.reduce((sum, ind) => sum + (MATURITY_NUMERIC[ind.countries.serbia.maturity] || 0), 0) : 0;
                return {
                  name: s.pillarName,
                  fullName: s.pillarName,
                  Georgia: pillarChartMode === "average" ? s.georgia : gTotal,
                  Kosovo: pillarChartMode === "average" ? s.kosovo : kTotal,
                  Serbia: pillarChartMode === "average" ? s.serbia : sTotal,
                };
              })}
              layout="vertical"
              margin={{ left: 20, right: 20 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(var(--border))"
                horizontal={false}
              />
              <XAxis
                type="number"
                domain={pillarChartMode === "average" ? [0, 4] : [0, "auto"]}
                tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                tickCount={5}
              />
              <YAxis
                dataKey="name"
                type="category"
                width={380}
                tick={{ fontSize: 13, fill: "hsl(var(--muted-foreground))", width: 360 }}
              />
              <Tooltip content={<CustomBarTooltip />} />
              <Legend wrapperStyle={{ fontSize: "12px" }} formatter={(value: string) => <span style={{ color: "#222222" }}>{value}</span>} />
              <Bar
                dataKey="Georgia"
                fill={COUNTRY_COLORS.Georgia}
                radius={[0, 4, 4, 0]}
                barSize={14}
              />
              <Bar
                dataKey="Kosovo"
                fill={COUNTRY_COLORS.Kosovo}
                radius={[0, 4, 4, 0]}
                barSize={14}
              />
              <Bar
                dataKey="Serbia"
                fill={COUNTRY_COLORS.Serbia}
                radius={[0, 4, 4, 0]}
                barSize={14}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card data-testid="card-overview-table">
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="text-lg font-semibold">Summary Table</CardTitle>
          <div className="flex items-center rounded-lg border overflow-hidden" style={{ borderColor: "#CED3DF" }}>
            <button
              className="px-3 py-1.5 text-sm font-medium transition-colors"
              style={{
                backgroundColor: scoreMode === "average" ? "#4345AA" : "transparent",
                color: scoreMode === "average" ? "#ffffff" : "#222222",
              }}
              onClick={() => setScoreMode("average")}
              data-testid="toggle-average"
            >
              Average
            </button>
            <button
              className="px-3 py-1.5 text-sm font-medium transition-colors"
              style={{
                backgroundColor: scoreMode === "total" ? "#4345AA" : "transparent",
                color: scoreMode === "total" ? "#ffffff" : "#222222",
              }}
              onClick={() => setScoreMode("total")}
              data-testid="toggle-total"
            >
              Total
            </button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[200px]">Pillar</TableHead>
                  <TableHead className="text-center min-w-[80px]">
                    Indicators
                  </TableHead>
                  <TableHead className="text-center min-w-[120px]">
                    Georgia
                  </TableHead>
                  <TableHead className="text-center min-w-[120px]">
                    Kosovo
                  </TableHead>
                  <TableHead className="text-center min-w-[120px]">
                    Serbia
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {summaries.map((s) => {
                  const pillarData = data.pillars.find(p => p.number === s.pillarNumber);
                  const georgiaTotal = pillarData ? pillarData.indicators.reduce((sum, ind) => sum + (MATURITY_NUMERIC[ind.countries.georgia.maturity] || 0), 0) : 0;
                  const kosovoTotal = pillarData ? pillarData.indicators.reduce((sum, ind) => sum + (MATURITY_NUMERIC[ind.countries.kosovo.maturity] || 0), 0) : 0;
                  const serbiaTotal = pillarData ? pillarData.indicators.reduce((sum, ind) => sum + (MATURITY_NUMERIC[ind.countries.serbia.maturity] || 0), 0) : 0;
                  return (
                  <TableRow key={s.pillarNumber} data-testid={`row-pillar-${s.pillarNumber}`}>
                    <TableCell>
                      <button
                        className="font-medium text-left cursor-pointer hover:underline"
                        style={{ color: "#4345AA" }}
                        onClick={() => onPillarSelect?.(s.pillarNumber)}
                        data-testid={`link-pillar-${s.pillarNumber}`}
                      >
                        {s.pillarNumber}. {s.pillarName}
                      </button>
                    </TableCell>
                    <TableCell className="text-center">
                      {s.indicatorCount}
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex flex-col items-center gap-1">
                        <span
                          className="font-semibold"
                          style={{ color: "#222222" }}
                        >
                          {scoreMode === "average" ? s.georgia.toFixed(2) : georgiaTotal}
                        </span>
                        {scoreMode === "average" && (
                          <MaturityBadge
                            level={getMaturityLabel(s.georgia)}
                            size="sm"
                          />
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex flex-col items-center gap-1">
                        <span
                          className="font-semibold"
                          style={{ color: "#222222" }}
                        >
                          {scoreMode === "average" ? s.kosovo.toFixed(2) : kosovoTotal}
                        </span>
                        {scoreMode === "average" && (
                          <MaturityBadge
                            level={getMaturityLabel(s.kosovo)}
                            size="sm"
                          />
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex flex-col items-center gap-1">
                        <span
                          className="font-semibold"
                          style={{ color: "#222222" }}
                        >
                          {scoreMode === "average" ? s.serbia.toFixed(2) : serbiaTotal}
                        </span>
                        {scoreMode === "average" && (
                          <MaturityBadge
                            level={getMaturityLabel(s.serbia)}
                            size="sm"
                          />
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                  );
                })}
                <TableRow className="bg-muted/30 font-semibold">
                  <TableCell className="font-bold">{scoreMode === "average" ? "Overall Average" : "Overall Total"}</TableCell>
                  <TableCell className="text-center font-bold">
                    {totalIndicators}
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex flex-col items-center gap-1">
                      <span
                        className="font-bold"
                        style={{ color: "#222222" }}
                      >
                        {scoreMode === "average" ? georgiaOverall.toFixed(2) : getOverallTotal(data, "georgia")}
                      </span>
                      {scoreMode === "average" && (
                        <MaturityBadge
                          level={getMaturityLabel(georgiaOverall)}
                          size="sm"
                        />
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex flex-col items-center gap-1">
                      <span
                        className="font-bold"
                        style={{ color: "#222222" }}
                      >
                        {scoreMode === "average" ? kosovoOverall.toFixed(2) : getOverallTotal(data, "kosovo")}
                      </span>
                      {scoreMode === "average" && (
                        <MaturityBadge
                          level={getMaturityLabel(kosovoOverall)}
                          size="sm"
                        />
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex flex-col items-center gap-1">
                      <span
                        className="font-bold"
                        style={{ color: "#222222" }}
                      >
                        {scoreMode === "average" ? serbiaOverall.toFixed(2) : getOverallTotal(data, "serbia")}
                      </span>
                      {scoreMode === "average" && (
                        <MaturityBadge
                          level={getMaturityLabel(serbiaOverall)}
                          size="sm"
                        />
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
