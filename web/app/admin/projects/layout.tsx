// app/app/organizations/layout.tsx
"use client";

import { ReactNode } from "react";

export default function ProjectsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <div className="relative z-10">
        <main className="flex-1 overflow-y-auto px-4 md:px-6 max-w-5xl mx-auto py-20 md:py-28">
          <div className="max-w-4xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
