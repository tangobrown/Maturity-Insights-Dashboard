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
import { TrendingUp, BarChart3, Info } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import earthIconSrc from "@assets/earth-fill_(1)_1772570199346.png";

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

function generateCountrySummary(
  countryKey: "georgia" | "kosovo" | "serbia",
  summaries: PillarSummary[],
  data: DashboardData
) {
  const overallAvg = getOverallAverage(summaries, countryKey);
  const maturityLabel = getMaturityLabel(overallAvg);

  const pillarScores = summaries.map((s) => {
    const pillarData = data.pillars.find((p) => p.number === s.pillarNumber);
    const indicatorCount = pillarData ? pillarData.indicators.length : 0;
    const total = pillarData
      ? pillarData.indicators.reduce((sum, ind) => sum + (MATURITY_NUMERIC[ind.countries[countryKey].maturity] || 0), 0)
      : 0;
    return {
      name: s.pillarName,
      score: s[countryKey],
      total,
      maxTotal: indicatorCount * 4,
      label: getMaturityLabel(s[countryKey]),
    };
  });

  const sorted = [...pillarScores].sort((a, b) => b.score - a.score);
  const strengths = sorted.filter((p) => p.score >= 2.5).slice(0, 3);
  const weaknesses = sorted.filter((p) => p.score < 2.5).sort((a, b) => a.score - b.score).slice(0, 3);

  const totalIndicators = data.pillars.reduce((sum, p) => sum + p.indicators.length, 0);
  const overallTotal = getOverallTotal(data, countryKey);
  const maxOverallTotal = totalIndicators * 4;
  const advancedCount = data.pillars.reduce((sum, p) =>
    sum + p.indicators.filter((ind) => {
      const m = ind.countries[countryKey].maturity;
      return m === "Advanced";
    }).length, 0);
  const incipientCount = data.pillars.reduce((sum, p) =>
    sum + p.indicators.filter((ind) => {
      const m = ind.countries[countryKey].maturity;
      return m === "Incipient";
    }).length, 0);

  return { overallAvg, maturityLabel, strengths, weaknesses, totalIndicators, overallTotal, maxOverallTotal, advancedCount, incipientCount };
}

