"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowRightLeft, User, Webhook, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

const links: { name: string; href: string; icon: LucideIcon }[] = [
  { icon: User, name: "Mon profil", href: "/admin/settings" },
  { icon: ArrowRightLeft, name: "Redirections", href: "/admin/settings/redirects" },
  { icon: Webhook, name: "Webhooks", href: "/admin/settings/webhooks" },
]

export const SettingsNav = () => {
  const pathname = usePathname()
  return (
    <nav className="flex gap-1 overflow-x-auto md:grid md:gap-1" aria-label="Paramètres">
      {links.map((link) => {
        const active = link.href === pathname
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active ? "bg-accent text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <link.icon className="size-4" />
            {link.name}
          </Link>
        )
      })}
    </nav>
  )
}
