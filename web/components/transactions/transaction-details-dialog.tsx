"use client"

import { Check, Copy } from "lucide-react"
import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { StatusPill } from "@/components/shared/status-pill"
import { ProviderDot } from "@/components/shared/provider-dot"
import { formatMoney } from "@/lib/format"
import type { Transaction } from "@/lib/types"

const fmtDate = (d?: string) =>
  d ? new Date(d).toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short" }) : null

function Field({ label, children }: { label: string; children?: React.ReactNode }) {
  if (children === undefined || children === null || children === "") return null
  return (
    <div className="min-w-0">
      <p className="eyebrow">{label}</p>
      <div className="mt-1 break-words text-sm">{children}</div>
    </div>
  )
}

function Copyable({ value }: { value: string }) {
  const [done, setDone] = useState(false)
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard.writeText(value)
        setDone(true)
        setTimeout(() => setDone(false), 1500)
      }}
      className="inline-flex max-w-full items-center gap-2 rounded-md bg-muted px-2 py-1 font-mono text-xs transition-colors hover:text-primary"
      title="Copier"
    >
      <span className="truncate">{value}</span>
      {done ? <Check className="size-3 shrink-0 text-primary" /> : <Copy className="size-3 shrink-0" />}
    </button>
  )
}

export function TransactionDetailsDialog({
  transaction: t,
  open,
  onOpenChange,
}: {
  transaction: Transaction
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const hasMeta = t.metadata && Object.keys(t.metadata).length > 0
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl gap-0 p-0">
        <DialogHeader className="px-6 pb-4 pt-6">
          <DialogTitle>Détail de la transaction</DialogTitle>
          <DialogDescription className="font-mono text-xs">{t.reference}</DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[75vh]">
          <div className="space-y-6 px-6 pb-6">
            <div className="flex items-end justify-between rounded-xl border border-border bg-background p-4">
              <div>
                <p className="eyebrow">Montant</p>
                <p className="num mt-1 text-3xl font-bold tracking-tight">{formatMoney(t.amount, t.currency)}</p>
              </div>
              <StatusPill status={t.status} className="text-xs" />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Provider">
                {t.provider && <ProviderDot code={t.provider.code} name={t.provider.name} className="text-foreground" />}
              </Field>
              <Field label="ID côté provider">
                {t.providerTransactionId && <Copyable value={t.providerTransactionId} />}
              </Field>
              <Field label="Référence marchand">{t.clientReference}</Field>
              <Field label="Créée le">{fmtDate(t.createdAt)}</Field>
              <Field label="Résolue le">{fmtDate(t.resolvedAt)}</Field>
              <Field label="Expire le">{fmtDate(t.expiresAt)}</Field>
            </div>

            <div>
              <h3 className="eyebrow mb-3">Payeur</h3>
              <div className="grid gap-5 rounded-xl border border-border p-4 sm:grid-cols-3">
                <Field label="Nom">{t.payer?.name}</Field>
                <Field label="Téléphone">{t.payer?.phone}</Field>
                <Field label="E-mail">{t.payer?.email}</Field>
              </div>
            </div>

            {hasMeta && (
              <div>
                <h3 className="eyebrow mb-3">Métadonnées</h3>
                <pre className="overflow-auto rounded-xl bg-background p-4 font-mono text-xs">
                  {JSON.stringify(t.metadata, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
