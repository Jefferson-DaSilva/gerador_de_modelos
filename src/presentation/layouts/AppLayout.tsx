import type { ReactNode } from 'react'

interface AppLayoutProps {
  children: ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="app-shell min-h-screen bg-gray-50 lg:h-[100dvh] lg:min-h-0 lg:overflow-hidden">
      <div className="mx-auto flex h-full w-full max-w-[1920px] flex-1 flex-col overflow-hidden px-4 lg:px-6">
        <main className="flex min-h-0 flex-1 flex-col pt-4 pb-2">{children}</main>
        <footer className="flex-shrink-0 border-t border-gray-200 bg-white py-1.5 text-center text-xs text-gray-500">
          Gerador de Documentos v1.0.0 — 100% Offline
        </footer>
      </div>
    </div>
  )
}
