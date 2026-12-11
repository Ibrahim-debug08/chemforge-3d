import { ELEMENTS } from '../data/elements'
import type { Atom, BondOrder, ChargeLabel, ElementSymbol, Molecule, Vec3 } from '../types'
import { vec } from './vec'

export function createId(prefix: string, existing: string[]): string {
  let n = existing.length + 1
  let id = `${prefix}${n}`
  while (existing.includes(id)) {
    n += 1
    id = `${prefix}${n}`
  }
  return id
}

export function atomById(mol: Molecule, id: string): Atom | undefined {
  return mol.atoms.find((a) => a.id === id)
}

export function neighborsOf(mol: Molecule, atomId: string): string[] {
  const out: string[] = []
  for (const b of mol.bonds) {
    if (b.a === atomId) out.push(b.b)
    else if (b.b === atomId) out.push(b.a)
  }
  return out
}

export function bondsOf(mol: Molecule, atomId: string) {
  return mol.bonds.filter((b) => b.a === atomId || b.b === atomId)
}

export function bondOrderSum(mol: Molecule, atomId: string): number {
  return bondsOf(mol, atomId).reduce((sum, b) => sum + b.order, 0)
}

export function freeValence(mol: Molecule, atomId: string): number {
  const atom = atomById(mol, atomId)
  if (!atom) return 0
  return Math.max(0, ELEMENTS[atom.el].maxBonds - bondOrderSum(mol, atomId))
}

export function lonePairCount(mol: Molecule, atomId: string): number {
  const atom = atomById(mol, atomId)
  if (!atom) return 0
  const remaining = ELEMENTS[atom.el].valenceElectrons - bondOrderSum(mol, atomId)
  return Math.max(0, Math.min(3, Math.floor(remaining / 2)))
}

export function formalCharge(mol: Molecule, atomId: string): number {
  const atom = atomById(mol, atomId)
  if (!atom) return 0
  const info = ELEMENTS[atom.el]
  return info.valenceElectrons - bondOrderSum(mol, atomId) - lonePairCount(mol, atomId) * 2
}

export interface BondCheck {
  ok: boolean
  reason?: string
}

export function canAddBond(
  mol: Molecule,
  a: string,
  b: string,
  order: BondOrder,
): BondCheck {
  const atomA = atomById(mol, a)
  const atomB = atomById(mol, b)
  if (!atomA || !atomB) return { ok: false, reason: 'Atom not found.' }
  if (a === b) return { ok: false, reason: 'An atom cannot bond to itself.' }
  if (mol.bonds.some((bond) => (bond.a === a && bond.b === b) || (bond.a === b && bond.b === a))) {
    return { ok: false, reason: 'Those atoms are already bonded.' }
  }
  const infoA = ELEMENTS[atomA.el]
  const infoB = ELEMENTS[atomB.el]
  const usedA = bondOrderSum(mol, a)
  const usedB = bondOrderSum(mol, b)
  if (usedA + order > infoA.maxBonds) {
    return {
      ok: false,
      reason: `${infoA.name} allows ${infoA.maxBonds} bond${infoA.maxBonds === 1 ? '' : 's'} — this would exceed its valence shell.`,
    }
  }
  if (usedB + order > infoB.maxBonds) {
    return {
      ok: false,
      reason: `${infoB.name} allows ${infoB.maxBonds} bond${infoB.maxBonds === 1 ? '' : 's'} — this would exceed its valence shell.`,
    }
  }
  return { ok: true }
}

export function canSetBondOrder(mol: Molecule, bondId: string, order: BondOrder): BondCheck {
  const bond = mol.bonds.find((b) => b.id === bondId)
  if (!bond) return { ok: false, reason: 'Bond not found.' }
  const atomA = atomById(mol, bond.a)
  const atomB = atomById(mol, bond.b)
  if (!atomA || !atomB) return { ok: false, reason: 'Atom not found.' }
  const delta = order - bond.order
  const usedA = bondOrderSum(mol, bond.a)
  const usedB = bondOrderSum(mol, bond.b)
  const infoA = ELEMENTS[atomA.el]
  const infoB = ELEMENTS[atomB.el]
  if (usedA + delta > infoA.maxBonds) {
    return { ok: false, reason: `${infoA.name} would exceed its valence shell.` }
  }
  if (usedB + delta > infoB.maxBonds) {
    return { ok: false, reason: `${infoB.name} would exceed its valence shell.` }
  }
  return { ok: true }
}

