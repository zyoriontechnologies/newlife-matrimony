import type { ReactNode } from "react";

type BadgeTone = "emerald" | "gold" | "neutral" | "danger";

const TONE_CLASSES: Record<BadgeTone, string> = {
  emerald: "border-[#1E5B46]/25 bg-[#1E5B46]/10 text-[#164434]",
  gold: "border-[#B5944B]/30 bg-[#F5EFD9] text-[#8A6D29]",
  neutral: "border-[#E5DFD2] bg-[#FAF8F4] text-[#4A5565]",
  danger: "border-red-200 bg-red-50 text-red-700",
};

export function StatusBadge({
  tone = "neutral",
  children,
}: {
  tone?: BadgeTone;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-[11px] font-semibold ${TONE_CLASSES[tone]}`}
    >
      {children}
    </span>
  );
}
