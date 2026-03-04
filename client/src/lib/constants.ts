export const MATURITY_COLORS: Record<string, string> = {
  "Advanced": "#37b37f",
  "Emerging": "#3675b7",
  "Intermediate": "#3675b7",
  "Nascent": "#f16b22",
  "Incipient": "#d73a3a",
  "N/A": "#94a3b8",
};

export const MATURITY_BG_COLORS: Record<string, string> = {
  "Advanced": "bg-[#37b37f]/15 text-[#2a8a62]",
  "Emerging": "bg-[#3675b7]/15 text-[#2b5d94]",
  "Intermediate": "bg-[#3675b7]/15 text-[#2b5d94]",
  "Nascent": "bg-[#f16b22]/15 text-[#b34f18]",
  "Incipient": "bg-[#d73a3a]/15 text-[#a82d2d]",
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
