import type { BondAngle, CenterGeometry, Molecule, Vec3 } from '../types'
import { bondLength, bondsOf, lonePairCount, neighborsOf } from './chemistry'
import { vec } from './vec'

const DEG = 180 / Math.PI

export function geometryFromDomains(domains: number, lonePairs: number): {
  electronGeometry: string
  shape: string
  idealAngle: number
} {
  if (domains <= 1) {
    return { electronGeometry: 'Terminal', shape: 'Terminal', idealAngle: 180 }
  }
  if (domains === 2) {
    return { electronGeometry: 'Linear', shape: 'Linear', idealAngle: 180 }
  }
  if (domains === 3) {
    if (lonePairs === 0) return { electronGeometry: 'Trigonal Planar', shape: 'Trigonal Planar', idealAngle: 120 }
    if (lonePairs === 1) return { electronGeometry: 'Trigonal Planar', shape: 'Bent', idealAngle: 118 }
    return { electronGeometry: 'Trigonal Planar', shape: 'Linear', idealAngle: 180 }
  }
  if (domains === 4) {
    if (lonePairs === 0) return { electronGeometry: 'Tetrahedral', shape: 'Tetrahedral', idealAngle: 109.5 }
    if (lonePairs === 1) return { electronGeometry: 'Tetrahedral', shape: 'Trigonal Pyramidal', idealAngle: 107 }
    if (lonePairs === 2) return { electronGeometry: 'Tetrahedral', shape: 'Bent', idealAngle: 104.5 }
    return { electronGeometry: 'Tetrahedral', shape: 'Linear', idealAngle: 180 }
  }
  if (domains === 5) {
    if (lonePairs === 0) return { electronGeometry: 'Trigonal Bipyramidal', shape: 'Trigonal Bipyramidal', idealAngle: 116.5 }
    if (lonePairs === 1) return { electronGeometry: 'Trigonal Bipyramidal', shape: 'Seesaw', idealAngle: 101 }
    if (lonePairs === 2) return { electronGeometry: 'Trigonal Bipyramidal', shape: 'T-shaped', idealAngle: 90 }
    return { electronGeometry: 'Trigonal Bipyramidal', shape: 'Linear', idealAngle: 180 }
  }
  if (domains === 6) {
    if (lonePairs === 0) return { electronGeometry: 'Octahedral', shape: 'Octahedral', idealAngle: 90 }
    if (lonePairs === 1) return { electronGeometry: 'Octahedral', shape: 'Square Pyramidal', idealAngle: 90 }
    if (lonePairs === 2) return { electronGeometry: 'Octahedral', shape: 'Square Planar', idealAngle: 90 }
    return { electronGeometry: 'Octahedral', shape: 'Square Planar', idealAngle: 90 }
  }
  return { electronGeometry: 'Complex', shape: 'Complex', idealAngle: 90 }
}

export function describeCenter(mol: Molecule, atomId: string): CenterGeometry | null {
  const neighbors = neighborsOf(mol, atomId)
  const lonePairs = lonePairCount(mol, atomId)
  const domains = neighbors.length + lonePairs
  if (neighbors.length === 0) return null
  const { electronGeometry, shape, idealAngle } = geometryFromDomains(domains, lonePairs)
  return {
    atomId,
    bonds: neighbors.length,
    lonePairs,
    domains,
    electronGeometry,
    shape,
    idealAngle,
    angles: bondAnglesAt(mol, atomId),
  }
}

export function bondAnglesAt(mol: Molecule, atomId: string): BondAngle[] {
  const center = mol.atoms.find((a) => a.id === atomId)
  if (!center) return []
  const neighbors = neighborsOf(mol, atomId)
  const angles: BondAngle[] = []
  for (let i = 0; i < neighbors.length; i += 1) {
    for (let j = i + 1; j < neighbors.length; j += 1) {
      const a = mol.atoms.find((atom) => atom.id === neighbors[i])
      const b = mol.atoms.find((atom) => atom.id === neighbors[j])
      if (!a || !b) continue
      const u = vec.normalize(vec.sub(a.pos, center.pos))
      const v = vec.normalize(vec.sub(b.pos, center.pos))
      const cos = Math.max(-1, Math.min(1, vec.dot(u, v)))
      angles.push({ a: a.id, b: b.id, degrees: Math.acos(cos) * DEG })
    }
  }
  return angles.sort((x, y) => y.degrees - x.degrees)
}

