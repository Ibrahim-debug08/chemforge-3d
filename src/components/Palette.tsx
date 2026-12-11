import { ELEMENTS } from '../data/elements'
import type { BuilderApi } from '../hooks/useBuilder'
import type { BondOrder, VisualMode } from '../types'
import { PALETTE_SYMBOLS } from '../types'
import { Icon } from './Icons'

const BOND_OPTIONS: { order: BondOrder; label: string; hint: string }[] = [
  { order: 1, label: 'Single', hint: 'σ bond' },
  { order: 2, label: 'Double', hint: 'σ + π' },
  { order: 3, label: 'Triple', hint: 'σ + 2π' },
]

function BondGlyph({ order }: { order: BondOrder }) {
  return (
    <span className="flex h-5 w-6 flex-col items-center justify-center gap-[3px]">
      {Array.from({ length: order }).map((_, index) => (
        <span key={index} className="h-[1.5px] w-5 rounded-full bg-current" />
      ))}
    </span>
  )
}

export function Palette({
  builder,
  visualMode,
}: {
  builder: BuilderApi
  visualMode: VisualMode
}) {
  const selected = builder.molecule.atoms.find((atom) => atom.id === builder.selectedAtomId)
  const selectedInfo = selected ? ELEMENTS[selected.el] : null
  const atomCount = builder.molecule.atoms.length
  const bondCount = builder.molecule.bonds.length

  return (
    <div className="scroll-thin flex h-full min-h-0 flex-col gap-3 overflow-y-auto pr-0.5">
      <section className="panel shrink-0 p-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="eyebrow">Atom source</div>
            <h2 className="mt-2 text-sm font-semibold text-slate-100">Periodic Palette</h2>
          </div>
          <span className="chip">{atomCount} / ∞</span>
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
          Click an element to place it. With an atom selected, the new atom auto-bonds.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {PALETTE_SYMBOLS.map((symbol) => {
            const info = ELEMENTS[symbol]
            return (
              <button
                key={symbol}
                type="button"
                onClick={() => builder.addAtom(symbol)}
                className="group relative overflow-hidden rounded-xl border border-white/[0.07] bg-white/[0.022] p-2.5 text-left transition hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.05]"
                title={`${info.name} — ${info.blurb}`}
              >
                <span
                  className="absolute inset-y-0 left-0 w-[2px] opacity-80"
                  style={{ backgroundColor: info.color }}
                />
                <div className="flex items-start justify-between pl-1">
                  <span className="text-[17px] font-semibold leading-none tracking-tight" style={{ color: info.color }}>
                    {symbol}
                  </span>
                  <span className="font-mono text-[8px] text-slate-600">{info.atomicNumber}</span>
                </div>
                <div className="mt-1 pl-1 text-[9px] text-slate-500">{info.name}</div>
                <div className="mt-2 flex items-center gap-1 pl-1">
                  {Array.from({ length: info.maxBonds }).map((_, index) => (
                    <span
                      key={index}
                      className="size-1 rounded-full opacity-70"
                      style={{ backgroundColor: info.color }}
                    />
                  ))}
                  <span className="ml-1 font-mono text-[8px] text-slate-600">val</span>
                </div>
              </button>
            )
          })}
        </div>
        <div className="mt-2 flex items-center gap-2 rounded-lg border border-white/[0.06] bg-black/20 px-2.5 py-2">
          <span className="size-1.5 rounded-full bg-acid" />
          <span className="truncate text-[10px] text-slate-400">
            {selectedInfo ? (
              <>
                Bonding from <span style={{ color: selectedInfo.color }}>{selectedInfo.name}</span>
              </>
            ) : (
              'No atom selected — free placement'
            )}
          </span>
        </div>
      </section>

      <section className="panel shrink-0 p-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="eyebrow">Bond tool</div>
            <h2 className="mt-2 text-sm font-semibold text-slate-100">Covalent order</h2>
          </div>
          <Icon name="atom" size={16} className="text-slate-600" />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {BOND_OPTIONS.map((option) => {
            const active = builder.bondOrder === option.order
            return (
              <button
                key={option.order}
                type="button"
                onClick={() => builder.setBondOrder(option.order)}
                className={`flex flex-col items-center gap-1 rounded-lg border py-2.5 transition ${
                  active
                    ? 'border-acid/35 bg-acid/10 text-acid'
                    : 'border-white/[0.06] bg-white/[0.02] text-slate-400 hover:border-white/15 hover:text-slate-200'
                }`}
                title={option.hint}
              >
                <BondGlyph order={option.order} />
                <span className="text-[10px] font-medium">{option.label}</span>
                <span className="font-mono text-[8px] text-slate-600">{option.hint}</span>
              </button>
            )
          })}
        </div>
        <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
          Click two atoms in the scene to bond them. Clicking an existing bond selects it for editing.
        </p>
      </section>

      <section className="panel shrink-0 p-4">
        <div className="eyebrow">Quick chemistry</div>
        <button
          type="button"
          onClick={builder.saturate}
          className="mt-3 flex w-full items-center justify-between rounded-xl border border-acid/25 bg-acid/[0.08] px-3 py-2.5 text-left transition hover:bg-acid/[0.13]"
        >
          <span className="flex items-center gap-2.5">
            <span className="grid size-7 place-items-center rounded-full border border-acid/30 bg-acid/10 text-acid">
              <span className="text-[11px] font-semibold">H</span>
            </span>
            <span>
              <span className="block text-xs font-semibold text-acid">Saturate H</span>
              <span className="block text-[9px] text-acid/55">fill every open valence</span>
            </span>
          </span>
          <Icon name="sparkles" size={15} className="text-acid/60" />
        </button>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={builder.deleteSelected}
            className="flex items-center justify-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.02] py-2.5 text-[10px] font-medium text-slate-400 transition hover:border-rose/30 hover:text-rose"
          >
            <Icon name="trash" size={13} />
            Delete
          </button>
          <button
            type="button"
            onClick={builder.clear}
            className="flex items-center justify-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.02] py-2.5 text-[10px] font-medium text-slate-400 transition hover:border-white/20 hover:text-slate-200"
          >
            <Icon name="rotate" size={13} />
            Clear
          </button>
        </div>
      </section>

      <section className="panel mt-auto shrink-0 p-4">
        <div className="flex items-center justify-between">
          <span className="eyebrow">Molecule readout</span>
          <span className="chip">{visualMode} view</span>
        </div>
        <div className="mt-3 flex items-end justify-between gap-3">
          <div>
            <div className="font-mono text-xl font-medium tracking-tight text-white">
              {builder.formula || '—'}
            </div>
            <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">
              {atomCount} atoms · {bondCount} bonds
            </div>
          </div>
          <div className="flex -space-x-1">
            {Array.from(
              new Set(builder.molecule.atoms.map((atom) => atom.el)),
            )
              .slice(0, 5)
              .map((el) => (
                <span
                  key={el}
                  className="grid size-5 place-items-center rounded-full border border-[#0a111a] text-[8px] font-semibold text-[#071007]"
                  style={{ backgroundColor: ELEMENTS[el].color }}
                >
                  {el}
                </span>
              ))}
          </div>
        </div>
      </section>
    </div>
  )
}
