import type { ReactNode } from "react";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-[#E5DFD2] bg-white p-10 text-center">
      <h2 className="font-display text-2xl font-semibold text-[#1E5B46]">
        {title}
      </h2>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-[#4A5565]">
        {description}
      </p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}
