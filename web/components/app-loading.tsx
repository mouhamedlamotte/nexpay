"use client"

import { Logo } from "@/components/brand/logo"
import { useAppStore } from "@/stores/app.store"

const MESSAGES = {
  INITIALISATION: "Initialisation…",
  AUTHENTIFICATION: "Authentification…",
  PROJECT: "Chargement du projet…",
  FINALISATION: "Finalisation…",
} as const

const AppLoading = () => {
  const { isAppLoading, loadingPhase } = useAppStore()
  if (!isAppLoading) return null

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-background"
      role="status"
      aria-live="polite"
    >
      <Logo className="[&_span:first-child]:size-12 [&_span:last-child]:text-3xl" />
      <div className="h-0.5 w-40 overflow-hidden rounded-full bg-muted">
        <div className="animate-pulse-dot h-full w-1/2 rounded-full bg-primary" />
      </div>
      <p className="eyebrow">{loadingPhase ? MESSAGES[loadingPhase] : "Chargement…"}</p>
    </div>
  )
}

export default AppLoading
