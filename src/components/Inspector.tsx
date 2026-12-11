import { ELEMENTS } from '../data/elements'
import type { BuilderApi } from '../hooks/useBuilder'
import {
  bondOrderSum,
  bondLength,
  formalCharge,
  freeValence,
  lonePairCount,
  molecularDipole,
  partialCharges,
} from '../lib/chemistry'
import { allCenters, describeCenter } from '../lib/geometry'
import type { CenterGeometry, VisualMode } from '../types'
import { Icon } from './Icons'

function shapeTone(shape: string): string {
  if (shape === 'Tetrahedral') return 'border-acid/30 bg-acid/10 text-acid'
  if (shape === 'Trigonal Planar') return 'border-aqua/30 bg-aqua/10 text-aqua'
  if (shape === 'Bent') return 'border-ember/30 bg-ember/10 text-ember'
  if (shape === 'Linear') return 'border-sky-400/30 bg-sky-400/10 text-sky-300'
  if (shape === 'Trigonal Pyramidal') return 'border-violet-400/30 bg-violet-400/10 text-violet-300'
  return 'border-slate-400/25 bg-slate-400/10 text-slate-300'
}

function equationAngle(builder: BuilderApi, center: CenterGeometry, a: string, b: string): string {
  const symbol = (id: string) => {
    const atom = builder.molecule.atoms.find((item) => item.id === id)
    return atom ? ELEMENTS[atom.el].symbol : '?'
  }
  const centerAtom = builder.molecule.atoms.find((item) => item.id === center.atomId)
  return `${symbol(a)}–${centerAtom ? ELEMENTS[centerAtom.el].symbol : '?'}–${symbol(b)}`
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string
  value: string | number
  accent?: string
}) {
  return (
    <div className="rounded-lg border border-white/[0.06] bg-black/20 px-2.5 py-2">
      <div className="font-mono text-[8px] uppercase tracking-[0.12em] text-slate-600">{label}</div>
      <div className={`mt-1 font-mono text-xs ${accent ?? 'text-slate-200'}`}>{value}</div>
    </div>
  )
}

