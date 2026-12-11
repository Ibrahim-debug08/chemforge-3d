import { Icon, type IconName } from './Icons'

export type AppTab = 'builder' | 'reactions' | 'missions'

const TABS: { id: AppTab; label: string; short: string; icon: IconName }[] = [
  { id: 'builder', label: 'Builder', short: 'Build', icon: 'flask' },
  { id: 'reactions', label: 'Reaction Theatre', short: 'React', icon: 'play' },
  { id: 'missions', label: 'Lab Missions', short: 'Missions', icon: 'target' },
]

export function Header({
  tab,
  onTabChange,
  atomCount,
  formula,
}: {
  tab: AppTab
  onTabChange: (tab: AppTab) => void
  atomCount: number
  formula: string
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#05090f]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1840px] items-center gap-2 px-3 sm:gap-3 sm:px-5 lg:px-6">
        <div className="flex items-center gap-3">
          <div className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-xl border border-acid/30 bg-acid text-[#0a1204] shadow-[0_0_28px_-8px_rgba(184,243,74,0.65)]">
            <Icon name="flask" size={20} strokeWidth={1.9} />
            <span className="absolute inset-x-0 bottom-0 h-px bg-white/50" />
          </div>
          <div className="leading-none">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[15px] font-semibold tracking-[-0.02em] text-white">ChemForge</span>
              <span className="hidden rounded-sm border border-acid/30 bg-acid/10 px-1 py-0.5 font-mono text-[8px] font-medium text-acid sm:inline">
                3D
              </span>
            </div>
            <div className="mt-1 hidden font-mono text-[9px] uppercase tracking-[0.18em] text-slate-500 sm:block">
              Molecular Systems Lab
            </div>
          </div>
        </div>

        <nav className="ml-auto flex items-center gap-0.5 rounded-xl border border-white/[0.07] bg-white/[0.025] p-1 sm:gap-1 lg:ml-8">
          {TABS.map((item) => {
            const active = tab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex items-center gap-1.5 rounded-lg px-2 py-2 text-[11px] font-medium transition sm:gap-2 sm:px-3.5 sm:text-xs ${
                  active
                    ? 'bg-white/[0.08] text-white shadow-sm ring-1 ring-inset ring-white/10'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                }`}
              >
                <Icon name={item.icon} size={14} className={active ? 'text-acid' : ''} />
                <span className="hidden md:inline">{item.label}</span>
                <span className="md:hidden">{item.short}</span>
              </button>
            )
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <span className="hidden items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1.5 xl:flex">
            <span className="animate-pulse-dot size-1.5 rounded-full bg-acid" />
            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-slate-400">
              VSEPR engine live
            </span>
          </span>
          <span className="hidden rounded-lg border border-white/[0.07] bg-white/[0.025] px-2.5 py-1.5 font-mono text-[10px] text-slate-300 sm:inline-flex">
            {formula || 'empty'}
          </span>
          <span className="hidden rounded-lg border border-white/[0.07] bg-white/[0.025] px-2.5 py-1.5 font-mono text-[10px] text-slate-400 sm:inline-flex">
            <span className="text-acid">{atomCount}</span> atoms
          </span>
        </div>
      </div>
    </header>
  )
}
