import { cn } from "@/lib/utils"
import { STATUS_META } from "@/lib/format"
import type { TransactionStatus } from "@/lib/types"

const tones = {
  success: "bg-success/12 text-success",
  warning: "bg-warning/14 text-warning",
  danger: "bg-destructive/14 text-destructive",
  neutral: "bg-muted text-muted-foreground",
}

export function StatusPill({ status, className }: { status: TransactionStatus; className?: string }) {
  const meta = STATUS_META[status] ?? { label: status, tone: "neutral" as const }
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
        tones[meta.tone],
        className,
      )}
    >
      {meta.label}
    </span>
  )
}