export function Inspector({
  builder,
  visualMode: _visualMode,
}: {
  builder: BuilderApi
  visualMode: VisualMode
}) {
  const mol = builder.molecule
  const selectedAtom = mol.atoms.find((atom) => atom.id === builder.selectedAtomId)
  const selectedBond = mol.bonds.find((bond) => bond.id === builder.selectedBondId)
  const selectedInfo = selectedAtom ? ELEMENTS[selectedAtom.el] : null
  const selectedGeometry = selectedAtom ? describeCenter(mol, selectedAtom.id) : null
  const centers = allCenters(mol)
  const dipole = molecularDipole(mol)
  const charges = partialCharges(mol)
  const selectedPartial = selectedAtom ? charges[selectedAtom.id] ?? 0 : 0
  const angleCount = centers.reduce((sum, center) => sum + center.angles.length, 0)
  const chargeList = mol.atoms
    .map((atom) => ({ atom, charge: charges[atom.id] ?? 0 }))
    .filter((entry) => Math.abs(entry.charge) >= 0.05)
    .sort((a, b) => Math.abs(b.charge) - Math.abs(a.charge))
    .slice(0, 6)

  const bondA = selectedBond ? mol.atoms.find((atom) => atom.id === selectedBond.a) : undefined
  const bondB = selectedBond ? mol.atoms.find((atom) => atom.id === selectedBond.b) : undefined
  const bondDistance =
    bondA && bondB ? Math.hypot(...bondA.pos.map((value, index) => value - bondB.pos[index])) : 0

  return (
    <aside className="scroll-thin flex h-full min-h-0 flex-col gap-3 overflow-y-auto pr-0.5">
      <section className="panel shrink-0 p-4">
        <div className="flex items-center justify-between">
          <span className="eyebrow">Molecular readout</span>
          <span className="flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.14em] text-slate-500">
            <span className="animate-pulse-dot size-1 rounded-full bg-acid" />
            live
          </span>
        </div>
        <div className="mt-3 flex items-end justify-between gap-3">
          <div>
            <div className="font-mono text-2xl font-medium tracking-tight text-white">
              {builder.formula || 'empty'}
            </div>
            <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-slate-500">
              {mol.atoms.length} atoms · {mol.bonds.length} bonds · {angleCount} angles
            </div>
          </div>
          <span
            className={`rounded-full border px-2 py-1 font-mono text-[9px] ${
              dipole.polar
                ? 'border-rose/30 bg-rose/10 text-rose'
                : 'border-white/10 bg-white/[0.03] text-slate-400'
            }`}
          >
            {dipole.polar ? 'POLAR' : 'NON-POLAR'}
          </span>
        </div>
        <div className="mt-3">
          <div className="flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.12em] text-slate-500">
            <span>net dipole</span>
            <span className={dipole.polar ? 'text-rose' : 'text-slate-400'}>
              μ {dipole.magnitude.toFixed(2)}
            </span>
          </div>
          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-rose/40 via-rose to-rose"
              style={{ width: `${Math.min(100, dipole.magnitude * 180)}%` }}
            />
          </div>
        </div>
      </section>

      {selectedBond && bondA && bondB ? (
        <section className="panel shrink-0 p-4">
          <div className="flex items-center justify-between">
            <span className="eyebrow">Selected bond</span>
            <button type="button" onClick={builder.deleteSelected} className="icon-btn !size-6" title="Delete bond">
              <Icon name="trash" size={11} />
            </button>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <div className="flex items-center gap-1">
              <span
                className="grid size-9 place-items-center rounded-lg border border-white/10 text-sm font-semibold"
                style={{ color: ELEMENTS[bondA.el].color, backgroundColor: `${ELEMENTS[bondA.el].color}14` }}
              >
                {bondA.el}
              </span>
              <span className="w-8 text-center font-mono text-xs text-slate-500">
                {selectedBond.order === 1 ? '—' : selectedBond.order === 2 ? '=' : '≡'}
              </span>
              <span
                className="grid size-9 place-items-center rounded-lg border border-white/10 text-sm font-semibold"
                style={{ color: ELEMENTS[bondB.el].color, backgroundColor: `${ELEMENTS[bondB.el].color}14` }}
              >
                {bondB.el}
              </span>
            </div>
            <div>
              <div className="text-sm font-medium text-slate-100">
                {selectedBond.order === 1 ? 'Single' : selectedBond.order === 2 ? 'Double' : 'Triple'} covalent
              </div>
              <div className="mt-0.5 font-mono text-[9px] text-slate-500">
                {bondLength(bondA.el, bondB.el, selectedBond.order).toFixed(2)} Å ideal ·{' '}
                {bondDistance.toFixed(2)} Å live
              </div>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Stat label="bond order" value={selectedBond.order} accent="text-acid" />
            <Stat
              label="Δ EN"
              value={Math.abs(
                ELEMENTS[bondA.el].electronegativity - ELEMENTS[bondB.el].electronegativity,
              ).toFixed(2)}
            />
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {[1, 2, 3].map((order) => (
              <button
                key={order}
                type="button"
                onClick={() => builder.setBondOrder(order as 1 | 2 | 3)}
                className={`rounded-md border px-2 py-1 font-mono text-[9px] transition ${
                  selectedBond.order === order
                    ? 'border-acid/30 bg-acid/10 text-acid'
                    : 'border-white/10 bg-white/[0.02] text-slate-400 hover:text-white'
                }`}
              >
                {order === 1 ? 'SINGLE' : order === 2 ? 'DOUBLE' : 'TRIPLE'}
              </button>
            ))}
          </div>
        </section>
      ) : selectedAtom && selectedInfo ? (
        <section className="panel shrink-0 p-4">
          <div className="flex items-center justify-between">
            <span className="eyebrow">Selected atom</span>
            <button
              type="button"
              onClick={builder.deleteSelected}
              className="icon-btn !size-6"
              title="Delete atom"
            >
              <Icon name="trash" size={11} />
            </button>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <div
              className="grid size-12 place-items-center rounded-2xl border text-lg font-semibold shadow-inner"
              style={{
                color: selectedInfo.color,
                borderColor: `${selectedInfo.color}44`,
                backgroundColor: `${selectedInfo.color}14`,
                boxShadow: `inset 0 0 24px ${selectedInfo.color}18`,
              }}
            >
              {selectedAtom.el}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-slate-100">{selectedInfo.name}</div>
              <div className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-slate-500">
                Z {selectedInfo.atomicNumber} · EN {selectedInfo.electronegativity.toFixed(2)}
              </div>
            </div>
            <div className="ml-auto text-right">
              <div className="font-mono text-[8px] uppercase tracking-[0.12em] text-slate-600">partial</div>
              <div
                className={`font-mono text-xs ${
                  selectedPartial > 0.03 ? 'text-rose' : selectedPartial < -0.03 ? 'text-aqua' : 'text-slate-400'
                }`}
              >
                {selectedPartial > 0 ? '+' : ''}
                {selectedPartial.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-4 gap-1.5">
            <Stat label="bonds" value={bondOrderSum(mol, selectedAtom.id)} />
            <Stat label="free" value={freeValence(mol, selectedAtom.id)} />
            <Stat label="lone e⁻" value={lonePairCount(mol, selectedAtom.id)} />
            <Stat
              label="formal"
              value={formalCharge(mol, selectedAtom.id)}
              accent={formalCharge(mol, selectedAtom.id) === 0 ? 'text-slate-200' : 'text-ember'}
            />
          </div>

          {selectedGeometry ? (
            <div className="mt-3 rounded-xl border border-white/[0.07] bg-black/20 p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono text-[8px] uppercase tracking-[0.12em] text-slate-600">
                    VSEPR geometry
                  </div>
                  <div className="mt-1 text-sm font-semibold text-slate-100">{selectedGeometry.shape}</div>
                  <div className="mt-0.5 text-[9px] text-slate-500">
                    {selectedGeometry.domains} domains · {selectedGeometry.lonePairs} lone pair
                    {selectedGeometry.lonePairs === 1 ? '' : 's'}
                  </div>
                </div>
                <span className={`rounded-md border px-2 py-1 font-mono text-[9px] ${shapeTone(selectedGeometry.shape)}`}>
                  {selectedGeometry.idealAngle.toFixed(1)}° ideal
                </span>
              </div>
              <div className="mt-3 border-t border-white/[0.06] pt-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-slate-600">
                    live bond angles
                  </span>
                  <span className="flex items-center gap-1 font-mono text-[8px] text-acid/70">
                    <span className="size-1 rounded-full bg-acid" /> measuring
                  </span>
                </div>
                <div className="mt-2 space-y-1.5">
                  {selectedGeometry.angles.length === 0 && (
                    <div className="text-[10px] text-slate-500">Terminal atom — no bond angle.</div>
                  )}
                  {selectedGeometry.angles.map((angle) => (
                    <div
                      key={`${angle.a}-${angle.b}`}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="font-mono text-[10px] text-slate-400">
                        {equationAngle(builder, selectedGeometry, angle.a, angle.b)}
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="h-1 w-14 overflow-hidden rounded-full bg-white/[0.06]">
                          <span
                            className="block h-full rounded-full bg-gradient-to-r from-aqua/60 to-acid"
                            style={{ width: `${Math.min(100, (angle.degrees / 180) * 100)}%` }}
                          />
                        </span>
                        <span className="w-12 text-right font-mono text-[10px] text-slate-200">
                          {angle.degrees.toFixed(1)}°
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-3 rounded-xl border border-white/[0.07] bg-black/20 p-3 text-[10px] leading-relaxed text-slate-500">
              Terminal atom: add a bond to reveal its VSEPR geometry and live angles.
            </div>
          )}
        </section>
      ) : (
        <section className="panel shrink-0 p-4">
          <div className="flex items-center gap-2 text-slate-300">
            <Icon name="atom" size={15} className="text-acid" />
            <span className="text-xs font-semibold">Inspect a center</span>
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
            Click any atom to open its valence ledger, VSEPR shape and live bond angles. Click a bond to
            change its order.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="chip">springs + repulsion</span>
            <span className="chip">live angles</span>
            <span className="chip">lone pairs</span>
          </div>
        </section>
      )}

      {centers.length > 0 && (
        <section className="panel shrink-0 p-4">
          <div className="flex items-center justify-between">
            <span className="eyebrow">Geometry centers</span>
            <span className="chip">{centers.length}</span>
          </div>
          <div className="mt-2.5 space-y-1">
            {centers.slice(0, 6).map((center) => {
              const atom = mol.atoms.find((item) => item.id === center.atomId)
              if (!atom) return null
              const measured = center.angles[0]?.degrees
              return (
                <button
                  key={center.atomId}
                  type="button"
                  onClick={() => builder.selectAtom(center.atomId)}
                  className={`flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition ${
                    builder.selectedAtomId === center.atomId
                      ? 'border-acid/25 bg-acid/[0.06]'
                      : 'border-transparent hover:border-white/10 hover:bg-white/[0.03]'
                  }`}
                >
                  <span
                    className="grid size-6 shrink-0 place-items-center rounded-md border border-white/10 text-[9px] font-semibold"
                    style={{ color: ELEMENTS[atom.el].color }}
                  >
                    {atom.el}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[10px] text-slate-300">{center.shape}</span>
                    <span className="block font-mono text-[8px] text-slate-600">
                      {center.domains} domains · {center.angles.length} angle
                      {center.angles.length === 1 ? '' : 's'}
                    </span>
                  </span>
                  <span className="font-mono text-[9px] text-slate-400">
                    {measured === undefined ? '—' : `${measured.toFixed(0)}°`}
                  </span>
                </button>
              )
            })}
          </div>
          <p className="mt-2 text-[9px] leading-relaxed text-slate-600">
            Angles are measured from the relaxed 3D coordinates, not precomputed.
          </p>
        </section>
      )}

      <section className="panel mt-auto shrink-0 p-4">
        <div className="flex items-center justify-between">
          <span className="eyebrow">Polarity field</span>
          <Icon name="dipole" size={14} className="text-rose/70" />
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-slate-300">Partial charges</span>
          <span className="font-mono text-[9px] text-slate-500">
            arrow points to δ−
          </span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {chargeList.length === 0 && (
            <span className="text-[10px] text-slate-600">No significant bond polarization.</span>
          )}
          {chargeList.map(({ atom, charge }) => (
            <span
              key={atom.id}
              className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-1 font-mono text-[9px] ${
                charge > 0
                  ? 'border-rose/25 bg-rose/[0.06] text-rose'
                  : 'border-aqua/25 bg-aqua/[0.06] text-aqua'
              }`}
            >
              <span style={{ color: ELEMENTS[atom.el].color }}>{atom.el}</span>
              {charge > 0 ? 'δ+' : 'δ−'} {Math.abs(charge).toFixed(2)}
            </span>
          ))}
        </div>
        <div className="mt-3 flex items-start gap-2 rounded-lg border border-white/[0.05] bg-black/20 p-2.5">
          <Icon name="info" size={12} className="mt-0.5 shrink-0 text-slate-600" />
          <p className="text-[9px] leading-relaxed text-slate-500">
            Electronegativity differences generate bond dipoles. The vector sum is the molecular dipole; a
            symmetric molecule cancels it completely.
          </p>
        </div>
      </section>
    </aside>
  )
}
