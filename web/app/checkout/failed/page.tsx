"use client"

import { Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { RotateCcw, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { LogoMark } from "@/components/brand/logo"

function Retry() {
  // `cosId` est l'identifiant de session ajouté par l'API à l'URL d'échec.
  const sessionId = useSearchParams().get("cosId")
  if (!sessionId) return null
  return (
    <Button asChild size="lg" className="mt-6">
      <Link href={`/checkout/${sessionId}`}>
        <RotateCcw /> Revenir au paiement
      </Link>
    </Button>
  )
}

export default function FailedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background p-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-destructive/15 text-destructive">
          <X className="size-8" strokeWidth={3} />
        </span>
        <h1 className="mt-6 text-3xl font-bold tracking-tight">Paiement échoué</h1>
        <p className="mt-3 text-balance text-muted-foreground">
          Le paiement n'a pas abouti. Vérifie ton solde et ta connexion, puis réessaie, avec un autre moyen de paiement si besoin.
        </p>
        <Suspense fallback={null}>
          <Retry />
        </Suspense>
      </div>
      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <LogoMark className="size-5 rounded-md" /> Paiement propulsé par Nexpay
      </p>
    </div>
  )
}
