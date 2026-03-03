import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { MaturityBadge } from "./maturity-badge";
import { COUNTRY_COLORS, MATURITY_NUMERIC, MATURITY_COLORS } from "@/lib/constants";
import type { Pillar, Indicator } from "@shared/schema";
import { Info, BarChart3, TableIcon, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

interface PillarViewProps {
  pillar: Pillar;
}

function getMaturityLabel(score: number): string {
  if (score >= 3.5) return "Advanced";
  if (score >= 2.5) return "Emerging";
  if (score >= 1.5) return "Nascent";
  return "Incipient";
}

function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "...";
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-md p-3 shadow-md border max-w-xs" style={{ backgroundColor: "#ffffff", borderColor: "#e5e5e5" }}>
        <p className="font-semibold text-xs mb-1" style={{ color: "#1C2027" }}>{label}</p>
        {payload.map((entry: any, index: number) => (
          <p key={index} className="text-xs" style={{ color: entry.color }}>
            {entry.name}: {entry.value} ({getMaturityLabel(entry.value)})
          </p>
        ))}
      </div>
    );
  }
  return null;
};

function IndicatorDetailDialog({ indicator }: { indicator: Indicator }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="icon" variant="ghost" data-testid={`button-detail-${indicator.indicatorNumber}`}>
          <Info className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[85vh]">
        <DialogHeader>
          <DialogTitle className="text-base">
            Indicator {indicator.indicatorNumber}
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[70vh] pr-4">
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-semibold text-muted-foreground mb-1">
                Indicator
              </h4>
              <p className="text-sm">{indicator.indicatorName}</p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-muted-foreground mb-1">
                Definition
              </h4>
              <p className="text-sm leading-relaxed">{indicator.definition}</p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-muted-foreground mb-2">
                Maturity Level Criteria
              </h4>
              <div className="space-y-3">
                {[
                  { label: "Advanced", text: indicator.scoringCriteria.advanced },
                  { label: "Emerging", text: indicator.scoringCriteria.emerging },
                  { label: "Nascent", text: indicator.scoringCriteria.nascent },
                  { label: "Incipient", text: indicator.scoringCriteria.incipient },
                ].map((criteria) => (
                  <div key={criteria.label} className="flex gap-3">
                    <div className="flex-shrink-0 pt-0.5">
                      <MaturityBadge level={criteria.label} size="sm" />
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {criteria.text || "Not specified"}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-muted-foreground mb-2">
                Country Results
              </h4>
              <div className="space-y-3">
                {(["georgia", "kosovo", "serbia"] as const).map((country) => {
                  const countryData = indicator.countries[country];
                  const displayName =
                    country.charAt(0).toUpperCase() + country.slice(1);
                  return (
                    <div key={country} className="border rounded-md p-3">
                      <div className="flex items-center justify-between gap-1 mb-2">
                        <span
                          className="text-sm font-semibold"
                          style={{
                            color:
                              COUNTRY_COLORS[
                                displayName as keyof typeof COUNTRY_COLORS
                              ],
                          }}
                        >
                          {displayName}
                        </span>
                        <MaturityBadge
                          level={countryData.maturity}
                          size="sm"
                        />
                      </div>
                      {countryData.results && (
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {countryData.results}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

function HeatmapCell({ maturity }: { maturity: string }) {
  const color = MATURITY_COLORS[maturity] || MATURITY_COLORS["N/A"];
  const numericValue = MATURITY_NUMERIC[maturity] || 0;

  return (
    <div
      className="w-full h-8 rounded-sm flex items-center justify-center text-xs font-bold"
      style={{
        backgroundColor: `${color}20`,
        color: color,
        border: `1px solid ${color}40`,
      }}
    >
      {numericValue}
    </div>
  );
}

export function PillarView({ pillar }: PillarViewProps) {
  const barData = pillar.indicators.map((ind) => ({
    name: `#${ind.indicatorNumber}`,
    fullName: ind.indicatorName,
    Georgia: MATURITY_NUMERIC[ind.countries.georgia.maturity] || 0,
    Kosovo: MATURITY_NUMERIC[ind.countries.kosovo.maturity] || 0,
    Serbia: MATURITY_NUMERIC[ind.countries.serbia.maturity] || 0,
  }));

  const count = pillar.indicators.length || 1;
  const countryAvg = {
    georgia:
      pillar.indicators.reduce(
        (sum, ind) =>
          sum + (MATURITY_NUMERIC[ind.countries.georgia.maturity] || 0),
        0
      ) / count,
    kosovo:
      pillar.indicators.reduce(
        (sum, ind) =>
          sum + (MATURITY_NUMERIC[ind.countries.kosovo.maturity] || 0),
        0
      ) / count,
    serbia:
      pillar.indicators.reduce(
        (sum, ind) =>
          sum + (MATURITY_NUMERIC[ind.countries.serbia.maturity] || 0),
        0
      ) / count,
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(
          [
            { key: "georgia", label: "Georgia" },
            { key: "kosovo", label: "Kosovo" },
            { key: "serbia", label: "Serbia" },
          ] as const
        ).map((c) => (
          <Card key={c.key} data-testid={`card-pillar-country-${c.key}`}>
            <CardHeader className="flex flex-row items-center justify-between gap-1 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {c.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span
                  className="text-3xl font-bold"
                  style={{
                    color:
                      COUNTRY_COLORS[
                        c.label as keyof typeof COUNTRY_COLORS
                      ],
                  }}
                >
                  {countryAvg[c.key].toFixed(2)}
                </span>
                <span className="text-sm text-muted-foreground">/ 4.00</span>
              </div>
              <div className="mt-2">
                <MaturityBadge
                  level={getMaturityLabel(countryAvg[c.key])}
                  size="sm"
                />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card data-testid="card-pillar-bar-chart">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <BarChart3 className="h-4 w-4" />
            Maturity Levels by Indicator
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={Math.max(300, pillar.indicators.length * 55)}>
            <BarChart
              data={barData}
              layout="vertical"
              margin={{ left: 10, right: 20 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(var(--border))"
                horizontal={false}
              />
              <XAxis
                type="number"
                domain={[0, 4]}
                tick={{
                  fontSize: 11,
                  fill: "hsl(var(--muted-foreground))",
                }}
                tickCount={5}
                label={{
                  value: "Maturity Level",
                  position: "bottom",
                  fontSize: 11,
                  fill: "hsl(var(--muted-foreground))",
                }}
              />
              <YAxis
                dataKey="name"
                type="category"
                width={50}
                tick={{
                  fontSize: 11,
                  fill: "hsl(var(--muted-foreground))",
                }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Bar
                dataKey="Georgia"
                fill={COUNTRY_COLORS.Georgia}
                radius={[0, 4, 4, 0]}
                barSize={12}
              />
              <Bar
                dataKey="Kosovo"
                fill={COUNTRY_COLORS.Kosovo}
                radius={[0, 4, 4, 0]}
                barSize={12}
              />
              <Bar
                dataKey="Serbia"
                fill={COUNTRY_COLORS.Serbia}
                radius={[0, 4, 4, 0]}
                barSize={12}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card data-testid="card-pillar-heatmap">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <TableIcon className="h-4 w-4" />
            Maturity Heatmap
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="text-left py-2 px-2 text-muted-foreground font-medium text-xs w-12">
                    #
                  </th>
                  <th className="text-left py-2 px-2 text-muted-foreground font-medium text-xs">
                    Indicator
                  </th>
                  <th className="text-center py-2 px-2 text-muted-foreground font-medium text-xs w-24">
                    Georgia
                  </th>
                  <th className="text-center py-2 px-2 text-muted-foreground font-medium text-xs w-24">
                    Kosovo
                  </th>
                  <th className="text-center py-2 px-2 text-muted-foreground font-medium text-xs w-24">
                    Serbia
                  </th>
                </tr>
              </thead>
              <tbody>
                {pillar.indicators.map((ind) => (
                  <tr key={ind.indicatorNumber} className="border-t border-border/50">
                    <td className="py-2 px-2 text-muted-foreground text-xs">
                      {ind.indicatorNumber}
                    </td>
                    <td className="py-2 px-2 text-xs">
                      {truncateText(ind.indicatorName, 80)}
                    </td>
                    <td className="py-1 px-2">
                      <HeatmapCell maturity={ind.countries.georgia.maturity} />
                    </td>
                    <td className="py-1 px-2">
                      <HeatmapCell maturity={ind.countries.kosovo.maturity} />
                    </td>
                    <td className="py-1 px-2">
                      <HeatmapCell maturity={ind.countries.serbia.maturity} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center gap-4 mt-4 pt-3 border-t border-border/50">
            <span className="text-xs text-muted-foreground">Legend:</span>
            {["Incipient", "Nascent", "Emerging", "Advanced"].map((level) => (
              <div key={level} className="flex items-center gap-1.5">
                <div
                  className="w-3 h-3 rounded-sm"
                  style={{ backgroundColor: MATURITY_COLORS[level] }}
                />
                <span className="text-xs text-muted-foreground">{level}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card data-testid="card-pillar-detail-table">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <FileText className="h-4 w-4" />
            Detailed Indicator Table
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead className="min-w-[250px]">Indicator</TableHead>
                  <TableHead className="text-center min-w-[120px]">
                    Georgia
                  </TableHead>
                  <TableHead className="text-center min-w-[120px]">
                    Kosovo
                  </TableHead>
                  <TableHead className="text-center min-w-[120px]">
                    Serbia
                  </TableHead>
                  <TableHead className="w-12 text-center">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pillar.indicators.map((ind) => (
                  <TableRow
                    key={ind.indicatorNumber}
                    data-testid={`row-indicator-${ind.indicatorNumber}`}
                  >
                    <TableCell className="font-medium text-muted-foreground">
                      {ind.indicatorNumber}
                    </TableCell>
                    <TableCell>
                      <p className="text-sm leading-relaxed">
                        {truncateText(ind.indicatorName, 120)}
                      </p>
                    </TableCell>
                    <TableCell className="text-center">
                      <MaturityBadge
                        level={ind.countries.georgia.maturity}
                        size="sm"
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <MaturityBadge
                        level={ind.countries.kosovo.maturity}
                        size="sm"
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <MaturityBadge
                        level={ind.countries.serbia.maturity}
                        size="sm"
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <IndicatorDetailDialog indicator={ind} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
