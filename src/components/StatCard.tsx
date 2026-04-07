import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: string;
  color: "orange" | "blue" | "green" | "amber";
}

const colorMap = {
  orange: { bg: "hsl(15 90% 55% / 0.1)", text: "hsl(15 90% 55%)" },
  blue: { bg: "hsl(210 80% 55% / 0.1)", text: "hsl(210 80% 55%)" },
  green: { bg: "hsl(145 65% 42% / 0.1)", text: "hsl(145 65% 42%)" },
  amber: { bg: "hsl(38 92% 50% / 0.1)", text: "hsl(38 92% 50%)" },
};

const StatCard = ({ title, value, subtitle, icon: Icon, trend, color }: StatCardProps) => {
  const c = colorMap[color];
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: c.bg }}>
          <Icon className="w-5 h-5" style={{ color: c.text }} />
        </div>
        {trend && (
          <span className="text-xs font-medium px-2 py-1 rounded-full" style={{ background: c.bg, color: c.text }}>
            {trend}
          </span>
        )}
      </div>
      <p className="text-sm text-muted-foreground mb-1">{title}</p>
      <p className="font-display text-4xl text-foreground leading-none">{value}</p>
      {subtitle && <p className="text-xs text-muted-foreground mt-2">{subtitle}</p>}
    </div>
  );
};

export default StatCard;
