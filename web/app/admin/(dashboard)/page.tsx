"use client"

import { useState } from "react"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Banknote,
  Clock,
  CreditCard,
  ReceiptText,
  ShieldCheck,
  TrendingUp,
  type LucideIcon,
} from "lucide-react"
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Page, PageHeader } from "@/components/shared/page-header"
import { StatusPill } from "@/components/shared/status-pill"
import { ProviderDot } from "@/components/shared/provider-dot"
import { EmptyState } from "@/components/shared/empty-state"
import { dashboardApi, type DashboardResponse } from "@/lib/api/dashboard"
import { useProjectStore } from "@/stores/project.store"
import { useAuthStore } from "./stores/auth/auth-store"
import { formatCompact, formatMoney, formatNumber, formatPercent, initials, providerColor, PROVIDER_META } from "@/lib/format"
import { cn } from "@/lib/utils"

type Range = "1d" | "7d" | "30d" | "90d"
const RANGES: { value: Range; label: string }[] = [
  { value: "1d", label: "Aujourd'hui" },
  { value: "7d", label: "7 jours" },
  { value: "30d", label: "30 jours" },
  { value: "90d", label: "90 jours" },
]

function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return <section className={cn("rounded-2xl border border-border bg-card p-5", className)}>{children}</section>
}

function Delta({ value }: { value?: number }) {
  if (value === undefined) return null
  const up = value >= 0
  const Icon = up ? ArrowUpRight : ArrowDownRight
  return (
    <span
      className={cn("inline-flex items-center gap-0.5 text-xs font-semibold", up ? "text-success" : "text-destructive")}
      title="Par rapport à la période précédente"
    >
      <Icon className="size-3.5" />
      {up ? "+" : ""}
      {formatPercent(value)}
    </span>
  )
}

function Kpi({
  icon: Icon,
  label,
  value,
  delta,
  loading,
}: {
  icon: LucideIcon
  label: string
  value: string
  delta?: number
  loading: boolean
}) {
  return (
    <Card>
      <div className="flex items-center justify-between">
        <span className="flex size-9 items-center justify-center rounded-lg bg-accent text-primary">
          <Icon className="size-4" />
        </span>
        {!loading && <Delta value={delta} />}
      </div>
      {loading ? (
        <Skeleton className="mt-5 h-8 w-32" />
      ) : (
        <p className="num mt-5 text-xl font-bold leading-none tracking-tight sm:text-[28px]">{value}</p>
      )}
      <p className="mt-2 text-sm text-muted-foreground">{label}</p>
    </Card>
  )
}

function dayLabel(iso: string, range: Range) {
  const d = new Date(iso + "T00:00:00Z")
  if (range === "1d" || range === "7d")
    return d.toLocaleDateString("fr-FR", { weekday: "short", timeZone: "UTC" }).replace(".", "")
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" })
}