function CountrySummaryDialog({
  countryName,
  countryKey,
  summaries,
  data,
  scoreMode,
}: {
  countryName: string;
  countryKey: "georgia" | "kosovo" | "serbia";
  summaries: PillarSummary[];
  data: DashboardData;
  scoreMode: "average" | "total";
}) {
  const summary = generateCountrySummary(countryKey, summaries, data);
  const color = COUNTRY_COLORS[countryName as keyof typeof COUNTRY_COLORS];

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-1.5 px-2 h-7" data-testid={`button-info-${countryKey}`}>
          <Info className="h-4 w-4" style={{ color: "#4345AA" }} />
          <span className="text-xs font-medium" style={{ color: "#4345AA" }}>Summary</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[85vh]">
        <DialogHeader>
          <DialogTitle className="text-base">
            {countryName} — Performance Summary
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[70vh] pr-4">
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-semibold text-muted-foreground mb-1">
                Overall Assessment
              </h4>
              <p className="text-sm leading-relaxed">
                {scoreMode === "average" ? (
                  <>
                    {countryName} has an overall average maturity score of{" "}
                    <span className="font-semibold" style={{ color: "#222222" }}>{summary.overallAvg.toFixed(2)}</span>{" "}
                    out of 4.00, placing it at the <span className="font-semibold">{summary.maturityLabel}</span> level.
                  </>
                ) : (
                  <>
                    {countryName} has an overall total score of{" "}
                    <span className="font-semibold" style={{ color: "#222222" }}>{summary.overallTotal}</span>{" "}
                    out of {summary.maxOverallTotal}.
                  </>
                )}{" "}
                Across {summary.totalIndicators} indicators, {countryName} achieved{" "}
                <span className="font-semibold">{summary.advancedCount}</span> Advanced ratings
                {summary.incipientCount > 0 && (
                  <> and has <span className="font-semibold">{summary.incipientCount}</span> indicators at the Incipient level</>
                )}.
              </p>
            </div>

            {summary.strengths.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-muted-foreground mb-2">
                  Areas of Strength
                </h4>
                <div className="space-y-2">
                  {summary.strengths.map((p) => (
                    <div key={p.name} className="border rounded-md p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium">{p.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold" style={{ color: "#222222" }}>
                            {scoreMode === "average" ? p.score.toFixed(2) : p.total} / {scoreMode === "average" ? "4.00" : p.maxTotal}
                          </span>
                          {scoreMode === "average" && <MaturityBadge level={p.label} size="sm" />}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {summary.weaknesses.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-muted-foreground mb-2">
                  Areas for Development
                </h4>
                <div className="space-y-2">
                  {summary.weaknesses.map((p) => (
                    <div key={p.name} className="border rounded-md p-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium">{p.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold" style={{ color: "#222222" }}>
                            {scoreMode === "average" ? p.score.toFixed(2) : p.total} / {scoreMode === "average" ? "4.00" : p.maxTotal}
                          </span>
                          {scoreMode === "average" && <MaturityBadge level={p.label} size="sm" />}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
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
  const summaries = computePillarSummaries(data);

  const radarData = summaries.map((s) => {
    const pillarData = data.pillars.find(p => p.number === s.pillarNumber);
    const gTotal = pillarData ? pillarData.indicators.reduce((sum, ind) => sum + (MATURITY_NUMERIC[ind.countries.georgia.maturity] || 0), 0) : 0;
    const kTotal = pillarData ? pillarData.indicators.reduce((sum, ind) => sum + (MATURITY_NUMERIC[ind.countries.kosovo.maturity] || 0), 0) : 0;
    const sTotal = pillarData ? pillarData.indicators.reduce((sum, ind) => sum + (MATURITY_NUMERIC[ind.countries.serbia.maturity] || 0), 0) : 0;
    return {
      pillar: s.pillarName.length > 20 ? s.pillarName.substring(0, 18) + "..." : s.pillarName,
      fullName: s.pillarName,
      Georgia: scoreMode === "average" ? s.georgia : gTotal,
      Kosovo: scoreMode === "average" ? s.kosovo : kTotal,
      Serbia: scoreMode === "average" ? s.serbia : sTotal,
    };
  });

  const maxPillarIndicators = Math.max(...data.pillars.map(p => p.indicators.length));
  const radarMax = scoreMode === "average" ? 4 : maxPillarIndicators * 4;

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
      key: "georgia" as const,
      score: georgiaOverall,
      color: COUNTRY_COLORS.Georgia,
    },
    {
      name: "Kosovo",
      key: "kosovo" as const,
      score: kosovoOverall,
      color: COUNTRY_COLORS.Kosovo,
    },
    {
      name: "Serbia",
      key: "serbia" as const,
      score: serbiaOverall,
      color: COUNTRY_COLORS.Serbia,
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
      <div className="flex justify-start">
        <div className="flex items-center rounded-lg border overflow-hidden" style={{ borderColor: "#CED3DF" }}>
          <button
            className="px-4 py-2 text-sm font-medium transition-colors"
            style={{
              backgroundColor: scoreMode === "average" ? "#4345AA" : "transparent",
              color: scoreMode === "average" ? "#ffffff" : "#222222",
            }}
            onClick={() => setScoreMode("average")}
            data-testid="toggle-global-average"
          >
            Averages
          </button>
          <button
            className="px-4 py-2 text-sm font-medium transition-colors"
            style={{
              backgroundColor: scoreMode === "total" ? "#4345AA" : "transparent",
              color: scoreMode === "total" ? "#ffffff" : "#222222",
            }}
            onClick={() => setScoreMode("total")}
            data-testid="toggle-global-total"
          >
            Totals
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {countryCards.map((c) => {
          const totalScore = getOverallTotal(data, c.key);
          return (
          <Card key={c.name} data-testid={`card-country-${c.name.toLowerCase()}`}>
            <CardHeader className="space-y-0 pb-2">
              <div className="flex flex-col items-start gap-1">
                <img src={earthIconSrc} alt="" className="h-8 w-8" />
                <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide" style={{ marginBottom: "40px" }}>
                  {c.name}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span
                  className="text-5xl font-semibold"
                  style={{ color: "#4345AA" }}
                >
                  {scoreMode === "average" ? c.score.toFixed(2) : totalScore}
                </span>
                {scoreMode === "average" ? (
                  <span className="text-sm text-muted-foreground">/ 4.00</span>
                ) : (
                  <span className="text-sm text-muted-foreground">/ {totalIndicators * 4}</span>
                )}
              </div>
              <div className="flex items-center justify-between mt-2">
                {scoreMode === "average" ? (
                  <MaturityBadge level={getMaturityLabel(c.score)} size="sm" />
                ) : (
                  <span />
                )}
                <CountrySummaryDialog countryName={c.name} countryKey={c.key} summaries={summaries} data={data} scoreMode={scoreMode} />
              </div>
            </CardContent>
          </Card>
          );
        })}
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
                  domain={[0, radarMax]}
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
              {scoreMode === "average" ? "Overall Average Score" : "Overall Total Score"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={380}>
              <BarChart
                data={countryCards.map((c) => ({
                  name: c.name,
                  value: scoreMode === "average" ? c.score : getOverallTotal(data, c.key),
                  fill: c.color,
                }))}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(var(--border))"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                />
                <YAxis
                  domain={scoreMode === "average" ? [0, 4] : [0, totalIndicators * 4]}
                  ticks={scoreMode === "average" ? [0, 1, 2, 3, 4] : [0, 45, 90, 135, totalIndicators * 4]}
                  tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                />
                <Tooltip
                  formatter={(value: number) => [
                    scoreMode === "average" ? value.toFixed(2) : value,
                    scoreMode === "average" ? "Average" : "Total",
                  ]}
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #CED3DF",
                    borderRadius: "8px",
                    fontSize: "13px",
                  }}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={60}>
                  {countryCards.map((c) => (
                    <Cell key={c.name} fill={c.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card data-testid="card-pillar-comparison">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">
            Pillar-by-Pillar Comparison
          </CardTitle>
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
                  Georgia: scoreMode === "average" ? s.georgia : gTotal,
                  Kosovo: scoreMode === "average" ? s.kosovo : kTotal,
                  Serbia: scoreMode === "average" ? s.serbia : sTotal,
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
                domain={scoreMode === "average" ? [0, 4] : [0, "auto"]}
                tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                tickCount={5}
              />
              <YAxis
                dataKey="name"
                type="category"
                width={280}
                tick={{ fontSize: 13, fill: "hsl(var(--muted-foreground))", width: 260 }}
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
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Summary Table</CardTitle>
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

      <Card data-testid="card-percentage-score">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg font-semibold">
            <BarChart3 className="h-4 w-4" style={{ color: "#4345AA" }} />
            Maturity as % of Possible Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={380}>
            <BarChart
              data={countryCards.map((c) => {
                const total = getOverallTotal(data, c.key);
                const maxTotal = totalIndicators * 4;
                const pct = maxTotal > 0 ? (total / maxTotal) * 100 : 0;
                return {
                  name: c.name,
                  value: Math.round(pct * 10) / 10,
                  fill: c.color,
                };
              })}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(var(--border))"
                vertical={false}
              />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                tickFormatter={(v: number) => `${v}%`}
              />
              <Tooltip
                formatter={(value: number) => [`${value}%`, "Score"]}
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #CED3DF",
                  borderRadius: "8px",
                  fontSize: "13px",
                }}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={60}>
                {countryCards.map((c) => (
                  <Cell key={c.name} fill={c.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card data-testid="card-distance-frontier">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg font-semibold">
            <TrendingUp className="h-4 w-4" style={{ color: "#4345AA" }} />
            Distance to Frontier
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              layout="vertical"
              data={countryCards.map((c) => {
                const total = getOverallTotal(data, c.key);
                const maxTotal = totalIndicators * 4;
                return {
                  name: c.name,
                  achieved: scoreMode === "average" ? c.score : total,
                  gap: scoreMode === "average" ? (4 - c.score) : (maxTotal - total),
                  color: c.color,
                };
              })}
              barCategoryGap="30%"
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(var(--border))"
                horizontal={false}
              />
              <XAxis
                type="number"
                domain={scoreMode === "average" ? [0, 4] : [0, totalIndicators * 4]}
                tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
              />
              <YAxis
                dataKey="name"
                type="category"
                width={70}
                tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
              />
              <Tooltip
                formatter={(value: number, name: string) => [
                  scoreMode === "average" ? value.toFixed(2) : value,
                  name === "achieved" ? "Achieved" : "Gap to Frontier",
                ]}
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #CED3DF",
                  borderRadius: "8px",
                  fontSize: "13px",
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: "12px" }}
                formatter={(value: string) => (
                  <span style={{ color: "#222222" }}>
                    {value === "achieved" ? "Achieved" : "Gap to Frontier"}
                  </span>
                )}
              />
              <Bar dataKey="achieved" stackId="a" radius={[0, 0, 0, 0]} barSize={20}>
                {countryCards.map((c) => (
                  <Cell key={c.name} fill={c.color} />
                ))}
              </Bar>
              <Bar dataKey="gap" stackId="a" radius={[0, 4, 4, 0]} fill="#e2e5ec" barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
