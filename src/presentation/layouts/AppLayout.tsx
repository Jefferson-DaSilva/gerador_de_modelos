import type { ReactNode } from 'react'

interface AppLayoutProps {
  children: ReactNode
  title?: string
}

export function AppLayout({ children, title }: AppLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <div>
            <h1 className="text-lg font-bold text-gray-900">Gerador de Modelos</h1>
            {title && <p className="text-sm text-gray-500">{title}</p>}
          </div>
          <div className="flex items-center gap-2">
            <span
              className="flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800"
              title="Seus dados ficam apenas neste computador. Nenhuma informação é enviada para a internet."
            >
              <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
              Modo Offline
            </span>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
        {children}
      </main>
      <footer className="border-t border-gray-200 bg-white py-2 text-center text-xs text-gray-400">
        Gerador de Modelos v1.0.0 — 100% Offline
      </footer>
    </div>
  )
}
