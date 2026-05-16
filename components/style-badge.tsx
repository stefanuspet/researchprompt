import type { TrialStyle } from "@/lib/supabase/database.types";

const STYLE_COLORS: Record<TrialStyle, string> = {
  ugc: "bg-violet-500/20 text-violet-300 border-violet-500/30",
  "product-showcase": "bg-blue-500/20 text-blue-300 border-blue-500/30",
  "talking-head": "bg-green-500/20 text-green-300 border-green-500/30",
  lifestyle: "bg-orange-500/20 text-orange-300 border-orange-500/30",
  "before-after": "bg-pink-500/20 text-pink-300 border-pink-500/30",
  demo: "bg-teal-500/20 text-teal-300 border-teal-500/30",
  unboxing: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
  skit: "bg-red-500/20 text-red-300 border-red-500/30",
  reaction: "bg-purple-500/20 text-purple-300 border-purple-500/30",
  comparison: "bg-gray-500/20 text-gray-300 border-gray-500/30",
};

const STYLE_LABELS: Record<TrialStyle, string> = {
  ugc: "UGC",
  "product-showcase": "Product Showcase",
  "talking-head": "Talking Head",
  lifestyle: "Lifestyle",
  "before-after": "Before-After",
  demo: "Demo",
  unboxing: "Unboxing",
  skit: "Skit",
  reaction: "Reaction",
  comparison: "Comparison",
};

export function StyleBadge({ style }: { style: TrialStyle }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${STYLE_COLORS[style]}`}
    >
      {STYLE_LABELS[style]}
    </span>
  );
}
