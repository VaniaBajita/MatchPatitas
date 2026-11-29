import { cn } from "@/lib/utils";

/** Huellita decorativa; toma el color del texto. */
export function Huellita({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="currentColor" aria-hidden className={cn("pointer-events-none", className)}>
      <path d="M32 31c-9 0-17 9-17 17 0 6 5 9 10 8 3-1 5-2 7-2s4 1 7 2c5 1 10-2 10-8 0-8-8-17-17-17Z" />
      <ellipse cx="13" cy="27" rx="6" ry="8" transform="rotate(-25 13 27)" />
      <ellipse cx="25" cy="15" rx="6" ry="8.5" transform="rotate(-8 25 15)" />
      <ellipse cx="39" cy="15" rx="6" ry="8.5" transform="rotate(8 39 15)" />
      <ellipse cx="51" cy="27" rx="6" ry="8" transform="rotate(25 51 27)" />
    </svg>
  );
}
