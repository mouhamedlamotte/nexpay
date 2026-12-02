"use client"

import { useEffect, useState } from "react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { ChevronLeft, ChevronRight, Download, ReceiptText, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Page, PageHeader } from "@/components/shared/page-header"
import { StatusPill } from "@/components/shared/status-pill"
import { ProviderDot } from "@/components/shared/provider-dot"
import { EmptyState } from "@/components/shared/empty-state"
import { TransactionDetailsDialog } from "@/components/transactions/transaction-details-dialog"
import { transactionsApi } from "@/lib/api/transactions"
import { useProjectStore } from "@/stores/project.store"
import { useDebounce } from "@/hooks/use-debounce"
import { STATUS_META, formatMoney, initials } from "@/lib/format"
import type { Transaction, TransactionStatus } from "@/lib/types"

const PAGE_SIZE = 15

function exportCsv(rows: Transaction[]) {
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`
  const head = ["Référence", "Date", "Statut", "Provider", "Montant", "Devise", "Payeur", "Téléphone"]
  const lines = rows.map((t) =>
    [t.reference, t.createdAt, STATUS_META[t.status]?.label ?? t.status, t.provider?.name, t.amount, t.currency, t.payer?.name, t.payer?.phone]
      .map(esc)
      .join(","),
  )
  const blob = new Blob(["﻿" + [head.map(esc).join(","), ...lines].join("\n")], { type: "text/csv;charset=utf-8" })
  const a = document.createElement("a")
  a.href = URL.createObjectURL(blob)
  a.download = `transactions-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(a.href)
}

export default function TransactionsPage() {
  const projectId = useProjectStore((s) => s.currentProject?.id)
  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState<TransactionStatus | "all">("all")
  const [selected, setSelected] = useState<Transaction | null>(null)
  const debouncedSearch = useDebounce(search)

  useEffect(() => setPage(1), [debouncedSearch, status])

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["transactions", projectId, page, debouncedSearch, status],
    queryFn: () =>
      transactionsApi.getAll(projectId!, {
        page,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        status: status !== "all" ? status : undefined,
      }),
    enabled: !!projectId,
    placeholderData: keepPreviousData,
  })

  const rows = data?.data ?? []
  const pagination = data?.pagination

  return (
    <Page>
      <PageHeader
        title="Transactions"
        description={pagination ? `${pagination.totalItems} transaction${pagination.totalItems > 1 ? "s" : ""}` : "Tous les paiements du projet"}
        actions={
          <Button variant="outline" size="sm" disabled={!rows.length} onClick={() => exportCsv(rows)}>
            <Download /> Exporter la page (CSV)
          </Button>
        }
      />

      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[240px] flex-1 sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Rechercher une référence ou un ID provider"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            aria-label="Rechercher une transaction"
          />
        </div>
        <Select value={status} onValueChange={(v) => setStatus(v as TransactionStatus | "all")}>
          <SelectTrigger className="w-[180px]" aria-label="Filtrer par statut">
            <SelectValue placeholder="Statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            {(Object.keys(STATUS_META) as TransactionStatus[]).map((s) => (
              <SelectItem key={s} value={s}>{STATUS_META[s].label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="hidden grid-cols-[1.6fr_1fr_1fr_1fr_1fr] gap-4 border-b border-border px-5 py-3 md:grid">
          {["Payeur", "Provider", "Statut", "Date", "Montant"].map((h, i) => (
            <span key={h} className={`eyebrow ${i === 4 ? "text-right" : ""}`}>{h}</span>
          ))}
        </div>

        {isLoading ? (
          <div className="space-y-3 p-5">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-11 w-full" />)}</div>
        ) : rows.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title={debouncedSearch || status !== "all" ? "Aucun résultat" : "Pas encore de transaction"}
            description={debouncedSearch || status !== "all" ? "Essaie d'élargir ta recherche ou de changer de statut." : "Les paiements initiés via l'API ou un lien de paiement apparaîtront ici."}
          />
        ) : (
          <ul className={`divide-y divide-border transition-opacity ${isFetching ? "opacity-60" : ""}`}>
            {rows.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => setSelected(t)}
                  className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-3 text-left outline-none transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 md:grid-cols-[1.6fr_1fr_1fr_1fr_1fr]"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-primary">
                      {initials(t.payer?.name || t.payer?.phone)}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{t.payer?.name || t.payer?.phone || "Payeur inconnu"}</span>
                      <span className="block truncate font-mono text-[11px] text-muted-foreground">{t.reference}</span>
                    </span>
                  </span>
                  <span className="hidden md:block">
                    {t.provider && <ProviderDot code={t.provider.code} name={t.provider.name} />}
                  </span>
                  <span className="hidden md:block"><StatusPill status={t.status} /></span>
                  <span className="hidden text-sm text-muted-foreground md:block">
                    {new Date(t.createdAt).toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </span>
                  <span className="text-right">
                    <span className="num block text-sm font-semibold">{formatMoney(t.amount, t.currency)}</span>
                    <span className="mt-0.5 block md:hidden"><StatusPill status={t.status} /></span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Page {pagination.currentPage} sur {pagination.totalPages}</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={!pagination.hasPreviousPage}>
              <ChevronLeft /> Précédent
            </Button>
            <Button variant="outline" size="sm" onClick={() => setPage((p) => p + 1)} disabled={!pagination.hasNextPage}>
              Suivant <ChevronRight />
            </Button>
          </div>
        </div>
      )}

      {selected && (
        <TransactionDetailsDialog
          transaction={selected}
          open
          onOpenChange={(open) => !open && setSelected(null)}
        />
      )}
    </Page>
  )
}