function RevenueChart({ data, range }: { data: DashboardResponse; range: Range }) {
  const codes = data.providerStats.map((p) => p.code)
  const rows = data.series.map((p) => ({ ...p.byProvider, date: p.date, total: p.total }))
  const hasData = data.series.some((p) => p.total > 0)

  if (!hasData)
    return (
      <EmptyState
        icon={Banknote}
        title="Aucun encaissement sur la période"
        description="Les paiements réussis apparaîtront ici, jour par jour."
        className="h-[260px]"
      />
    )

  return (
    <div className="h-[260px]" role="img" aria-label="Encaissements par jour et par provider">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 8, right: 0, left: -8, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 4" />
          <XAxis
            dataKey="date"
            tickFormatter={(v) => dayLabel(v, range)}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            minTickGap={24}
          />
          <YAxis
            tickFormatter={(v) => formatCompact(v)}
            tickLine={false}
            axisLine={false}
            width={48}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
          />
          <Tooltip
            cursor={{ fill: "rgba(255,255,255,0.04)" }}
            content={({ active, payload, label }) => {
              if (!active || !payload?.length) return null
              return (
                <div className="rounded-xl border border-border bg-popover px-3 py-2 text-xs shadow-xl">
                  <p className="mb-1.5 font-semibold">{dayLabel(String(label), "30d")}</p>
                  {payload.map((p) => (
                    <p key={String(p.dataKey)} className="flex items-center justify-between gap-6">
                      <ProviderDot code={String(p.dataKey)} className="text-xs" />
                      <span className="num font-semibold">{formatMoney(Number(p.value))}</span>
                    </p>
                  ))}
                </div>
              )
            }}
          />
          {codes.map((code, i) => (
            <Bar
              key={code}
              dataKey={code}
              stackId="a"
              fill={providerColor(code)}
              radius={i === codes.length - 1 ? [4, 4, 0, 0] : 0}
              maxBarSize={28}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

function Donut({ data }: { data: DashboardResponse }) {
  const total = data.providerStats.reduce((s, p) => s + p.volume, 0)
  if (!total)
    return <EmptyState icon={CreditCard} title="Pas encore de volume" className="h-[220px]" />

  return (
    <>
      <div className="relative mx-auto h-[170px] w-[170px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data.providerStats}
              dataKey="volume"
              innerRadius={58}
              outerRadius={80}
              paddingAngle={2}
              stroke="none"
            >
              {data.providerStats.map((p) => (
                <Cell key={p.code} fill={providerColor(p.code)} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="num text-xl font-bold">{formatCompact(total)}</span>
          <span className="text-[11px] text-muted-foreground">F CFA</span>
        </div>
      </div>
      <ul className="mt-5 space-y-2.5">
        {data.providerStats.map((p) => (
          <li key={p.code} className="flex items-center justify-between text-sm">
            <ProviderDot code={p.code} name={p.name || PROVIDER_META[p.code]?.label} className="text-foreground" />
            <span className="num font-semibold">{formatPercent(p.percentage, 0)}</span>
          </li>
        ))}
      </ul>
    </>
  )
}

function Alerts({ alerts }: { alerts: DashboardResponse["alerts"] }) {
  const items: { tone: "warning" | "danger"; icon: LucideIcon; text: React.ReactNode; href?: string }[] = []

  if (alerts.noActiveProvider)
    items.push({
      tone: "danger",
      icon: AlertTriangle,
      text: <><b>Aucun provider actif</b> : impossible d'initier un paiement.</>,
      href: "/admin/providers",
    })
  if (alerts.misconfiguredProviders > 0)
    items.push({
      tone: "danger",
      icon: AlertTriangle,
      text: <><b>{alerts.misconfiguredProviders} provider{alerts.misconfiguredProviders > 1 ? "s" : ""}</b> actif{alerts.misconfiguredProviders > 1 ? "s" : ""} avec une configuration incomplète.</>,
      href: "/admin/providers",
    })
  if (alerts.expiringSoon > 0)
    items.push({
      tone: "warning",
      icon: Clock,
      text: <><b>{alerts.expiringSoon} paiement{alerts.expiringSoon > 1 ? "s" : ""}</b> en attente expire{alerts.expiringSoon > 1 ? "nt" : ""} dans l'heure.</>,
      href: "/admin/transactions",
    })
  if (alerts.failedLast24h > 0)
    items.push({
      tone: "danger",
      icon: AlertTriangle,
      text: <><b>{alerts.failedLast24h} paiement{alerts.failedLast24h > 1 ? "s" : ""}</b> échoué{alerts.failedLast24h > 1 ? "s" : ""} ou expiré{alerts.failedLast24h > 1 ? "s" : ""} sur 24 h.</>,
      href: "/admin/transactions",
    })

  if (!items.length)
    return (
      <div className="flex items-center gap-3 rounded-xl bg-success/10 p-3 text-sm text-success">
        <ShieldCheck className="size-4 shrink-0" />
        Tout est en ordre : rien à surveiller.
      </div>
    )

  return (
    <ul className="space-y-2">
      {items.map((it, i) => {
        const body = (
          <div
            className={cn(
              "flex items-start gap-3 rounded-xl p-3 text-sm",
              it.tone === "warning" ? "bg-warning/12 text-warning" : "bg-destructive/12 text-destructive",
            )}
          >
            <it.icon className="mt-0.5 size-4 shrink-0" />
            <span className="[&_b]:font-semibold">{it.text}</span>
          </div>
        )
        return <li key={i}>{it.href ? <Link href={it.href} className="block transition-opacity hover:opacity-80">{body}</Link> : body}</li>
      })}
    </ul>
  )
}

export default function DashboardPage() {
  const projectId = useProjectStore((s) => s.currentProject?.id)
  const user = useAuthStore((s) => s.user)
  const [range, setRange] = useState<Range>("30d")

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["dashboard", projectId, range],
    queryFn: () => dashboardApi.get(projectId!, { timeRange: range }),
    enabled: !!projectId,
    refetchInterval: 60_000,
  })

  const today = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })

  return (
    <Page>
      <PageHeader
        title={<>Bonjour {user?.firstName || user?.email?.split("@")[0]}</>}
        description={<span className="first-letter:uppercase">{today} · voici où en sont tes paiements</span>}
        actions={
          <div className="flex rounded-xl border border-border bg-card p-1" role="group" aria-label="Période">
            {RANGES.map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setRange(r.value)}
                aria-pressed={range === r.value}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors",
                  range === r.value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {r.label}
              </button>
            ))}
          </div>
        }
      />

      {isError ? (
        <Card>
          <EmptyState
            icon={AlertTriangle}
            title="Impossible de charger le tableau de bord"
            description="Vérifie que l'API est joignable, puis réessaie."
            action={<Button variant="outline" onClick={() => refetch()}>Réessayer</Button>}
          />
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
            <Kpi loading={isLoading} icon={Banknote} label="Encaissé" value={formatMoney(data?.stats.totalVolume ?? 0)} delta={data?.stats.growth.volume} />
            <Kpi loading={isLoading} icon={ReceiptText} label="Transactions" value={formatNumber(data?.stats.totalTransactions ?? 0)} delta={data?.stats.growth.transactions} />
            <Kpi loading={isLoading} icon={TrendingUp} label="Taux de réussite" value={formatPercent(data?.stats.successRate ?? 0)} delta={data?.stats.growth.successRate} />
            <Kpi loading={isLoading} icon={CreditCard} label="Panier moyen" value={formatMoney(Math.round(data?.quickStats.averageTransaction ?? 0))} />
          </div>

          <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
            <Card>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-[15px] font-semibold">Encaissements</h2>
                <div className="flex items-center gap-4">
                  {data?.providerStats.map((p) => <ProviderDot key={p.code} code={p.code} name={p.name} />)}
                </div>
              </div>
              {isLoading || !data ? <Skeleton className="h-[260px] w-full" /> : <RevenueChart data={data} range={range} />}
            </Card>
            <Card>
              <h2 className="mb-4 text-[15px] font-semibold">Moyens de paiement</h2>
              {isLoading || !data ? <Skeleton className="h-[260px] w-full" /> : <Donut data={data} />}
            </Card>
          </div>

          <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
            <Card className="p-0">
              <div className="flex items-center justify-between px-5 py-4">
                <h2 className="text-[15px] font-semibold">Dernières transactions</h2>
                <Link href="/admin/transactions" className="text-[13px] font-semibold text-primary hover:underline">
                  Tout voir
                </Link>
              </div>
              {isLoading ? (
                <div className="space-y-3 px-5 pb-5">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
              ) : data?.recentTransactions.length ? (
                <ul className="divide-y divide-border border-t border-border">
                  {data.recentTransactions.map((tx) => (
                    <li key={tx.id} className="flex items-center gap-4 px-5 py-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-primary">
                        {initials(tx.payer?.name || tx.payer?.phone)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{tx.payer?.name || tx.payer?.phone || "Payeur inconnu"}</p>
                        <p className="truncate font-mono text-[11px] text-muted-foreground">{tx.reference}</p>
                      </div>
                      <ProviderDot code={tx.provider.code} name={tx.provider.name} className="hidden md:inline-flex" />
                      <StatusPill status={tx.status} className="hidden sm:inline-flex" />
                      <div className="text-right">
                        <p className="num text-sm font-semibold">{formatMoney(tx.amount, tx.currency)}</p>
                        <p className="text-[11px] text-muted-foreground">{tx.timeAgo}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  icon={ReceiptText}
                  title="Pas encore de transaction"
                  description="Teste un paiement depuis la page Providers pour voir le flux de bout en bout."
                  action={<Button asChild size="sm"><Link href="/admin/providers">Configurer un provider</Link></Button>}
                />
              )}
            </Card>
            <Card>
              <h2 className="mb-4 text-[15px] font-semibold">À surveiller</h2>
              {isLoading || !data ? <Skeleton className="h-24 w-full" /> : <Alerts alerts={data.alerts} />}
            </Card>
          </div>
        </>
      )}
    </Page>
  )
}
