import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type AestheticType =
  | "korean"
  | "moody"
  | "bright"
  | "minimal"
  | "botanical"
  | "industrial"
  | "vintage"
  | "pastel"
  | "zen";

const aestheticStyles: Record<AestheticType, { bg: string; label: string }> = {
  korean: { bg: "bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300", label: "韓国風" },
  moody: { bg: "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300", label: "ムーディー" },
  bright: { bg: "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300", label: "明るい" },
  minimal: { bg: "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300", label: "ミニマル" },
  botanical: { bg: "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300", label: "ボタニカル" },
  industrial: { bg: "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300", label: "インダストリアル" },
  vintage: { bg: "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300", label: "ヴィンテージ" },
  pastel: { bg: "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300", label: "パステル" },
  zen: { bg: "bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300", label: "和風" },
};

export const aestheticLabels: Record<AestheticType, string> = Object.fromEntries(
  Object.entries(aestheticStyles).map(([key, value]) => [key, value.label])
) as Record<AestheticType, string>;

interface AestheticTagProps {
  type: AestheticType;
  size?: "sm" | "default";
  onClick?: () => void;
  selected?: boolean;
}

const defaultStyle = { bg: "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300", label: "" };

export function AestheticTag({ type, size = "default", onClick, selected }: AestheticTagProps) {
  const style = aestheticStyles[type] || defaultStyle;
  const label = style.label || type;
  
  return (
    <Badge
      variant="secondary"
      className={cn(
        style.bg,
        size === "sm" ? "text-xs px-2 py-0.5" : "text-sm px-3 py-1",
        onClick && "cursor-pointer",
        selected && "ring-2 ring-primary ring-offset-1",
        "border-0"
      )}
      onClick={onClick}
      data-testid={`tag-aesthetic-${type}`}
    >
      {label}
    </Badge>
  );
}

export function AestheticTagList({
  tags,
  size = "default",
}: {
  tags: AestheticType[];
  size?: "sm" | "default";
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <AestheticTag key={tag} type={tag} size={size} />
      ))}
    </div>
  );
}
