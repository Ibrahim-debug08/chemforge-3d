export const PALETTE_SYMBOLS = ['H', 'C', 'N', 'O', 'F', 'P', 'S', 'Cl'] as const
export const ELEMENT_SYMBOLS = [...PALETTE_SYMBOLS, 'Na', 'Br'] as const

export type ElementSymbol = (typeof ELEMENT_SYMBOLS)[number]
export type Vec3 = [number, number, number]
export type BondOrder = 1 | 2 | 3
export type VisualMode = 'ball' | 'space' | 'cloud' | 'dipole'

export interface Atom {
  id: string
  el: ElementSymbol
  pos: Vec3
}

export interface Bond {
  id: string
  a: string
  b: string
  order: BondOrder
}

export interface Molecule {
  atoms: Atom[]
  bonds: Bond[]
}

export interface ChargeLabel {
  atomId: string
  charge: number
  label: 'δ+' | 'δ−'
}

export interface BondAngle {
  a: string
  b: string
  degrees: number
}

export interface CenterGeometry {
  atomId: string
  bonds: number
  lonePairs: number
  domains: number
  electronGeometry: string
  shape: string
  idealAngle: number
  angles: BondAngle[]
}
