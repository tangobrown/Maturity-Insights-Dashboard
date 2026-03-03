import type { DashboardData, Pillar, Indicator, CountryMaturity } from "@shared/schema";
import { maturityNumericMap } from "@shared/schema";

const PUBLISHED_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQt8AXerGJfAZH7jjsj7n6Drdz0OlEjEsAicmzF_T8jPB4sFnz06hLFiW79NaOcxlrXOLgBxrOsvZDd/pub?output=csv";

let cachedData: DashboardData | null = null;
let lastFetchTime = 0;
const CACHE_DURATION = 5 * 60 * 1000;

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && i + 1 < line.length && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

function parseCSV(text: string): string[][] {
  const lines: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') {
      inQuotes = !inQuotes;
      current += char;
    } else if ((char === "\n" || char === "\r") && !inQuotes) {
      if (current.trim()) {
        lines.push(current);
      }
      if (char === "\r" && i + 1 < text.length && text[i + 1] === "\n") {
        i++;
      }
      current = "";
    } else {
      current += char;
    }
  }
  if (current.trim()) {
    lines.push(current);
  }

  return lines.map(parseCSVLine);
}

function getMaturityScore(maturityText: string): number {
  const normalized = maturityText.trim();
  return maturityNumericMap[normalized] || 0;
}

function normalizeMaturityLabel(maturity: string): string {
  const trimmed = maturity.trim();
  if (trimmed === "Intermediate") return "Emerging";
  return trimmed;
}

function buildCountryMaturity(results: string, maturity: string, scoreStr: string): CountryMaturity {
  const score = parseInt(scoreStr, 10);
  const normalizedMaturity = normalizeMaturityLabel(maturity || "N/A");
  return {
    results: results || "",
    maturity: normalizedMaturity,
    score: isNaN(score) ? getMaturityScore(maturity) : score,
  };
}

export async function fetchDashboardData(): Promise<DashboardData> {
  const now = Date.now();
  if (cachedData && now - lastFetchTime < CACHE_DURATION) {
    return cachedData;
  }

  const response = await fetch(PUBLISHED_CSV_URL);
  if (!response.ok) {
    throw new Error(`Failed to fetch spreadsheet: ${response.statusText}`);
  }

  const text = await response.text();
  const rows = parseCSV(text);

  if (rows.length < 2) {
    throw new Error("Spreadsheet has no data rows");
  }

  const pillarsMap = new Map<string, Pillar>();

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length < 22) continue;

    const pillarNumber = row[0]?.trim();
    const pillarName = row[1]?.trim();
    const indicatorNumber = parseInt(row[2]?.trim(), 10);
    const indicatorName = row[4]?.trim();
    const definition = row[5]?.trim();
    const advanced = row[6]?.trim();
    const emerging = row[7]?.trim();
    const nascent = row[8]?.trim();
    const incipient = row[9]?.trim();

    if (!pillarNumber || !pillarName || isNaN(indicatorNumber)) continue;

    const serbiaResults = row[12] || "";
    const serbiaMaturity = row[13] || "";
    const serbiaScore = row[14] || "";
    const georgiaResults = row[15] || "";
    const georgiaMaturity = row[17] || "";
    const georgiaScore = row[18] || "";
    const kosovoResults = row[19] || "";
    const kosovoMaturity = row[20] || "";
    const kosovoScore = row[21] || "";

    const indicator: Indicator = {
      pillarNumber,
      pillarName,
      indicatorNumber,
      indicatorName: indicatorName || "",
      definition: definition || "",
      scoringCriteria: {
        advanced: advanced || "",
        emerging: emerging || "",
        nascent: nascent || "",
        incipient: incipient || "",
      },
      countries: {
        serbia: buildCountryMaturity(serbiaResults, serbiaMaturity, serbiaScore),
        georgia: buildCountryMaturity(georgiaResults, georgiaMaturity, georgiaScore),
        kosovo: buildCountryMaturity(kosovoResults, kosovoMaturity, kosovoScore),
      },
    };

    const key = pillarNumber;
    if (!pillarsMap.has(key)) {
      pillarsMap.set(key, {
        number: pillarNumber,
        name: pillarName,
        indicators: [],
      });
    }
    pillarsMap.get(key)!.indicators.push(indicator);
  }

  const pillars = Array.from(pillarsMap.values());

  cachedData = { pillars };
  lastFetchTime = now;

  return cachedData;
}
