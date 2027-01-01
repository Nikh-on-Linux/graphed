"use client"
import { SidebarProvider } from '@/components/ui/sidebar'
import React from 'react'
import { useSidePanelStore } from '@/lib/stores/sidepanel.store.lib'
import { AppSidebar } from '@/components/app-sidebar'
function AppLayout({ children }: { children: React.ReactNode }) {
  const isOpen = useSidePanelStore((s) => s.isOpen);
  return (
    <SidebarProvider
      defaultOpen={false}
      open={isOpen}
      style={{ "--sidebar-width": "350px" } as React.CSSProperties}
    >
      <main className="flex h-screen w-full min-w-0 overflow-hidden">
        <AppSidebar />
        <div className="min-w-0 flex-1">{children}</div>
      </main>
    </SidebarProvider>
  )
}

export default AppLayout