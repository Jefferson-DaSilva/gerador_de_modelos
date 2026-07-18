import { useState } from 'react'
import { AppLayout } from '@presentation/layouts/AppLayout'
import { DashboardPage } from '@presentation/pages/DashboardPage'
import { SettingsPage } from '@presentation/pages/SettingsPage'
import { ToastContainer } from '@presentation/components/ui/Toast'

type Route = 'dashboard' | 'settings'

export function AppRouter() {
  const [route, setRoute] = useState<Route>('dashboard')

  return (
    <>
      <AppLayout>
        <nav className="flex flex-shrink-0 items-center gap-1 border-b border-gray-200 bg-white px-2">
          <button
            onClick={() => setRoute('dashboard')}
            className={`border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
              route === 'dashboard'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Gerador de Documentos
          </button>
          <button
            onClick={() => setRoute('settings')}
            className={`border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
              route === 'settings'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            Configurações
          </button>
        </nav>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {route === 'dashboard' && <DashboardPage />}
          {route === 'settings' && <SettingsPage />}
        </div>
      </AppLayout>

      <ToastContainer />
    </>
  )
}
