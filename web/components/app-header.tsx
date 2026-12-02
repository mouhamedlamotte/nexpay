"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { deleteCookie } from "cookies-next"
import { LogOut, Menu, Settings2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { LogoMark } from "@/components/brand/logo"
import { useAuthStore } from "@/app/admin/(dashboard)/stores/auth/auth-store"
import { useAppStore } from "@/stores/app.store"
import { initials } from "@/lib/format"

export function AppHeader() {
  const { setLoadingPhase, setLoading, setMobileNavOpen } = useAppStore()
  const pathname = usePathname()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(" ") || user?.email || ""

  const handleLogout = () => {
    setLoadingPhase("AUTHENTIFICATION")
    setLoading(true)
    deleteCookie("access_token")
    setTimeout(() => {
      logout()
      window.location.href = "/auth/login?next=" + encodeURIComponent(pathname)
    }, 600)
  }

  return (
    <header className="z-40 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-background/80 px-4 backdrop-blur md:px-8">
      <div className="flex items-center gap-3 lg:hidden">
        <Button variant="ghost" size="icon" onClick={() => setMobileNavOpen(true)} aria-label="Ouvrir le menu">
          <Menu className="size-5" />
        </Button>
        <LogoMark className="size-7" />
      </div>
      <div className="hidden lg:block" />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="flex items-center gap-2.5 rounded-full border border-border bg-card py-1 pl-1 pr-3 outline-none transition-colors hover:border-input focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              {initials(fullName)}
            </span>
            <span className="hidden text-left leading-tight sm:block">
              <span className="block max-w-[160px] truncate text-[13px] font-semibold">{fullName}</span>
              <span className="block text-[11px] text-muted-foreground">
                {user?.isSuperUser ? "Administrateur" : "Membre"}
              </span>
            </span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="truncate font-normal text-muted-foreground">{user?.email}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/admin/settings" className="gap-2.5">
              <Settings2 className="size-4" />
              Mon profil
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleLogout} className="gap-2.5 text-destructive focus:text-destructive">
            <LogOut className="size-4" />
            Se déconnecter
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}
