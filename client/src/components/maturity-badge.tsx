import { MATURITY_BG_COLORS } from "@/lib/constants";

interface MaturityBadgeProps {
  level: string;
  size?: "sm" | "md";
}

export function MaturityBadge({ level, size = "md" }: MaturityBadgeProps) {
  const colorClass = MATURITY_BG_COLORS[level] || MATURITY_BG_COLORS["N/A"];
  const sizeClass = size === "sm" ? "text-xs px-2 py-0.5" : "text-sm px-3 py-1";

  return (
    <span
      data-testid={`badge-maturity-${level.toLowerCase()}`}
      className={`inline-flex items-center font-medium rounded-md ${colorClass} ${sizeClass}`}
    >
      {level}
    </span>
  );
}
