export const MATURITY_COLORS: Record<string, string> = {
  "Advanced": "#059669",
  "Emerging": "#2563eb",
  "Intermediate": "#2563eb",
  "Nascent": "#d97706",
  "Incipient": "#dc2626",
  "N/A": "#94a3b8",
};

export const MATURITY_BG_COLORS: Record<string, string> = {
  "Advanced": "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  "Emerging": "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  "Intermediate": "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  "Nascent": "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  "Incipient": "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  "N/A": "bg-gray-100 text-gray-600 dark:bg-gray-800/40 dark:text-gray-400",
};

export const COUNTRY_COLORS: Record<string, string> = {
  "Georgia": "#3b82f6",
  "Kosovo": "#8b5cf6",
  "Serbia": "#06b6d4",
};

export const COUNTRY_CHART_COLORS: Record<string, { fill: string; stroke: string }> = {
  "Georgia": { fill: "#3b82f6", stroke: "#2563eb" },
  "Kosovo": { fill: "#8b5cf6", stroke: "#7c3aed" },
  "Serbia": { fill: "#06b6d4", stroke: "#0891b2" },
};

export const MATURITY_ORDER = ["Incipient", "Nascent", "Emerging", "Intermediate", "Advanced"];

export const MATURITY_NUMERIC: Record<string, number> = {
  "Incipient": 1,
  "Nascent": 2,
  "Emerging": 3,
  "Intermediate": 3,
  "Advanced": 4,
};
