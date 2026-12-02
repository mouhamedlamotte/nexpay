import { Logo } from "@/components/brand/logo"

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background p-4 text-center">
      <Logo />
      <div>
        <p className="font-mono text-sm text-primary">404</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight">Page introuvable</h1>
        <p className="mt-3 text-muted-foreground">Cette page n'existe pas ou a été déplacée.</p>
      </div>
    </div>
  )
}
