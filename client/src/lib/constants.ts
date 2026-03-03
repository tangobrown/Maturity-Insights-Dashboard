export const MATURITY_COLORS: Record<string, string> = {
  "Advanced": "#059669",
  "Emerging": "#2563eb",
  "Intermediate": "#2563eb",
  "Nascent": "#d97706",
  "Incipient": "#dc2626",
  "N/A": "#94a3b8",
};

export const MATURITY_BG_COLORS: Record<string, string> = {
  "Advanced": "bg-emerald-100 text-emerald-800",
  "Emerging": "bg-blue-100 text-blue-800",
  "Intermediate": "bg-blue-100 text-blue-800",
  "Nascent": "bg-amber-100 text-amber-800",
  "Incipient": "bg-red-100 text-red-800",
  "N/A": "bg-gray-100 text-gray-600",
};

export const COUNTRY_COLORS: Record<string, string> = {
  "Georgia": "#37B37F",
  "Kosovo": "#F26B23",
  "Serbia": "#4345AA",
};

export const COUNTRY_CHART_COLORS: Record<string, { fill: string; stroke: string }> = {
  "Georgia": { fill: "#37B37F", stroke: "#2a9a6a" },
  "Kosovo": { fill: "#F26B23", stroke: "#d95a1a" },
  "Serbia": { fill: "#4345AA", stroke: "#363896" },
};

export const MATURITY_ORDER = ["Incipient", "Nascent", "Emerging", "Intermediate", "Advanced"];

export const MATURITY_NUMERIC: Record<string, number> = {
  "Incipient": 1,
  "Nascent": 2,
  "Emerging": 3,
  "Intermediate": 3,
  "Advanced": 4,
};
