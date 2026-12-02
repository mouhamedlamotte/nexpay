import type { TransactionStatus } from "@/lib/types"

const nf = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 })

/** DM Sans n'a pas de glyphe pour l'espace fine insécable de fr-FR : on la remplace par une espace normale. */
const sp = (s: string) => s.replace(/[\u202f\u00a0]/g, " ")

/** 4 812 300 F — le franc CFA s'écrit « F » dans l'interface. */
export function formatMoney(amount: number, currency = "XOF") {
  if (currency === "XOF") return `${sp(nf.format(amount))} F`
  return sp(new Intl.NumberFormat("fr-FR", { style: "currency", currency }).format(amount))
}

/** 4,8 M / 12,5 k pour les grands chiffres des axes et des centres de graphique. */
export function formatCompact(amount: number) {
  return sp(new Intl.NumberFormat("fr-FR", { notation: "compact", maximumFractionDigits: 1 }).format(amount))
}

export function formatNumber(n: number) {
  return sp(nf.format(n))
}

export function formatPercent(n: number, digits = 1) {
  return `${sp(new Intl.NumberFormat("fr-FR", { maximumFractionDigits: digits }).format(n))} %`
}

export function initials(name?: string | null) {
  if (!name) return "··"
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("")
}

export const STATUS_META: Record<
  TransactionStatus,
  { label: string; tone: "success" | "warning" | "danger" | "neutral" }
> = {
  SUCCEEDED: { label: "Réussie", tone: "success" },
  PENDING: { label: "En attente", tone: "warning" },
  FAILED: { label: "Échouée", tone: "danger" },
  CANCELLED: { label: "Annulée", tone: "neutral" },
  EXPIRED: { label: "Expirée", tone: "neutral" },
  REFUNDED: { label: "Remboursée", tone: "neutral" },
}

export const PROVIDER_META: Record<string, { label: string; color: string }> = {
  wave: { label: "Wave", color: "var(--wave)" },
  om: { label: "Orange Money", color: "var(--om)" },
}

export function providerColor(code: string) {
  return PROVIDER_META[code]?.color ?? "var(--muted-foreground)"
}
