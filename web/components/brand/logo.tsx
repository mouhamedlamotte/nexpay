import { cn } from "@/lib/utils"

/** Le « >> » de Nexpay dans son carré citron. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground",
        className,
      )}
      aria-hidden
    >
      <svg viewBox="0 0 24 24" className="size-[60%]" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="m5 6 6 6-6 6" />
        <path d="m13 6 6 6-6 6" />
      </svg>
    </span>
  )
}

export function Logo({ className, showWord = true }: { className?: string; showWord?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      {showWord && <span className="text-[19px] font-bold tracking-tight">nexpay</span>}
    </span>
  )
}
