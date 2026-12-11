import { useEffect, useMemo, useState } from 'react'
import { MISSIONS, targetFormula, verifyMission } from '../data/missions'
import type { BuilderApi } from '../hooks/useBuilder'
import type { VerificationResult } from '../lib/graph'
import type { VisualMode } from '../types'
import { Icon } from './Icons'
import { MoleculeCanvas } from './three/MoleculeCanvas'

const STORAGE_KEY = 'chemforge-completed-missions'

function loadCompleted(): Set<string> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return new Set()
    const parsed = JSON.parse(raw) as string[]
    return new Set(Array.isArray(parsed) ? parsed : [])
  } catch {
    return new Set()
  }
}

const DIFFICULTY_STYLE: Record<string, string> = {
  Starter: 'border-aqua/25 bg-aqua/[0.06] text-aqua',
  Core: 'border-sky-400/25 bg-sky-400/[0.06] text-sky-300',
  Advanced: 'border-ember/25 bg-ember/[0.06] text-ember',
}

export function MissionsScreen({
  builder,
  visualMode,
  onOpenBuilder,
}: {
  builder: BuilderApi
  visualMode: VisualMode
  onOpenBuilder: () => void
}) {
  const [selectedId, setSelectedId] = useState(MISSIONS[0].id)
  const [completed, setCompleted] = useState<Set<string>>(loadCompleted)
  const [result, setResult] = useState<VerificationResult | null>(null)
  const mission = MISSIONS.find((item) => item.id === selectedId) ?? MISSIONS[0]
  const topology = useMemo(
    () =>
      `${builder.molecule.atoms.map((atom) => `${atom.id}:${atom.el}`).join(',')}|${builder.molecule.bonds
        .map((bond) => `${bond.a}-${bond.b}-${bond.order}`)
        .join(',')}`,
    [builder.molecule],
  )

  useEffect(() => {
    setResult(null)
  }, [selectedId, topology])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]))
    } catch {
      // Local storage is an enhancement; grading still works without it.
    }
  }, [completed])

  const check = () => {
    const next = verifyMission(builder.molecule, mission)
    setResult(next)
    if (next.ok) {
      setCompleted((current) => {
        if (current.has(mission.id)) return current
        const updated = new Set(current)
        updated.add(mission.id)
        return updated
      })
    }
  }

  const progress = (completed.size / MISSIONS.length) * 100

  return (
    <div className="mx-auto max-w-[1840px] px-3 pb-8 pt-5 sm:px-5 lg:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">Lab synthesis challenges</div>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
            Build it. Prove it with graph matching.
          </h1>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-400">
            Every mission is graded by an isomorphism engine that compares element labels, hydrogen counts
            and bond orders — not by atom positions. Ten builds, from a single water molecule to aspirin.
          </p>
        </div>
        <div className="min-w-[190px] rounded-xl border border-white/[0.07] bg-white/[0.025] p-3">
          <div className="flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.14em] text-slate-500">
            <span>mission progress</span>
            <span className="text-acid">
              {completed.size} / {MISSIONS.length}
            </span>
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.07]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-aqua/50 to-acid transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-[318px_minmax(0,1fr)] xl:grid-cols-[318px_minmax(0,1fr)_370px]">
        <aside className="scroll-thin flex gap-2 overflow-x-auto pb-1 lg:block lg:max-h-[calc(100dvh-210px)] lg:space-y-1.5 lg:overflow-y-auto lg:pb-0 lg:pr-0.5">
          {MISSIONS.map((item) => {
            const active = item.id === mission.id
            const done = completed.has(item.id)
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`group relative min-w-[236px] shrink-0 overflow-hidden rounded-xl border p-3 text-left transition lg:min-w-0 ${
                  active
                    ? 'border-acid/25 bg-acid/[0.055]'
                    : 'border-white/[0.06] bg-white/[0.018] hover:border-white/12 hover:bg-white/[0.035]'
                }`}
              >
                <span
                  className={`absolute inset-y-2 left-0 w-[2px] rounded-full ${
                    active ? 'bg-acid' : done ? 'bg-aqua/40' : 'bg-transparent'
                  }`}
                />
                <div className="flex items-start gap-2.5 pl-1">
                  <span
                    className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg border font-mono text-[9px] ${
                      done
                        ? 'border-aqua/30 bg-aqua/10 text-aqua'
                        : active
                          ? 'border-acid/30 bg-acid/10 text-acid'
                          : 'border-white/10 bg-black/20 text-slate-500'
                    }`}
                  >
                    {done ? <Icon name="check" size={12} /> : String(item.number).padStart(2, '0')}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-[11px] font-semibold text-slate-200">{item.title}</span>
                      <span className="shrink-0 font-mono text-[8px] text-slate-600">{item.xp} XP</span>
                    </span>
                    <span className="mt-0.5 block truncate text-[9px] text-slate-500">{item.subtitle}</span>
                    <span className="mt-1.5 flex items-center gap-1.5">
                      <span className={`rounded border px-1 py-0.5 font-mono text-[7px] ${DIFFICULTY_STYLE[item.difficulty]}`}>
                        {item.difficulty}
                      </span>
                      <span className="font-mono text-[8px] text-slate-600">{item.formula}</span>
                    </span>
                  </span>
                </div>
              </button>
            )
          })}
        </aside>

        <section className="panel relative order-2 min-h-[500px] overflow-hidden rounded-[1.35rem] lg:order-none xl:min-h-[calc(100dvh-210px)]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(48,79,61,0.32),transparent_56%),radial-gradient(circle_at_85%_15%,rgba(94,234,212,0.07),transparent_42%)]" />
          <div className="app-grid pointer-events-none absolute inset-0 opacity-60" />
          <MoleculeCanvas
            molecule={builder.molecule}
            visualMode={visualMode}
            selectedAtomId={builder.selectedAtomId}
            selectedBondId={builder.selectedBondId}
            onAtomClick={builder.selectAtom}
            onBondClick={builder.selectBond}
            onRelax={builder.relax}
            autoRotate
            className="absolute inset-0 z-0 h-full w-full"
          />
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-2 p-3.5">
            <span className="pointer-events-auto flex items-center gap-2 rounded-lg border border-white/[0.09] bg-[#050b12]/80 px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.14em] text-slate-400 backdrop-blur-xl">
              <span className="size-1 rounded-full bg-acid" />
              your current build
            </span>
            <span className="pointer-events-auto rounded-lg border border-white/[0.07] bg-[#050b12]/80 px-2.5 py-1.5 font-mono text-[9px] text-slate-300 backdrop-blur-xl">
              {builder.formula || 'empty'}
            </span>
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-3">
            <div className="pointer-events-auto rounded-xl border border-white/[0.09] bg-[#050b12]/88 p-3 shadow-2xl backdrop-blur-xl">
              {result ? (
                <div
                  className={`flex flex-wrap items-start gap-3 rounded-lg border p-2.5 ${
                    result.ok
                      ? 'border-acid/30 bg-acid/[0.06]'
                      : 'border-rose/25 bg-rose/[0.05]'
                  }`}
                >
                  <span
                    className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border ${
                      result.ok
                        ? 'border-acid/40 bg-acid/15 text-acid'
                        : 'border-rose/35 bg-rose/10 text-rose'
                    }`}
                  >
                    <Icon name={result.ok ? 'check' : 'x'} size={12} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className={`text-[11px] font-semibold ${result.ok ? 'text-acid' : 'text-rose'}`}>
                      {result.ok ? `Synthesis verified · +${mission.xp} XP` : 'Not matched yet'}
                    </div>
                    <p className="mt-0.5 text-[9px] leading-relaxed text-slate-400">{result.message}</p>
                    <div className="mt-1 font-mono text-[8px] text-slate-600">
                      build {result.actualFormula || '—'} · target {result.targetFormula}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={check}
                    className="shrink-0 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 font-mono text-[8px] text-slate-300 transition hover:bg-white/[0.08]"
                  >
                    re-check
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="text-[10px] text-slate-400">
                      Build the target in the Builder, then verify the graph here.
                    </div>
                    <div className="mt-1 font-mono text-[8px] text-slate-600">
                      target · {targetFormula(mission)} · {mission.structure}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenBuilder}
                    className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2 font-mono text-[8px] text-slate-300 transition hover:bg-white/[0.08]"
                  >
                    open builder
                  </button>
                  <button
                    type="button"
                    onClick={builder.saturate}
                    className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2 font-mono text-[8px] text-slate-300 transition hover:bg-white/[0.08]"
                  >
                    saturate H
                  </button>
                  <button
                    type="button"
                    onClick={check}
                    className="rounded-lg border border-acid/35 bg-acid px-3 py-2 font-mono text-[8px] font-semibold uppercase tracking-[0.08em] text-[#081003] shadow-[0_0_24px_-8px_rgba(184,243,74,0.7)] transition hover:brightness-110"
                  >
                    verify molecule
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        <aside className="scroll-thin order-3 flex min-h-0 flex-col gap-3 xl:order-none xl:max-h-[calc(100dvh-210px)] xl:overflow-y-auto xl:pr-0.5">
          <section className="panel shrink-0 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-mono text-[9px] text-slate-600">
                  MISSION {String(mission.number).padStart(2, '0')}
                </div>
                <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-white">{mission.title}</h2>
                <p className="mt-0.5 text-[10px] text-slate-500">{mission.subtitle}</p>
              </div>
              <span className={`shrink-0 rounded-md border px-2 py-1 font-mono text-[8px] ${DIFFICULTY_STYLE[mission.difficulty]}`}>
                {mission.difficulty}
              </span>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-slate-400">{mission.brief}</p>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-white/[0.06] bg-black/20 px-2.5 py-2">
                <div className="font-mono text-[8px] uppercase tracking-[0.1em] text-slate-600">target formula</div>
                <div className="mt-1 font-mono text-xs text-slate-200">{targetFormula(mission)}</div>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-black/20 px-2.5 py-2">
                <div className="font-mono text-[8px] uppercase tracking-[0.1em] text-slate-600">reward</div>
                <div className="mt-1 font-mono text-xs text-acid">{mission.xp} XP</div>
              </div>
            </div>

            <div className="mt-2 rounded-lg border border-white/[0.06] bg-black/20 px-2.5 py-2">
              <div className="font-mono text-[8px] uppercase tracking-[0.1em] text-slate-600">connectivity</div>
              <div className="mt-1 font-mono text-[10px] leading-relaxed text-slate-300">
                {mission.structure}
              </div>
            </div>

            <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-aqua/15 bg-aqua/[0.035] p-3">
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border border-aqua/25 text-aqua">
                <Icon name="info" size={11} />
              </span>
              <div>
                <div className="font-mono text-[8px] uppercase tracking-[0.12em] text-aqua/70">lab hint</div>
                <p className="mt-1 text-[10px] leading-relaxed text-slate-400">{mission.hint}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={check}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-acid/35 bg-acid py-2.5 text-xs font-semibold text-[#081003] shadow-[0_0_28px_-10px_rgba(184,243,74,0.8)] transition hover:brightness-110"
            >
              <Icon name="target" size={14} strokeWidth={2} />
              Verify against target graph
            </button>
            <button
              type="button"
              onClick={onOpenBuilder}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] py-2.5 text-[10px] text-slate-300 transition hover:bg-white/[0.06]"
            >
              Continue in Builder
              <Icon name="arrow-right" size={13} />
            </button>
          </section>

          <section className="panel shrink-0 p-4">
            <div className="flex items-center justify-between">
              <span className="eyebrow">Verification engine</span>
              <Icon name="lock" size={13} className="text-slate-600" />
            </div>
            <div className="mt-2.5 space-y-2">
              {[
                ['Element labels', 'Every heavy atom must match.'],
                ['Hydrogen counts', 'Saturate H fills open valences.'],
                ['Bond orders', 'Single, double and triple bonds are labelled edges.'],
              ].map(([title, body]) => (
                <div key={title} className="flex items-start gap-2">
                  <span className="mt-1 size-1 shrink-0 rounded-full bg-acid/60" />
                  <div>
                    <div className="text-[10px] text-slate-300">{title}</div>
                    <div className="text-[9px] leading-relaxed text-slate-500">{body}</div>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 border-t border-white/[0.06] pt-2.5 font-mono text-[8px] leading-relaxed text-slate-600">
              Backtracking graph isomorphism · atom order is irrelevant · coordinates are not graded.
            </p>
          </section>

          <section className="panel shrink-0 p-4">
            <div className="eyebrow">Completed</div>
            <div className="mt-2.5 grid grid-cols-5 gap-1.5">
              {MISSIONS.map((item) => {
                const done = completed.has(item.id)
                return (
                  <div
                    key={item.id}
                    className={`grid aspect-square place-items-center rounded-lg border font-mono text-[9px] ${
                      done
                        ? 'border-acid/30 bg-acid/10 text-acid'
                        : 'border-white/[0.06] bg-white/[0.02] text-slate-600'
                    }`}
                    title={item.title}
                  >
                    {done ? <Icon name="check" size={11} /> : String(item.number).padStart(2, '0')}
                  </div>
                )
              })}
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}
