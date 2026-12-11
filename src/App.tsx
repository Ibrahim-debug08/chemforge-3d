import { useState } from 'react'
import { BuilderScreen } from './components/BuilderScreen'
import { Header, type AppTab } from './components/Header'
import { MissionsScreen } from './components/MissionsScreen'
import { ReactionTheatre } from './components/ReactionTheatre'
import { Toast } from './components/Toast'
import { useBuilder } from './hooks/useBuilder'
import type { VisualMode } from './types'

function App() {
  const [tab, setTab] = useState<AppTab>('builder')
  const [visualMode, setVisualMode] = useState<VisualMode>('ball')
  const builder = useBuilder()

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-lab text-slate-200">
      <div className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_50%_-10%,rgba(94,234,212,0.09),transparent_46%),radial-gradient(ellipse_at_100%_100%,rgba(184,243,74,0.045),transparent_38%),radial-gradient(ellipse_at_0%_60%,rgba(244,114,182,0.04),transparent_34%)]" />
      <div className="pointer-events-none fixed inset-0 z-0 bg-[linear-gradient(180deg,rgba(5,9,15,0)_0%,rgba(5,9,15,0.4)_100%)]" />

      <div className="relative z-10">
        <Header
          tab={tab}
          onTabChange={setTab}
          atomCount={builder.molecule.atoms.length}
          formula={builder.formula}
        />
        <main>
          {tab === 'builder' && (
            <BuilderScreen
              builder={builder}
              visualMode={visualMode}
              onVisualModeChange={setVisualMode}
            />
          )}
          {tab === 'reactions' && <ReactionTheatre />}
          {tab === 'missions' && (
            <MissionsScreen
              builder={builder}
              visualMode={visualMode}
              onOpenBuilder={() => setTab('builder')}
            />
          )}
        </main>
      </div>

      {builder.toast && <Toast toast={builder.toast} onDismiss={builder.dismissToast} />}
    </div>
  )
}

export default App
