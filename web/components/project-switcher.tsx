"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { ChevronsUpDown, Cog, Store } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useProjectStore } from "@/stores/project.store"
import { useAppStore } from "@/stores/app.store"
import { projectsApi } from "@/lib/api/projects"
import type { Project } from "@/lib/types"

export function ProjectSwitcher({ variant = "card" }: { variant?: "card" }) {
  const { currentProject, setCurrentProject } = useProjectStore()
  const { setLoading, setLoadingPhase } = useAppStore()

  const { data } = useQuery({
    queryKey: ["projects"],
    queryFn: () => projectsApi.getAll({ limit: 50 }),
  })
  const projects = data?.data || []

  const handleProjectChange = (project: Project) => {
    if (project.id === currentProject?.id) return
    setLoadingPhase("PROJECT")
    setLoading(true)
    setCurrentProject(project)
    window.location.reload()
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex w-full items-center gap-3 rounded-xl border border-sidebar-border bg-card p-2.5 text-left outline-none transition-colors hover:border-input focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
            <Store className="size-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{currentProject?.name ?? "Projet"}</span>
            <span className="block text-[11px] text-muted-foreground">
              {projects.length} projet{projects.length > 1 ? "s" : ""}
            </span>
          </span>
          <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-[232px]">
        <DropdownMenuLabel className="eyebrow">Projets</DropdownMenuLabel>
        {projects.map((project) => (
          <DropdownMenuItem
            key={project.id}
            onClick={() => handleProjectChange(project)}
            className="gap-2.5"
          >
            <span className="flex size-6 items-center justify-center rounded-md bg-accent text-primary">
              <Store className="size-3.5" />
            </span>
            <span className="flex-1 truncate">{project.name}</span>
            {project.id === currentProject?.id && <span className="size-1.5 rounded-full bg-primary" />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/admin/projects" className="gap-2.5">
            <Cog className="size-4" />
            Gérer les projets
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
