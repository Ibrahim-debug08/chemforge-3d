import { ELEMENTS } from '../data/elements'
import type { BuilderApi } from '../hooks/useBuilder'
import { describeCenter } from '../lib/geometry'
import type { VisualMode } from '../types'
import { Icon } from './Icons'
import { Inspector } from './Inspector'
import { ModeSwitcher } from './ModeSwitcher'
import { Palette } from './Palette'
import { MoleculeCanvas } from './three/MoleculeCanvas'

export function BuilderScreen({
  builder,
  visualMode,
  onVisualModeChange,
}: {
  builder: BuilderApi
  visualMode: VisualMode
  onVisualModeChange: (mode: VisualMode) => void
}) {
  const selectedAtom = builder.molecule.atoms.find((atom) => atom.id === builder.selectedAtomId)
  const selectedBond = builder.molecule.bonds.find((bond) => bond.id === builder.selectedBondId)
  const selectedCenter = selectedAtom ? describeCenter(builder.molecule, selectedAtom.id) : null
  const selectedInfo = selectedAtom ? ELEMENTS[selectedAtom.el] : null
  const empty = builder.molecule.atoms.length === 0

  return (
    <div className="grid grid-cols-1 gap-3 p-3 lg:h-[calc(100dvh-64px)] lg:grid-cols-[276px_minmax(0,1fr)_332px] lg:gap-3.5 lg:p-3.5 xl:grid-cols-[300px_minmax(0,1fr)_356px]">
      <div className="order-2 min-h-0 lg:order-1">
        <Palette builder={builder} visualMode={visualMode} />
      </div>

      <section className="panel relative order-1 min-h-[480px] overflow-hidden rounded-[1.35rem] border-white/[0.09] lg:order-2 lg:min-h-0">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(48,79,61,0.35),transparent_56%),radial-gradient(circle_at_84%_18%,rgba(94,234,212,0.08),transparent_42%),radial-gradient(circle_at_10%_90%,rgba(184,243,74,0.06),transparent_45%)]" />
        <div className="app-grid pointer-events-none absolute inset-0 opacity-70" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#050b12]/70 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#050b12]/85 to-transparent" />

        <MoleculeCanvas
          molecule={builder.molecule}
          visualMode={visualMode}
          selectedAtomId={builder.selectedAtomId}
          selectedBondId={builder.selectedBondId}
          onAtomClick={builder.selectAtom}
          onBondClick={builder.selectBond}
          onRelax={builder.relax}
          className="absolute inset-0 z-0 h-full w-full"
        />

        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col p-3">
          <div className="flex items-start justify-between gap-2">
            <ModeSwitcher mode={visualMode} onChange={onVisualModeChange} />
            <div className="flex flex-col items-end gap-1.5">
              <span className="pointer-events-auto flex items-center gap-2 rounded-lg border border-white/[0.09] bg-[#060c13]/80 px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.14em] text-slate-400 shadow-xl backdrop-blur-xl">
                <span className="animate-pulse-dot size-1 rounded-full bg-acid" />
                relaxation live
              </span>
              <span className="pointer-events-auto rounded-lg border border-white/[0.06] bg-[#060c13]/65 px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.12em] text-slate-600 backdrop-blur-md">
                drag · orbit / scroll · zoom
              </span>
            </div>
          </div>

          {empty && (
            <div className="pointer-events-none flex flex-1 items-center justify-center">
              <div className="animate-float max-w-md px-6 text-center">
                <div className="relative mx-auto mb-5 grid size-20 place-items-center rounded-3xl border border-acid/20 bg-acid/[0.06]">
                  <div className="absolute inset-2 rounded-full border border-dashed border-acid/25" />
                  <Icon name="atom" size={38} className="text-acid" strokeWidth={1.2} />
                  <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full border border-aqua/30 bg-[#081519] font-mono text-[7px] text-aqua">
                    e⁻
                  </span>
                </div>
                <h2 className="text-xl font-semibold tracking-tight text-white">Forge your first molecule</h2>
                <p className="mx-auto mt-2 max-w-sm text-balance text-[11px] leading-relaxed text-slate-400">
                  Pick an element from the palette. Every new atom auto-bonds to the selected atom, then the
                  spring field relaxes the structure into its real VSEPR shape.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                  <span className="chip border-acid/20 text-acid/80">1 · add atoms</span>
                  <span className="chip">2 · click to bond</span>
                  <span className="chip">3 · read angles</span>
                </div>
              </div>
            </div>
          )}

          <div className="mt-auto flex flex-col gap-2">
            {!empty && (selectedAtom || selectedBond) && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="pointer-events-auto flex items-center gap-2 rounded-lg border border-acid/20 bg-[#07120b]/85 px-2.5 py-1.5 font-mono text-[9px] text-acid/85 backdrop-blur-lg">
                  <span className="size-1 rounded-full bg-acid" />
                  {selectedAtom && selectedInfo
                    ? `${selectedInfo.name} selected · click another atom to bond`
                    : selectedBond
                      ? 'Bond selected · adjust order in the palette'
                      : ''}
                </span>
                {selectedCenter && (
                  <span className="pointer-events-auto rounded-lg border border-white/[0.08] bg-[#060c13]/80 px-2.5 py-1.5 font-mono text-[9px] text-slate-400 backdrop-blur-lg">
                    {selectedCenter.shape} ·{' '}
                    <span className="text-slate-200">
                      {selectedCenter.angles[0]?.degrees.toFixed(1) ?? '—'}°
                    </span>{' '}
                    live
                  </span>
                )}
              </div>
            )}
            <div className="flex items-end justify-between gap-3">
              <div className="pointer-events-none flex items-center gap-2 font-mono text-[8px] uppercase tracking-[0.12em] text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <span className="size-1.5 rounded-full bg-aqua/70" /> lone pair
                </span>
                <span className="hidden items-center gap-1 sm:inline-flex">
                  <span className="size-1.5 rounded-full bg-rose/70" /> δ dipole
                </span>
              </div>
              <span className="pointer-events-none rounded-md border border-white/[0.05] bg-black/25 px-2 py-1 font-mono text-[8px] text-slate-600 backdrop-blur">
                {builder.molecule.atoms.length} atoms / {builder.molecule.bonds.length} bonds
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="order-3 min-h-0">
        <Inspector builder={builder} visualMode={visualMode} />
      </div>
    </div>
  )
}
