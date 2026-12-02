"use client"

import { Suspense } from "react"
import { Logo } from "@/components/brand/logo"
import LoginForm from "@/components/auth/login-form"

const points = [
  ["Une seule API", "Wave et Orange Money derrière le même appel."],
  ["Webhooks signés", "Chaque confirmation est vérifiée avant d'être transmise."],
  ["Auto-hébergé", "Tes clés et tes données restent sur ton serveur."],
]

export default function LoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <aside className="relative hidden overflow-hidden border-r border-border bg-sidebar p-12 lg:flex lg:flex-col lg:justify-between">
        <Logo />
        <div className="max-w-md">
          <p className="eyebrow mb-4">Agrégateur de paiement mobile</p>
          <h2 className="text-5xl font-bold leading-[1.05] tracking-tight">
            Encaisse en Afrique de l'Ouest,{" "}
            <span className="text-primary">sans te battre</span> avec chaque provider.
          </h2>
          <ul className="mt-10 space-y-5">
            {points.map(([t, d]) => (
              <li key={t} className="flex gap-3">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                <p className="text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">{t}.</span> {d}
                </p>
              </li>
            ))}
          </ul>
        </div>
        <p className="font-mono text-xs text-muted-foreground">open source · github.com/mouhamedlamotte/nexpay</p>
      </aside>

      <main className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <Logo className="mb-10 lg:hidden" />
          <h1 className="text-3xl font-bold tracking-tight">Connexion</h1>
          <p className="mb-8 mt-2 text-sm text-muted-foreground">Accède au tableau de bord de ton instance.</p>
          <Suspense fallback={null}>
            <LoginForm />
          </Suspense>
        </div>
      </main>
    </div>
  )
}