export function allCenters(mol: Molecule): CenterGeometry[] {
  return mol.atoms
    .map((atom) => describeCenter(mol, atom.id))
    .filter((value): value is CenterGeometry => value !== null)
    .sort((a, b) => b.domains - a.domains || b.bonds - a.bonds)
}

export interface LonePairRender {
  atomId: string
  positions: Vec3[]
}

function seedDirections(bonds: Vec3[], count: number): Vec3[] {
  const out: Vec3[] = []
  const avg =
    bonds.length > 0
      ? vec.normalize(bonds.reduce((sum, d) => vec.add(sum, d), [0, 0, 0] as Vec3))
      : ([0, 0, 0] as Vec3)
  const axis = vec.normalize(
    Math.abs(avg[1]) < 0.9 ? vec.cross(avg, [0, 1, 0]) : vec.cross(avg, [1, 0, 0]),
  )
  const perp = vec.normalize(vec.cross(avg, axis))
  for (let i = 0; i < count; i += 1) {
    const angle = (i / Math.max(1, count)) * Math.PI * 2 + 0.8
    const seeded = vec.normalize(
      vec.add(
        vec.scale(avg, -0.65),
        vec.add(vec.scale(axis, Math.cos(angle)), vec.scale(perp, Math.sin(angle))),
      ),
    )
    if (bonds.length === 0) {
      const t = (i + 1) / (count + 1)
      const phi = Math.acos(1 - 2 * t)
      const theta = Math.PI * (1 + Math.sqrt(5)) * i
      out.push([Math.cos(theta) * Math.sin(phi), Math.cos(phi), Math.sin(theta) * Math.sin(phi)])
    } else {
      out.push(seeded)
    }
  }
  return out
}

/** Place lone-pair lobes in the empty VSEPR pockets around an atom. */
export function lonePairPositions(mol: Molecule): LonePairRender[] {
  const result: LonePairRender[] = []
  for (const atom of mol.atoms) {
    const count = lonePairCount(mol, atom.id)
    if (count === 0) continue
    const bonds = bondsOf(mol, atom.id)
      .map((bond) => {
        const otherId = bond.a === atom.id ? bond.b : bond.a
        const other = mol.atoms.find((a) => a.id === otherId)
        return other ? vec.normalize(vec.sub(other.pos, atom.pos)) : null
      })
      .filter((value): value is Vec3 => value !== null)
    const bondLengths = bondsOf(mol, atom.id)
      .map((bond) => {
        const otherId = bond.a === atom.id ? bond.b : bond.a
        const other = mol.atoms.find((a) => a.id === otherId)
        return other ? bondLength(atom.el, other.el, bond.order) : null
      })
      .filter((value): value is number => value !== null)
    const dirs = seedDirections(bonds, count)
    for (let iteration = 0; iteration < 90; iteration += 1) {
      for (let i = 0; i < dirs.length; i += 1) {
        let force: Vec3 = [0, 0, 0]
        for (const bondDir of bonds) {
          const delta = vec.sub(dirs[i], bondDir)
          const d = Math.max(0.12, vec.length(delta))
          force = vec.add(force, vec.scale(delta, 1 / (d * d * d)))
        }
        for (let j = 0; j < dirs.length; j += 1) {
          if (j === i) continue
          const delta = vec.sub(dirs[i], dirs[j])
          const d = Math.max(0.12, vec.length(delta))
          force = vec.add(force, vec.scale(delta, 1.35 / (d * d * d)))
        }
        dirs[i] = vec.normalize(vec.add(dirs[i], vec.scale(force, 0.02)))
      }
    }
    const avgBond =
      bondLengths.length > 0
        ? bondLengths.reduce((sum, value) => sum + value, 0) / bondLengths.length
        : 0.9
    const lobeDistance = avgBond * 0.52
    result.push({
      atomId: atom.id,
      positions: dirs.map((dir) => vec.add(atom.pos, vec.scale(dir, lobeDistance))),
    })
  }
  return result
}

