import { useEffect, useRef, useState } from 'react'
import { REACTIONS } from '../data/reactions'
import { EnergyProfile } from './EnergyProfile'
import { Icon } from './Icons'
import { ReactionCanvas } from './three/ReactionCanvas'

const STAGE_SECONDS = 2.9

function fmtDelta(value: number): string {
  return `${value > 0 ? '+' : value < 0 ? '−' : ''}${Math.abs(value).toFixed(value % 1 === 0 ? 0 : 1)}`
}

export function ReactionTheatre() {
  const [reactionId, setReactionId] = useState(REACTIONS[0].id)
  const [progress, setProgress] = useState(0)
  const [playing, setPlaying] = useState(true)
  const lastTime = useRef<number | null>(null)
  const reaction = REACTIONS.find((item) => item.id === reactionId) ?? REACTIONS[0]
  const lastStage = reaction.stages.length - 1
  const stageIndex = Math.min(lastStage, Math.floor(progress))
  const stage = reaction.stages[stageIndex]
  const overall = Math.max(0, Math.min(1, progress / Math.max(1, lastStage)))

  useEffect(() => {
    setProgress(0)
    setPlaying(true)
    lastTime.current = null
  }, [reactionId])

  useEffect(() => {
    if (!playing) {
      lastTime.current = null
      return
    }
    let frame = 0
    const tick = (now: number) => {
      if (lastTime.current === null) lastTime.current = now
      const delta = Math.min(0.1, (now - lastTime.current) / 1000)
      lastTime.current = now
      setProgress((current) => Math.min(lastStage, current + delta / STAGE_SECONDS))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, lastStage])

  useEffect(() => {
    if (playing && progress >= lastStage) setPlaying(false)
  }, [progress, lastStage, playing])

  const play = () => {
    if (progress >= lastStage - 0.001) setProgress(0)
    setPlaying(true)
    lastTime.current = null
  }

  const selectStage = (index: number) => {
    setProgress(index)
    setPlaying(false)
  }

  const exothermicHeat = reaction.kind === 'Exothermic' && stageIndex >= 3

  return (
    <div className="mx-auto max-w-[1840px] px-3 pb-8 pt-5 sm:px-5 lg:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">Reaction theatre</div>
          <h1 className="mt-2 max-w-2xl text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
            Five reactions. One energy landscape.
          </h1>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-400">
            Scrub the coordinate, watch bonds break and form in 3D, and connect every motion to activation
            energy and ΔH. All five mechanisms are animated, not static diagrams.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="chip border-acid/20 text-acid/80">
            <span className="animate-pulse-dot size-1 rounded-full bg-acid" />
            reacting in 3D
          </span>
          <span className="chip">5 mechanisms</span>
        </div>
      </div>

      <div className="scroll-thin mt-5 flex gap-2 overflow-x-auto pb-1">
        {REACTIONS.map((item, index) => {
          const active = item.id === reaction.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setReactionId(item.id)}
              className={`group relative min-w-[214px] shrink-0 overflow-hidden rounded-xl border p-3 text-left transition sm:min-w-[244px] ${
                active
                  ? 'bg-white/[0.055]'
                  : 'border-white/[0.07] bg-white/[0.018] hover:border-white/15 hover:bg-white/[0.04]'
              }`}
              style={active ? { borderColor: `${item.accent}66` } : undefined}
            >
              <span
                className="absolute inset-x-0 top-0 h-px"
                style={{ backgroundColor: active ? item.accent : 'transparent' }}
              />
              <div className="flex items-start justify-between gap-2">
                <span className="font-mono text-[9px] text-slate-600">0{index + 1}</span>
                <span
                  className="rounded-full border px-1.5 py-0.5 font-mono text-[8px]"
                  style={{
                    borderColor: `${item.accent}33`,
                    color: item.accent,
                    backgroundColor: `${item.accent}0d`,
                  }}
                >
                  {item.kind}
                </span>
              </div>
              <div className="mt-2 text-xs font-semibold text-slate-100">{item.shortName}</div>
              <div className="mt-1 truncate font-mono text-[9px] text-slate-500">{item.equation}</div>
            </button>
          )
        })}
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1fr)_382px]">
        <section className="panel relative min-h-[540px] overflow-hidden rounded-[1.35rem] xl:min-h-[calc(100dvh-330px)]">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(circle at 50% 45%, ${reaction.accent}17, transparent 55%), radial-gradient(circle at 15% 80%, #5eead40b, transparent 40%)`,
            }}
          />
          <div className="app-grid pointer-events-none absolute inset-0 opacity-50" />
          {stage.light && (
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_15%,rgba(125,211,252,0.18),transparent_45%)]" />
          )}
          {exothermicHeat && (
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_72%,rgba(251,146,60,0.16),transparent_52%)]" />
          )}

          <ReactionCanvas
            reaction={reaction}
            progress={progress}
            className="absolute inset-0 z-0 h-full w-full"
          />

          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-3 p-3.5">
            <div className="pointer-events-auto max-w-[min(520px,80%)] rounded-xl border border-white/[0.08] bg-[#050b12]/78 px-3.5 py-2.5 shadow-xl backdrop-blur-xl">
              <div className="flex items-center gap-2">
                <span
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: reaction.accent }}
                />
                <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-slate-500">
                  {reaction.name}
                </span>
              </div>
              <div className="mt-1.5 font-mono text-[11px] text-slate-200 sm:text-xs">{reaction.equation}</div>
            </div>
            <div className="hidden flex-col items-end gap-1.5 sm:flex">
              <span className="pointer-events-auto rounded-lg border border-white/[0.08] bg-[#050b12]/78 px-2.5 py-1.5 font-mono text-[8px] uppercase tracking-[0.14em] text-slate-400 backdrop-blur-xl">
                step {stageIndex + 1} / {reaction.stages.length}
              </span>
              <span className="pointer-events-auto rounded-lg border border-white/[0.06] bg-[#050b12]/65 px-2.5 py-1.5 font-mono text-[8px] text-slate-600 backdrop-blur-md">
                drag · orbit
              </span>
            </div>
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-3">
            <div className="pointer-events-auto rounded-xl border border-white/[0.09] bg-[#050b12]/88 p-3 shadow-2xl backdrop-blur-xl">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="rounded border px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em]"
                      style={{
                        borderColor: `${reaction.accent}44`,
                        color: reaction.accent,
                        backgroundColor: `${reaction.accent}0d`,
                      }}
                    >
                      step {stageIndex + 1}
                    </span>
                    <span className="text-xs font-semibold text-slate-100">{stage.title}</span>
                    <span className="ml-auto hidden font-mono text-[8px] text-slate-600 sm:inline">
                      {stage.energy > 0 ? '+' : ''}
                      {stage.energy.toFixed(stage.energy % 1 === 0 ? 0 : 1)} kJ/mol
                    </span>
                  </div>
                  <p className="mt-1.5 max-w-2xl text-[10px] leading-relaxed text-slate-400">{stage.caption}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setProgress(0)}
                    className="icon-btn"
                    title="Restart reaction"
                  >
                    <Icon name="rotate" size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => (playing ? setPlaying(false) : play())}
                    className="grid size-10 place-items-center rounded-xl border border-acid/30 bg-acid text-[#0b1203] shadow-[0_0_26px_-8px_rgba(184,243,74,0.7)] transition hover:brightness-110"
                    title={playing ? 'Pause' : 'Play'}
                  >
                    <Icon name={playing ? 'pause' : 'play'} size={16} strokeWidth={2.2} />
                  </button>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <div className="relative h-1 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-75"
                    style={{ width: `${overall * 100}%`, backgroundColor: reaction.accent }}
                  />
                </div>
                <span className="font-mono text-[8px] text-slate-600">
                  {Math.round(overall * 100)}%
                </span>
              </div>

              <div className="mt-2 flex gap-1">
                {reaction.stages.map((item, index) => {
                  const active = index === stageIndex
                  const passed = index < stageIndex
                  return (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => selectStage(index)}
                      className={`group flex min-w-0 flex-1 flex-col items-start gap-1 rounded-md border px-1.5 py-1 text-left transition ${
                        active
                          ? 'border-white/15 bg-white/[0.06]'
                          : 'border-transparent hover:bg-white/[0.03]'
                      }`}
                      title={`${index + 1}. ${item.title}`}
                    >
                      <span
                        className="h-0.5 w-full rounded-full"
                        style={{
                          backgroundColor: active
                            ? reaction.accent
                            : passed
                              ? `${reaction.accent}66`
                              : 'rgb(148 163 184 / 0.16)',
                        }}
                      />
                      <span
                        className={`hidden truncate text-[8px] sm:block ${
                          active ? 'text-slate-200' : 'text-slate-600 group-hover:text-slate-400'
                        }`}
                      >
                        {item.title}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        <aside className="scroll-thin flex min-h-0 flex-col gap-3 xl:max-h-[calc(100dvh-330px)] xl:overflow-y-auto xl:pr-0.5">
          <section className="panel shrink-0 p-4">
            <div className="flex items-center justify-between">
              <span className="eyebrow">Energy profile</span>
              <span
                className="rounded-full border px-2 py-0.5 font-mono text-[8px]"
                style={{
                  borderColor: `${reaction.accent}44`,
                  color: reaction.accent,
                  backgroundColor: `${reaction.accent}0d`,
                }}
              >
                {reaction.kind}
              </span>
            </div>
            <div className="mt-1">
              <EnergyProfile reaction={reaction} progress={progress} />
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <div className="rounded-lg border border-white/[0.06] bg-black/20 px-2.5 py-2">
                <div className="font-mono text-[8px] uppercase tracking-[0.1em] text-slate-600">Ea</div>
                <div className="mt-1 font-mono text-xs text-slate-200">{reaction.activationEnergy} kJ</div>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-black/20 px-2.5 py-2">
                <div className="font-mono text-[8px] uppercase tracking-[0.1em] text-slate-600">ΔH</div>
                <div
                  className={`mt-1 font-mono text-xs ${
                    reaction.kind === 'Exothermic' ? 'text-acid' : 'text-ember'
                  }`}
                >
                  {fmtDelta(reaction.deltaH)} kJ
                </div>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-black/20 px-2.5 py-2">
                <div className="font-mono text-[8px] uppercase tracking-[0.1em] text-slate-600">Phase</div>
                <div className="mt-1 truncate font-mono text-xs text-slate-200">{stage.title}</div>
              </div>
            </div>
            <p className="mt-2 text-[9px] leading-relaxed text-slate-500">
              The marker tracks the current stage. Ea is the barrier above the reactants; ΔH is the final
              energy change. {reaction.tagline}
            </p>
          </section>

          <section className="panel shrink-0 p-4">
            <div className="flex items-center justify-between">
              <span className="eyebrow">Mechanism notes</span>
              <Icon name="sparkles" size={14} style={{ color: reaction.accent }} />
            </div>
            <div className="mt-3 space-y-2">
              {reaction.mechanism.map((note, index) => (
                <div key={note} className="flex gap-2.5">
                  <span
                    className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border font-mono text-[8px]"
                    style={{
                      borderColor: `${reaction.accent}33`,
                      color: reaction.accent,
                      backgroundColor: `${reaction.accent}0d`,
                    }}
                  >
                    {index + 1}
                  </span>
                  <p className="text-[10px] leading-relaxed text-slate-400">{note}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="panel shrink-0 p-4">
            <div className="flex items-center justify-between">
              <span className="eyebrow">Stage index</span>
              <span className="chip">{stageIndex + 1} / {reaction.stages.length}</span>
            </div>
            <div className="mt-2 space-y-1">
              {reaction.stages.map((item, index) => {
                const active = index === stageIndex
                const passed = index < stageIndex
                return (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => selectStage(index)}
                    className={`flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition ${
                      active
                        ? 'border-white/12 bg-white/[0.05]'
                        : 'border-transparent hover:border-white/10 hover:bg-white/[0.03]'
                    }`}
                  >
                    <span
                      className="grid size-5 shrink-0 place-items-center rounded-full border font-mono text-[8px]"
                      style={{
                        borderColor: active
                          ? `${reaction.accent}66`
                          : passed
                            ? 'rgb(148 163 184 / 0.25)'
                            : 'rgb(148 163 184 / 0.12)',
                        color: active ? reaction.accent : passed ? '#94a3b8' : '#475569',
                      }}
                    >
                      {index + 1}
                    </span>
                    <span className={`flex-1 text-[10px] ${active ? 'text-slate-200' : 'text-slate-500'}`}>
                      {item.title}
                    </span>
                    <span className="font-mono text-[8px] text-slate-600">
                      {item.energy > 0 ? '+' : ''}
                      {item.energy.toFixed(item.energy % 1 === 0 ? 0 : 1)}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}
