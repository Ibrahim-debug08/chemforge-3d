import type { BondOrder, Molecule, Vec3 } from '../types'

export const vec = {
  add: (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  scale: (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a: Vec3, b: Vec3): Vec3 => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ],
  length: (a: Vec3): number => Math.hypot(a[0], a[1], a[2]),
  normalize: (a: Vec3): Vec3 => {
    const l = Math.hypot(a[0], a[1], a[2])
    return l < 1e-8 ? [0, 1, 0] : [a[0] / l, a[1] / l, a[2] / l]
  },
  lerp: (a: Vec3, b: Vec3, t: number): Vec3 => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ],
  dist: (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
}

export const BOND_ORDERS: BondOrder[] = [1, 2, 3]

export function otherBondAtom(mol: Molecule, bondId: string, atomId: string): string | undefined {
  const bond = mol.bonds.find((b) => b.id === bondId)
  if (!bond) return undefined
  return bond.a === atomId ? bond.b : bond.a
}

export function bondVectors(mol: Molecule, atomId: string): Vec3[] {
  const atom = mol.atoms.find((a) => a.id === atomId)
  if (!atom) return []
  return mol.bonds
    .filter((b) => b.a === atomId || b.b === atomId)
    .map((b) => {
      const other = mol.atoms.find((a) => a.id === (b.a === atomId ? b.b : b.a))
      return other ? vec.normalize(vec.sub(other.pos, atom.pos)) : [0, 1, 0]
    })
}