export interface PhysicsState {
  positions: Map<string, Vec3>
  velocities: Map<string, Vec3>
}

export function createPhysicsState(mol: Molecule): PhysicsState {
  const positions = new Map<string, Vec3>()
  const velocities = new Map<string, Vec3>()
  for (const atom of mol.atoms) {
    positions.set(atom.id, [...atom.pos] as Vec3)
    velocities.set(atom.id, [0, 0, 0])
  }
  return { positions, velocities }
}

export function syncPhysicsState(mol: Molecule, state: PhysicsState): void {
  const ids = new Set(mol.atoms.map((a) => a.id))
  for (const id of [...state.positions.keys()]) {
    if (!ids.has(id)) {
      state.positions.delete(id)
      state.velocities.delete(id)
    }
  }
  const count = mol.atoms.length
  for (const atom of mol.atoms) {
    if (!state.positions.has(atom.id)) {
      state.positions.set(atom.id, [...atom.pos] as Vec3)
      state.velocities.set(atom.id, [0, 0, 0])
    }
  }
  // Nudge a freshly-created atom if it landed on top of an existing one.
  for (const atom of mol.atoms) {
    const pos = state.positions.get(atom.id)
    if (!pos) continue
    for (const other of mol.atoms) {
      if (other.id === atom.id) continue
      const op = state.positions.get(other.id)
      if (!op) continue
      if (vec.dist(pos, op) < 0.35) {
        const shift = ((count % 7) + 1) * 0.09
        state.positions.set(atom.id, [pos[0] + shift, pos[1] + shift * 0.6, pos[2] - shift])
        break
      }
    }
  }
}

function sharedNeighbor(mol: Molecule, a: string, b: string): boolean {
  const na = new Set(neighborsOf(mol, a))
  return neighborsOf(mol, b).some((id) => na.has(id))
}

/** One semi-implicit integration step: bonds are springs, non-bonded atoms repel,
 *  and bond-angle springs encode the current VSEPR electron-domain geometry. */
