import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#1E5B46] text-white hover:bg-[#164434] border border-transparent",
  secondary:
    "bg-[#B5944B] text-white hover:bg-[#967736] border border-transparent",
  outline:
    "bg-white text-[#1E5B46] border border-[#E5DFD2] hover:border-[#1E5B46]",
  ghost:
    "bg-transparent text-[#4A5565] border border-transparent hover:bg-[#F3EFE6] hover:text-[#1E5B46]",
  danger:
    "bg-red-600 text-white hover:bg-red-700 border border-transparent",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-[36px] px-3 py-1.5 text-xs",
  md: "min-h-[42px] px-4 py-2 text-sm",
  lg: "min-h-[46px] px-6 py-2.5 text-sm",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {loading ? "Please wait..." : children}
    </button>
  );
}
