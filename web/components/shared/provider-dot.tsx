import { PROVIDER_META, providerColor } from "@/lib/format"
import { cn } from "@/lib/utils"

export function ProviderDot({ code, name, className }: { code: string; name?: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-sm text-muted-foreground", className)}>
      <span className="size-2 rounded-full" style={{ background: providerColor(code) }} />
      {name ?? PROVIDER_META[code]?.label ?? code}
    </span>
  )
}
