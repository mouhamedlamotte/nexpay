import { Check } from "lucide-react"
import { LogoMark } from "@/components/brand/logo"

export default function SuccessPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background p-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-8" strokeWidth={3} />
        </span>
        <h1 className="mt-6 text-3xl font-bold tracking-tight">Paiement réussi</h1>
        <p className="mt-3 text-balance text-muted-foreground">
          Ta transaction est confirmée. Tu peux fermer cette page : le marchand est prévenu automatiquement.
        </p>
      </div>
      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <LogoMark className="size-5 rounded-md" /> Paiement propulsé par Nexpay
      </p>
    </div>
  )
}
