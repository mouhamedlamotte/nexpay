"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ArrowLeftRight,
  ArrowRightLeft,
  CreditCard,
  LayoutGrid,
  Settings2,
  Users,
  Webhook,
  type LucideIcon,
} from "lucide-react"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { Logo } from "@/components/brand/logo"
import { ProjectSwitcher } from "@/components/project-switcher"
import { useAppStore } from "@/stores/app.store"
import { cn } from "@/lib/utils"

type NavItem = { name: string; href: string; icon: LucideIcon; exact?: boolean }

const groups: { label: string; items: NavItem[] }[] = [
  {
    label: "Paiements",
    items: [
      { name: "Tableau de bord", href: "/admin", icon: LayoutGrid, exact: true },
      { name: "Transactions", href: "/admin/transactions", icon: ArrowLeftRight },
    ],
  },
  {
    label: "Intégration",
    items: [
      { name: "Providers", href: "/admin/providers", icon: CreditCard },
      { name: "Webhooks", href: "/admin/settings/webhooks", icon: Webhook },
      { name: "Redirections", href: "/admin/settings/redirects", icon: ArrowRightLeft },
    ],
  },
  {
    label: "Compte",
    items: [
      { name: "Utilisateurs", href: "/admin/users", icon: Users },
      { name: "Mon profil", href: "/admin/settings", icon: Settings2, exact: true },
    ],
  },
]

function isActive(pathname: string, item: NavItem) {
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + "/")
}

function NavContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const [host, setHost] = useState("")
  useEffect(() => setHost(window.location.host), [])

  return (
    <div className="flex h-full flex-col gap-5 p-3">
      <div className="px-2 pt-2">
        <Logo />
      </div>

      <ProjectSwitcher variant="card" />

      <nav className="flex-1 space-y-5 overflow-y-auto" aria-label="Navigation principale">
        {groups.map((group) => (
          <div key={group.label} className="space-y-1">
            <p className="eyebrow px-3 pb-1">{group.label}</p>
            {group.items.map((item) => {
              const active = isActive(pathname, item)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <item.icon className="size-4 shrink-0" />
                  {item.name}
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      <div className="rounded-xl border border-sidebar-border p-3">
        <div className="flex items-center justify-between">
          <span className="eyebrow">Instance</span>
          <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
            <span className="animate-pulse-dot size-1.5 rounded-full bg-primary" />
            En ligne
          </span>
        </div>
        <p className="mt-2 text-sm font-semibold">Auto-hébergée</p>
        <p className="truncate font-mono text-[11px] text-muted-foreground">{host || "—"}</p>
      </div>
    </div>
  )
}

export function AppSidebar() {
  const mobileNavOpen = useAppStore((s) => s.mobileNavOpen)
  const setMobileNavOpen = useAppStore((s) => s.setMobileNavOpen)

  return (
    <>
      <aside className="hidden w-[248px] shrink-0 border-r border-sidebar-border bg-sidebar lg:block">
        <NavContent />
      </aside>

      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent side="left" className="w-[280px] border-sidebar-border bg-sidebar p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <NavContent onNavigate={() => setMobileNavOpen(false)} />
        </SheetContent>
      </Sheet>
    </>
  )
}
