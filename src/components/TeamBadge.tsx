"use client";

import { cn } from "@/lib/utils";

interface TeamBadgeProps {
  abbreviation: string;
  primaryColor: string;
  secondaryColor?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<TeamBadgeProps["size"]>, string> = {
  xs: "h-5 w-5 text-[9px] rounded-md",
  sm: "h-7 w-7 text-[10px] rounded-lg",
  md: "h-9 w-9 text-xs rounded-lg",
  lg: "h-12 w-12 text-sm rounded-xl",
  xl: "h-16 w-16 text-lg rounded-2xl",
};

export function TeamBadge({
  abbreviation,
  primaryColor,
  secondaryColor = "#ffffff",
  size = "md",
  className,
}: TeamBadgeProps) {
  return (
    <div
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center font-extrabold tracking-tight text-white shadow-inner select-none",
        SIZE_CLASSES[size],
        className
      )}
      style={{
        background: `linear-gradient(145deg, ${primaryColor} 0%, ${primaryColor}cc 70%, #0b0f14 100%)`,
        boxShadow: `inset 0 0 0 1px ${secondaryColor}55, 0 2px 8px ${primaryColor}33`,
      }}
      aria-label={abbreviation}
    >
      <span className="drop-shadow-sm">{abbreviation.slice(0, 3)}</span>
    </div>
  );
}
