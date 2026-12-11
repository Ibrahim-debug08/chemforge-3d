import type { Reaction } from '../data/reactions'

function fmt(value: number): string {
  const abs = Math.abs(value)
  return `${value > 0 ? '+' : value < 0 ? '−' : ''}${abs >= 100 ? abs.toFixed(0) : abs.toFixed(1)}`
}

function smoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return ''
  let path = `M ${points[0].x} ${points[0].y}`
  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1]
    const current = points[index]
    const midX = (previous.x + current.x) / 2
    path += ` C ${midX} ${previous.y}, ${midX} ${current.y}, ${current.x} ${current.y}`
  }
  return path
}

export function EnergyProfile({
  reaction,
  progress,
}: {
  reaction: Reaction
  progress: number
}) {
  const width = 620
  const height = 246
  const left = 54
  const right = 574
  const top = 26
  const bottom = 208
  const energies = reaction.stages.map((stage) => stage.energy)
  const min = Math.min(...energies)
  const max = Math.max(...energies)
  const span = Math.max(1, max - min)
  const yOf = (energy: number) => top + ((max - energy) / span) * (bottom - top)
  const xOf = (index: number) =>
    left + (index / Math.max(1, reaction.stages.length - 1)) * (right - left)
  const points = energies.map((energy, index) => ({ x: xOf(index), y: yOf(energy) }))
  const curve = smoothPath(points)
  const area = `${curve} L ${points[points.length - 1].x} ${bottom} L ${points[0].x} ${bottom} Z`
  const clamped = Math.max(0, Math.min(reaction.stages.length - 1, progress))
  const lowIndex = Math.floor(clamped)
  const highIndex = Math.min(reaction.stages.length - 1, lowIndex + 1)
  const t = clamped - lowIndex
  const markerX = xOf(lowIndex) + (xOf(highIndex) - xOf(lowIndex)) * t
  const markerY = yOf(energies[lowIndex]) + (yOf(energies[highIndex]) - yOf(energies[lowIndex])) * t
  const peakIndex = energies.indexOf(max)
  const reactantY = yOf(energies[0])
  const productY = yOf(energies[energies.length - 1])
  const gradientId = `energy-${reaction.id}`

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="Reaction energy profile">
      <defs>
        <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={reaction.accent} stopOpacity="0.25" />
          <stop offset="100%" stopColor={reaction.accent} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3].map((line) => {
        const y = top + (line / 3) * (bottom - top)
        return (
          <line
            key={line}
            x1={left}
            x2={right}
            y1={y}
            y2={y}
            stroke="rgb(148 163 184 / 0.09)"
            strokeDasharray="3 5"
          />
        )
      })}
      <line x1={left} x2={right} y1={bottom} y2={bottom} stroke="rgb(148 163 184 / 0.16)" />
      <line x1={left} x2={left} y1={top} y2={bottom} stroke="rgb(148 163 184 / 0.16)" />
      <path d={area} fill={`url(#${gradientId})`} />
      <path
        d={curve}
        fill="none"
        stroke={reaction.accent}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <line
        x1={left}
        x2={right}
        y1={reactantY}
        y2={reactantY}
        stroke="rgb(226 232 240 / 0.17)"
        strokeDasharray="4 6"
      />
      {peakIndex !== 0 && peakIndex !== energies.length - 1 && (
        <line
          x1={points[peakIndex].x}
          x2={points[peakIndex].x}
          y1={yOf(energies[peakIndex])}
          y2={bottom}
          stroke={reaction.accent}
          strokeOpacity="0.25"
          strokeDasharray="3 4"
        />
      )}
      {points.map((point, index) => {
        const active = index <= Math.ceil(clamped)
        return (
          <g key={index}>
            <circle
              cx={point.x}
              cy={point.y}
              r={index === peakIndex ? 5 : 3.6}
              fill={active ? reaction.accent : '#101923'}
              stroke={reaction.accent}
              strokeWidth="1.4"
              strokeOpacity={active ? 1 : 0.5}
            />
          </g>
        )
      })}

      <line
        x1={markerX}
        x2={markerX}
        y1={markerY}
        y2={bottom}
        stroke={reaction.accent}
        strokeOpacity="0.35"
        strokeDasharray="3 4"
      />
      <circle cx={markerX} cy={markerY} r="8.5" fill={reaction.accent} opacity="0.14" />
      <circle cx={markerX} cy={markerY} r="4.2" fill={reaction.accent} />

      <text x={left} y={height - 16} fill="#64748b" fontSize="9" fontFamily="JetBrains Mono Variable, monospace">
        REACTION COORDINATE
      </text>
      <text
        x={left + 8}
        y={points[0].y - 12}
        fill="#94a3b8"
        fontSize="9"
        fontFamily="JetBrains Mono Variable, monospace"
        textAnchor="start"
      >
        REACTANTS
      </text>
      <text
        x={right - 8}
        y={points[points.length - 1].y - 12}
        fill="#94a3b8"
        fontSize="9"
        fontFamily="JetBrains Mono Variable, monospace"
        textAnchor="end"
      >
        PRODUCTS
      </text>
      <text
        x={points[peakIndex].x}
        y={points[peakIndex].y - 10}
        fill={reaction.accent}
        fontSize="9"
        fontFamily="JetBrains Mono Variable, monospace"
        textAnchor="middle"
      >
        TS
      </text>

      <g>
        <line
          x1={right + 4}
          x2={right + 12}
          y1={pointStartY(reactantY, productY)}
          y2={pointEndY(reactantY, productY)}
          stroke="#64748b"
          strokeWidth="1"
        />
        <text
          x={right - 2}
          y={(reactantY + productY) / 2 + 3}
          fill="#64748b"
          fontSize="8.5"
          fontFamily="JetBrains Mono Variable, monospace"
          textAnchor="end"
        >
          ΔH {fmt(reaction.deltaH)}
        </text>
      </g>
      <text
        x={left + 2}
        y={top + 10}
        fill="#475569"
        fontSize="8.5"
        fontFamily="JetBrains Mono Variable, monospace"
      >
        Ea {reaction.activationEnergy} kJ/mol
      </text>
    </svg>
  )
}

function pointStartY(reactantY: number, productY: number): number {
  return Math.min(reactantY, productY)
}

function pointEndY(reactantY: number, productY: number): number {
  return Math.max(reactantY, productY)
}
