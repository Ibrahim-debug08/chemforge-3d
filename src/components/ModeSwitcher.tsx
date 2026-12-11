import type { VisualMode } from '../types'
import { Icon, type IconName } from './Icons'

const MODES: { id: VisualMode; label: string; icon: IconName; hint: string }[] = [
  { id: 'ball', label: 'Ball & Stick', icon: 'ball', hint: 'covalent radii' },
  { id: 'space', label: 'Space-Filling', icon: 'sphere', hint: 'van der Waals' },
  { id: 'cloud', label: 'Electron Cloud', icon: 'cloud', hint: 'density shader' },
  { id: 'dipole', label: 'Polarity', icon: 'dipole', hint: 'dipole + δ charges' },
]

export function ModeSwitcher({
  mode,
  onChange,
}: {
  mode: VisualMode
  onChange: (mode: VisualMode) => void
}) {
  return (
    <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-white/[0.09] bg-[#060c13]/85 p-1 shadow-2xl backdrop-blur-xl">
      {MODES.map((item) => {
        const active = mode === item.id
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            title={`${item.label} — ${item.hint}`}
            className={`group flex items-center gap-2 rounded-lg px-2.5 py-2 transition ${
              active
                ? 'bg-acid/12 text-acid ring-1 ring-inset ring-acid/25'
                : 'text-slate-500 hover:bg-white/[0.05] hover:text-slate-200'
            }`}
          >
            <Icon name={item.icon} size={15} />
            <span className="hidden text-[10px] font-medium lg:inline">{item.label}</span>
          </button>
        )
      })}
    </div>
  )
}
