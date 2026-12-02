"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { Check, CreditCard, Power, PowerOff, Settings2, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Page, PageHeader } from "@/components/shared/page-header"
import { EmptyState } from "@/components/shared/empty-state"
import { ToggleProviderDialog } from "@/components/providers/toggle-provider-dialog"
import { TestPaymentDialog } from "@/features/providers/components/test-payment-dialog"
import { providersApi } from "@/lib/api/providers"
import { providerColor } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { PaymentProvider } from "@/lib/types"

/** Les quatre étapes qui séparent un provider « seedé » d'un provider qui encaisse. */
function steps(p: PaymentProvider) {
  return [
    { label: "Identifiants API", done: p.hasValidSecretConfig },
    { label: "Identifiants testés", done: p.hastSecretTestPassed },
    { label: "Webhook configuré", done: p.hasValidWebhookConfig },
    { label: "Webhook testé", done: p.hasWebhookTestPassed },
  ]
}

function ProviderCard({
  provider,
  onToggle,
  onTest,
}: {
  provider: PaymentProvider
  onToggle: () => void
  onTest: () => void
}) {
  const router = useRouter()
  const list = steps(provider)
  const doneCount = list.filter((s) => s.done).length
  const ready = doneCount === list.length

  return (
    <article className="flex flex-col rounded-2xl border border-border bg-card p-5">
      <header className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className="flex size-11 items-center justify-center rounded-xl text-base font-bold text-background"
            style={{ background: providerColor(provider.code) }}
          >
            {provider.name.slice(0, 1)}
          </span>
          <div>
            <h2 className="text-base font-semibold">{provider.name}</h2>
            <p className="font-mono text-[11px] text-muted-foreground">{provider.code}</p>
          </div>
        </div>
        <span
          className={cn(
            "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
            provider.isActive ? "bg-success/12 text-success" : "bg-muted text-muted-foreground",
          )}
        >
          {provider.isActive ? "Actif" : "Inactif"}
        </span>
      </header>

      <div className="mt-5">
        <div className="mb-3 flex items-center justify-between">
          <p className="eyebrow">Mise en service</p>
          <p className="num text-xs font-semibold text-muted-foreground">{doneCount}/{list.length}</p>
        </div>
        <div className="mb-4 h-1 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(doneCount / list.length) * 100}%` }} />
        </div>
        <ul className="space-y-2">
          {list.map((s) => (
            <li key={s.label} className="flex items-center gap-2.5 text-sm">
              <span
                className={cn(
                  "flex size-5 items-center justify-center rounded-full",
                  s.done ? "bg-primary text-primary-foreground" : "border border-input text-transparent",
                )}
              >
                <Check className="size-3" strokeWidth={3} />
              </span>
              <span className={s.done ? "" : "text-muted-foreground"}>{s.label}</span>
            </li>
          ))}
        </ul>
      </div>

      <footer className="mt-6 flex flex-wrap items-center gap-2 border-t border-border pt-4">
        <Button variant="outline" size="sm" onClick={() => router.push(`/admin/providers/${provider.code}`)}>
          <Settings2 /> {ready ? "Configuration" : "Configurer"}
        </Button>
        {provider.isActive && (
          <Button variant="outline" size="sm" onClick={onTest}>
            <Zap /> Tester un paiement
          </Button>
        )}
        <Button
          variant={provider.isActive ? "ghost" : "default"}
          size="sm"
          className={cn("ml-auto", provider.isActive && "text-destructive hover:text-destructive")}
          onClick={onToggle}
        >
          {provider.isActive ? <><PowerOff /> Désactiver</> : <><Power /> Activer</>}
        </Button>
      </footer>
    </article>
  )
}

export default function ProvidersPage() {
  const [toggleProvider, setToggleProvider] = useState<PaymentProvider | null>(null)
  const [testProvider, setTestProvider] = useState<PaymentProvider | null>(null)

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["providers"],
    queryFn: () => providersApi.getAll({ page: 1, limit: 50 }),
  })
  const providers = data?.data ?? []

  return (
    <Page>
      <PageHeader
        title="Providers"
        description="Branche Wave et Orange Money. Un provider n'encaisse qu'une fois configuré, testé et activé."
      />

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">{[0, 1].map((i) => <Skeleton key={i} className="h-[340px] rounded-2xl" />)}</div>
      ) : providers.length === 0 ? (
        <section className="rounded-2xl border border-border bg-card">
          <EmptyState icon={CreditCard} title="Aucun provider" description="Les providers sont créés au démarrage de l'API." />
        </section>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {providers.map((p) => (
            <ProviderCard key={p.id} provider={p} onToggle={() => setToggleProvider(p)} onTest={() => setTestProvider(p)} />
          ))}
        </div>
      )}

      {toggleProvider && (
        <ToggleProviderDialog
          provider={toggleProvider}
          open
          onOpenChange={(open) => !open && setToggleProvider(null)}
          onSuccess={() => {
            refetch()
            setToggleProvider(null)
          }}
        />
      )}
      {testProvider && (
        <TestPaymentDialog provider={testProvider} open onOpenChange={(open) => !open && setTestProvider(null)} />
      )}
    </Page>
  )
}