export function stepPhysics(mol: Molecule, state: PhysicsState, dt: number): void {
  const clampedDt = Math.max(0.004, Math.min(0.02, dt))
  for (const atom of mol.atoms) {
    if (!state.positions.has(atom.id)) state.positions.set(atom.id, [...atom.pos] as Vec3)
    if (!state.velocities.has(atom.id)) state.velocities.set(atom.id, [0, 0, 0])
  }
  const forces = new Map<string, Vec3>()
  for (const atom of mol.atoms) forces.set(atom.id, [0, 0, 0])

  const addForce = (id: string, f: Vec3) => {
    const current = forces.get(id)
    if (current) forces.set(id, vec.add(current, f))
  }

  for (const bond of mol.bonds) {
    const pa = state.positions.get(bond.a)
    const pb = state.positions.get(bond.b)
    const atomA = mol.atoms.find((a) => a.id === bond.a)
    const atomB = mol.atoms.find((a) => a.id === bond.b)
    if (!pa || !pb || !atomA || !atomB) continue
    const delta = vec.sub(pb, pa)
    const distance = Math.max(0.08, vec.length(delta))
    const direction = vec.scale(delta, 1 / distance)
    const target = bondLength(atomA.el, atomB.el, bond.order)
    const stiffness = bond.order === 1 ? 46 : bond.order === 2 ? 80 : 120
    const spring = (distance - target) * stiffness
    addForce(bond.a, vec.scale(direction, spring))
    addForce(bond.b, vec.scale(direction, -spring))
  }

  const atomCount = mol.atoms.length
  for (let i = 0; i < atomCount; i += 1) {
    for (let j = i + 1; j < atomCount; j += 1) {
      const a = mol.atoms[i]
      const b = mol.atoms[j]
      if (mol.bonds.some((bond) => (bond.a === a.id && bond.b === b.id) || (bond.a === b.id && bond.b === a.id))) {
        continue
      }
      if (sharedNeighbor(mol, a.id, b.id)) continue
      const pa = state.positions.get(a.id)
      const pb = state.positions.get(b.id)
      if (!pa || !pb) continue
      const delta = vec.sub(pb, pa)
      const distance = Math.max(0.22, vec.length(delta))
      if (distance > 4.2) continue
      const direction = vec.scale(delta, 1 / distance)
      const strength = 4.2 / (distance * distance)
      addForce(a.id, vec.scale(direction, -strength))
      addForce(b.id, vec.scale(direction, strength))
    }
  }

  for (const atom of mol.atoms) {
    const neighbors = neighborsOf(mol, atom.id)
    if (neighbors.length < 2) continue
    const info = describeCenter(mol, atom.id)
    if (!info) continue
    const center = state.positions.get(atom.id)
    if (!center) continue
    for (let i = 0; i < neighbors.length; i += 1) {
      for (let j = i + 1; j < neighbors.length; j += 1) {
        const pj = state.positions.get(neighbors[i])
        const pk = state.positions.get(neighbors[j])
        if (!pj || !pk) continue
        const u = vec.normalize(vec.sub(pj, center))
        const v = vec.normalize(vec.sub(pk, center))
        const cos = Math.max(-1, Math.min(1, vec.dot(u, v)))
        const theta = Math.acos(cos)
        const axisRaw = vec.cross(u, v)
        const axisLength = vec.length(axisRaw)
        const axis =
          axisLength > 1e-4
            ? vec.normalize(axisRaw)
            : vec.normalize(vec.cross(u, Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]))
        const perpJ = vec.normalize(vec.cross(u, axis))
        const perpK = vec.normalize(vec.cross(axis, v))
        const error = info.idealAngle / DEG - theta
        const lenJ = Math.max(0.35, vec.dist(pj, center))
        const lenK = Math.max(0.35, vec.dist(pk, center))
        const kAngle = 38
        addForce(neighbors[i], vec.scale(perpJ, (kAngle * error) / lenJ))
        addForce(neighbors[j], vec.scale(perpK, (kAngle * error) / lenK))
      }
    }
  }

  const damping = 0.9
  for (const atom of mol.atoms) {
    const pos = state.positions.get(atom.id)
    const vel = state.velocities.get(atom.id)
    const force = forces.get(atom.id)
    if (!pos || !vel || !force) continue
    let vx = (vel[0] + force[0] * clampedDt) * damping
    let vy = (vel[1] + force[1] * clampedDt) * damping
    let vz = (vel[2] + force[2] * clampedDt) * damping
    const speed = Math.hypot(vx, vy, vz)
    const maxSpeed = 7
    if (speed > maxSpeed) {
      vx *= maxSpeed / speed
      vy *= maxSpeed / speed
      vz *= maxSpeed / speed
    }
    if (!Number.isFinite(vx + vy + vz)) {
      vx = 0
      vy = 0
      vz = 0
    }
    state.velocities.set(atom.id, [vx, vy, vz])
    state.positions.set(atom.id, [
      pos[0] + vx * clampedDt,
      pos[1] + vy * clampedDt,
      pos[2] + vz * clampedDt,
    ])
  }

  if (mol.atoms.length > 0) {
    let center: Vec3 = [0, 0, 0]
    for (const atom of mol.atoms) {
      const pos = state.positions.get(atom.id)
      if (pos) center = vec.add(center, pos)
    }
    center = vec.scale(center, 1 / mol.atoms.length)
    for (const atom of mol.atoms) {
      const pos = state.positions.get(atom.id)
      if (pos) state.positions.set(atom.id, vec.sub(pos, center))
    }
  }
}

export function positionsRecord(_mol: Molecule, state: PhysicsState): Record<string, Vec3> {
  const out: Record<string, Vec3> = {}
  for (const [id, pos] of state.positions) out[id] = pos
  return out
}

export function atomPositions(mol: Molecule): Record<string, Vec3> {
  const out: Record<string, Vec3> = {}
  for (const atom of mol.atoms) out[atom.id] = atom.pos
  return out
}
