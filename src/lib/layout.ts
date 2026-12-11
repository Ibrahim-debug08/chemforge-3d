import type { ElementSymbol, Molecule, Vec3 } from '../types'
import { atomById, bondLength, neighborsOf } from './chemistry'
import { vec } from './vec'

const FIBONACCI_POINTS: Vec3[] = Array.from({ length: 44 }, (_, index) => {
  const y = 1 - (index / 43) * 2
  const radius = Math.sqrt(Math.max(0, 1 - y * y))
  const theta = index * 2.399963229728653
  return [Math.cos(theta) * radius, y, Math.sin(theta) * radius]
})

/** Pick an open direction around an atom, away from every existing neighbor. */
export function suggestBondDirection(mol: Molecule, atomId: string): Vec3 {
  const center = atomById(mol, atomId)
  if (!center) return [1, 0.2, 0.3]
  const neighborDirs = neighborsOf(mol, atomId)
    .map((id) => {
      const other = mol.atoms.find((atom) => atom.id === id)
      return other ? vec.normalize(vec.sub(other.pos, center.pos)) : null
    })
    .filter((value): value is Vec3 => value !== null)
  if (neighborDirs.length === 0) {
    return vec.normalize([0.82, 0.55, 0.24])
  }
  let best: Vec3 = FIBONACCI_POINTS[0]
  let bestScore = -Infinity
  for (const point of FIBONACCI_POINTS) {
    const minAngle = neighborDirs.reduce((min, dir) => Math.min(min, vec.dot(point, dir)), Infinity)
    if (minAngle > bestScore) {
      bestScore = minAngle
      best = point
    }
  }
  return best
}

export function freePosition(mol: Molecule): Vec3 {
  if (mol.atoms.length === 0) return [0, 0, 0]
  const index = mol.atoms.length
  const angle = index * 2.399963229728653
  const radius = 3.1 + (index % 3) * 0.55
  return [
    Math.cos(angle) * radius,
    Math.sin(angle) * radius * 0.58,
    Math.sin(angle * 1.7) * 1.7,
  ]
}

export function attachmentPosition(
  mol: Molecule,
  centerId: string,
  newElement: ElementSymbol,
  order: 1 | 2 | 3,
): Vec3 {
  const center = atomById(mol, centerId)
  if (!center) return freePosition(mol)
  const dir = suggestBondDirection(mol, centerId)
  return vec.add(center.pos, vec.scale(dir, bondLength(center.el, newElement, order) * 1.08))
}
