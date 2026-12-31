import { cn } from "@/lib/utils"

interface ChipProps extends React.ComponentProps<"button"> {
  active: boolean
}

/** Pill-shaped toggle used for filters, tabs and preferences. */
export function Chip({ active, className, ...props }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        "press inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium whitespace-nowrap",
        active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/50",
        className,
      )}
      {...props}
    />
  )
}
