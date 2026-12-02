import type React from "react"
import { SettingsNav } from "@/components/settings/settingsNav"
import { Page, PageHeader } from "@/components/shared/page-header"

const SettingsLayout = ({ children }: { children: React.ReactNode }) => (
  <Page>
    <PageHeader title="Paramètres" description="Ton profil, les redirections et les webhooks sortants du projet." />
    <div className="grid items-start gap-6 md:grid-cols-[200px_1fr]">
      <SettingsNav />
      <div className="grid min-w-0 gap-6">{children}</div>
    </div>
  </Page>
)

export default SettingsLayout
