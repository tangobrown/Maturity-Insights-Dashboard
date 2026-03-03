export const MATURITY_COLORS: Record<string, string> = {
  "Advanced": "#78B860",
  "Emerging": "#D4C751",
  "Intermediate": "#D4C751",
  "Nascent": "#DD8A4A",
  "Incipient": "#D55858",
  "N/A": "#94a3b8",
};

export const MATURITY_BG_COLORS: Record<string, string> = {
  "Advanced": "bg-[#78B860]/15 text-[#5a8a48]",
  "Emerging": "bg-[#D4C751]/20 text-[#8a7020]",
  "Intermediate": "bg-[#D4C751]/20 text-[#8a7020]",
  "Nascent": "bg-[#DD8A4A]/15 text-[#a5663a]",
  "Incipient": "bg-[#D55858]/15 text-[#a82d2d]",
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