export function bondLength(a: ElementSymbol, b: ElementSymbol, order: BondOrder): number {
  const base = (ELEMENTS[a].covalentRadius + ELEMENTS[b].covalentRadius) * 1.16
  const factor = order === 1 ? 1 : order === 2 ? 0.9 : 0.82
  return Math.max(0.72, base * factor)
}

export function displayRadius(el: ElementSymbol, mode: 'ball' | 'space' | 'cloud'): number {
  if (mode === 'space') return ELEMENTS[el].vdwRadius * 0.92
  if (mode === 'cloud') return ELEMENTS[el].vdwRadius * 1.02
  return Math.max(0.18, ELEMENTS[el].covalentRadius * 0.46)
}

export function partialCharges(mol: Molecule): Record<string, number> {
  const charges: Record<string, number> = {}
  for (const atom of mol.atoms) charges[atom.id] = 0
  for (const bond of mol.bonds) {
    const atomA = atomById(mol, bond.a)
    const atomB = atomById(mol, bond.b)
    if (!atomA || !atomB) continue
    const enA = ELEMENTS[atomA.el].electronegativity
    const enB = ELEMENTS[atomB.el].electronegativity
    const diff = enB - enA
    const magnitude = Math.min(0.45, Math.abs(diff) * 0.16) * bond.order
    if (Math.abs(diff) < 0.04) continue
    if (diff > 0) {
      charges[bond.b] -= magnitude
      charges[bond.a] += magnitude
    } else {
      charges[bond.a] -= magnitude
      charges[bond.b] += magnitude
    }
  }
  return charges
}

export function chargeLabels(mol: Molecule, threshold = 0.06): ChargeLabel[] {
  const charges = partialCharges(mol)
  return mol.atoms
    .filter((atom) => Math.abs(charges[atom.id] ?? 0) >= threshold)
    .map((atom) => ({
      atomId: atom.id,
      charge: charges[atom.id],
      label: (charges[atom.id] ?? 0) > 0 ? 'δ+' : 'δ−',
    }))
}

export interface DipoleResult {
  vector: Vec3
  magnitude: number
  origin: Vec3
  polar: boolean
  charges: Record<string, number>
}

export function molecularDipole(mol: Molecule): DipoleResult {
  const charges = partialCharges(mol)
  if (mol.atoms.length === 0) {
    return { vector: [0, 0, 0], magnitude: 0, origin: [0, 0, 0], polar: false, charges }
  }
  const origin = vec.scale(
    mol.atoms.reduce((sum, atom) => vec.add(sum, atom.pos), [0, 0, 0] as Vec3),
    1 / mol.atoms.length,
  )
  let vector: Vec3 = [0, 0, 0]
  for (const atom of mol.atoms) {
    vector = vec.add(vector, vec.scale(vec.sub(atom.pos, origin), charges[atom.id] ?? 0))
  }
  const magnitude = vec.length(vector)
  return { vector, magnitude, origin, polar: magnitude > 0.13, charges }
}

export function molecularFormula(mol: Molecule): string {
  const counts: Partial<Record<ElementSymbol, number>> = {}
  for (const atom of mol.atoms) counts[atom.el] = (counts[atom.el] ?? 0) + 1
  return formulaFromCounts(counts)
}

export function formulaFromCounts(counts: Partial<Record<ElementSymbol, number>>): string {
  const order: ElementSymbol[] = []
  if (counts.C) order.push('C')
  if (counts.H) order.push('H')
  const rest = (Object.keys(counts) as ElementSymbol[])
    .filter((el) => el !== 'C' && el !== 'H')
    .sort((a, b) => a.localeCompare(b))
  order.push(...rest)
  return order.map((el) => `${el}${(counts[el] ?? 0) > 1 ? counts[el] : ''}`).join('')
}
