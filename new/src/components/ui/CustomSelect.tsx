"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export interface SelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  id?: string;
}

export function CustomSelect({
  label,
  value,
  onChange,
  options,
  placeholder = "Select an option",
  required = false,
  disabled = false,
  id,
}: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (disabled) return;
    if (e.key === "Escape") {
      setOpen(false);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
        const idx = options.findIndex((o) => o.value === value);
        setHighlightedIdx(idx >= 0 ? idx : 0);
      } else {
        setHighlightedIdx((prev) => (prev + 1) % options.length);
      }
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else {
        setHighlightedIdx((prev) =>
          prev <= 0 ? options.length - 1 : prev - 1
        );
      }
      return;
    }
    if (e.key === "Enter" && open && highlightedIdx >= 0) {
      e.preventDefault();
      onChange(options[highlightedIdx].value);
      setOpen(false);
    }
  }

  return (
    <div ref={containerRef} className="relative w-full" onKeyDown={handleKeyDown}>
      {label && (
        <label
          htmlFor={id}
          className="mb-1.5 block text-xs font-semibold tracking-wide text-[#4A5565] uppercase"
        >
          {label}
          {required && <span className="ml-1 text-[#C81E5A]">*</span>}
        </label>
      )}
      <button
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => {
          if (disabled) return;
          const idx = options.findIndex((o) => o.value === value);
          setHighlightedIdx(idx);
          setOpen((prev) => !prev);
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`flex min-h-[42px] w-full items-center justify-between rounded-lg border px-3.5 py-2 text-left text-sm transition-colors duration-150 ${
          disabled
            ? "cursor-not-allowed border-[#E5DFD2] bg-[#F3EFE6] text-[#76808F]"
            : open
            ? "border-[#0E2A47] bg-white text-[#141E28] ring-2 ring-[#0E2A47]/10"
            : "border-[#E5DFD2] bg-white text-[#141E28] hover:border-[#CFC6B4]"
        }`}
      >
        <span className={selected ? "text-[#141E28]" : "text-[#76808F]"}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#76808F] transition-transform duration-150 ${
            open ? "rotate-180 text-[#0E2A47]" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="custom-scrollbar animate-dropdown-in absolute z-50 mt-1.5 max-h-60 w-full overflow-y-auto rounded-lg border border-[#E5DFD2] bg-white p-1 shadow-lg shadow-[#0E2A47]/8"
        >
          {options.map((option, idx) => {
            const isSelected = option.value === value;
            const isHighlighted = idx === highlightedIdx;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIdx(idx)}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={`flex min-h-[38px] w-full items-center justify-between rounded-md px-3 py-1.5 text-left text-sm transition-colors ${
                  isSelected
                    ? "bg-[#FAF8F4] font-semibold text-[#C81E5A]"
                    : isHighlighted
                    ? "bg-[#F3EFE6]/70 text-[#0E2A47]"
                    : "text-[#4A5565] hover:bg-[#FAF8F4] hover:text-[#0E2A47]"
                }`}
              >
                <span>{option.label}</span>
                {isSelected && <Check className="h-3.5 w-3.5 text-[#C81E5A]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
