import { cn } from "@/lib/utils"

export function PageHeader({
  title,
  description,
  actions,
  className,
}: {
  title: React.ReactNode
  description?: React.ReactNode
  actions?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight md:text-[28px]">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

/** Conteneur standard du contenu d'une page du tableau de bord. */
export function Page({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <main className={cn("flex-1 overflow-y-auto px-4 py-6 md:px-8 md:py-8", className)}>
      <div className="mx-auto w-full max-w-[1400px] space-y-6 animate-fade-in">{children}</div>
    </main>
  )
}
