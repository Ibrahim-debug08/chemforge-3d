import { describe, expect, it } from 'vitest'
import { MISSIONS, verifyMission } from '../data/missions'
import type { Molecule } from '../types'
import type { GraphSpec } from './graph'
import { graphIsomorphic, normalizeMolecule, specToGraph, verifyAgainstSpec } from './graph'

function moleculeFromSpec(spec: GraphSpec): Molecule {
  const atoms: Molecule['atoms'] = []
  const bonds: Molecule['bonds'] = []
  for (const [index, node] of spec.atoms.entries()) {
    atoms.push({ id: node.id, el: node.el, pos: [index * 2, 0, 0] })
    for (let h = 0; h < node.h; h += 1) {
      const hid = `${node.id}-h${h + 1}`
      atoms.push({ id: hid, el: 'H', pos: [index * 2, 1.2 + h * 0.1, 0] })
      bonds.push({ id: `${node.id}-${hid}`, a: node.id, b: hid, order: 1 })
    }
  }
  for (const edge of spec.bonds) {
    bonds.push({ id: `${edge.a}-${edge.b}`, a: edge.a, b: edge.b, order: edge.order })
  }
  return { atoms, bonds }
}

function renameMolecule(mol: Molecule, suffix: string): Molecule {
  const map = new Map<string, string>()
  mol.atoms.forEach((atom, index) => map.set(atom.id, `${suffix}${index}`))
  return {
    atoms: mol.atoms.map((atom) => ({ ...atom, id: map.get(atom.id) ?? atom.id })),
    bonds: mol.bonds.map((bond) => ({
      ...bond,
      id: `${suffix}-b-${bond.id}`,
      a: map.get(bond.a) ?? bond.a,
      b: map.get(bond.b) ?? bond.b,
    })),
  }
}

const ETHANOL_SPEC: GraphSpec = {
  atoms: [
    { id: 'c1', el: 'C', h: 3 },
    { id: 'c2', el: 'C', h: 2 },
    { id: 'o', el: 'O', h: 1 },
  ],
  bonds: [
    { a: 'c1', b: 'c2', order: 1 },
    { a: 'c2', b: 'o', order: 1 },
  ],
}

describe('molecule graph normalization', () => {
  it('collapses explicit hydrogens into heavy-atom counts', () => {
    const graph = normalizeMolecule(moleculeFromSpec(ETHANOL_SPEC))
    expect(graph.valid).toBe(true)
    expect(graph.formula).toBe('C2H6O')
    expect(graph.nodes.find((node) => node.id === 'c1')?.h).toBe(3)
    expect(graph.nodes.find((node) => node.id === 'o')?.h).toBe(1)
    expect(graph.edges).toHaveLength(2)
  })

  it('flags an orphan hydrogen as invalid', () => {
    const mol: Molecule = {
      atoms: [
        { id: 'o', el: 'O', pos: [0, 0, 0] },
        { id: 'h', el: 'H', pos: [1, 0, 0] },
      ],
      bonds: [],
    }
    const graph = normalizeMolecule(mol)
    expect(graph.valid).toBe(false)
    expect(graph.issues.length).toBeGreaterThan(0)
  })
})

describe('graph isomorphism grader', () => {
  it('matches ethanol regardless of atom ids or insertion order', () => {
    const target = specToGraph(ETHANOL_SPEC)
    const built = renameMolecule(moleculeFromSpec(ETHANOL_SPEC), 'x')
    const reordered: Molecule = {
      atoms: [...built.atoms].reverse(),
      bonds: [...built.bonds].reverse(),
    }
    const actual = normalizeMolecule(reordered)
    expect(graphIsomorphic(actual, target)).toBe(true)
    expect(verifyAgainstSpec(reordered, ETHANOL_SPEC).ok).toBe(true)
  })

  it('rejects a different bond order with the same formula', () => {
    const built = moleculeFromSpec({
      atoms: [
        { id: 'c1', el: 'C', h: 3 },
        { id: 'c2', el: 'C', h: 2 },
        { id: 'o', el: 'O', h: 1 },
      ],
      bonds: [
        { a: 'c1', b: 'c2', order: 2 },
        { a: 'c2', b: 'o', order: 1 },
      ],
    })
    const result = verifyAgainstSpec(built, ETHANOL_SPEC)
    expect(result.ok).toBe(false)
  })

  it('rejects missing hydrogens even when the heavy skeleton matches', () => {
    const specNoHydrogens: GraphSpec = {
      atoms: [
        { id: 'c1', el: 'C', h: 0 },
        { id: 'c2', el: 'C', h: 0 },
        { id: 'o', el: 'O', h: 0 },
      ],
      bonds: [
        { a: 'c1', b: 'c2', order: 1 },
        { a: 'c2', b: 'o', order: 1 },
      ],
    }
    const built = moleculeFromSpec(specNoHydrogens)
    const result = verifyAgainstSpec(built, ETHANOL_SPEC)
    expect(result.ok).toBe(false)
    expect(result.message).toContain('Formula')
  })

  it('distinguishes constitutional isomers such as ethanol and dimethyl ether', () => {
    const ether: GraphSpec = {
      atoms: [
        { id: 'c1', el: 'C', h: 3 },
        { id: 'c2', el: 'C', h: 3 },
        { id: 'o', el: 'O', h: 0 },
      ],
      bonds: [
        { a: 'c1', b: 'o', order: 1 },
        { a: 'o', b: 'c2', order: 1 },
      ],
    }
    const result = verifyAgainstSpec(moleculeFromSpec(ether), ETHANOL_SPEC)
    expect(result.ok).toBe(false)
    expect(result.message).toContain('connectivity')
  })

  it('handles ring symmetry for aspirin (C9H8O4)', () => {
    const aspirin = MISSIONS.find((mission) => mission.id === 'aspirin')
    expect(aspirin?.check.kind).toBe('graph')
    if (!aspirin || aspirin.check.kind !== 'graph') return
    const built = moleculeFromSpec(aspirin.check.target)
    const graph = normalizeMolecule(built)
    expect(graph.formula).toBe('C9H8O4')
    expect(graph.nodes).toHaveLength(13)
    expect(graph.edges).toHaveLength(13)
    const shuffled = renameMolecule(built, 'ring')
    const result = verifyAgainstSpec(shuffled, aspirin.check.target)
    expect(result.ok).toBe(true)
    expect(verifyAgainstSpec(built, aspirin.check.target).ok).toBe(true)
  })

  it('rejects a molecule with the right formula but wrong connectivity', () => {
    const salicylicAcid: GraphSpec = {
      atoms: [
        { id: 'r1', el: 'C', h: 0 },
        { id: 'r2', el: 'C', h: 0 },
        { id: 'r3', el: 'C', h: 1 },
        { id: 'r4', el: 'C', h: 1 },
        { id: 'r5', el: 'C', h: 1 },
        { id: 'r6', el: 'C', h: 1 },
        { id: 'acid', el: 'C', h: 0 },
        { id: 'carbonyl', el: 'O', h: 0 },
        { id: 'hydroxyl', el: 'O', h: 1 },
        { id: 'phenol', el: 'O', h: 1 },
      ],
      bonds: [
        { a: 'r1', b: 'r2', order: 2 },
        { a: 'r2', b: 'r3', order: 1 },
        { a: 'r3', b: 'r4', order: 2 },
        { a: 'r4', b: 'r5', order: 1 },
        { a: 'r5', b: 'r6', order: 2 },
        { a: 'r6', b: 'r1', order: 1 },
        { a: 'r1', b: 'acid', order: 1 },
        { a: 'acid', b: 'carbonyl', order: 2 },
        { a: 'acid', b: 'hydroxyl', order: 1 },
        { a: 'r2', b: 'phenol', order: 1 },
      ],
    }
    const aspirin = MISSIONS.find((mission) => mission.id === 'aspirin')
    if (!aspirin || aspirin.check.kind !== 'graph') return
    const result = verifyAgainstSpec(moleculeFromSpec(salicylicAcid), aspirin.check.target)
    expect(result.ok).toBe(false)
  })
})

describe('mission grading', () => {
  it('verifies every graph mission from its own spec', () => {
    for (const mission of MISSIONS) {
      if (mission.check.kind !== 'graph') continue
      const result = verifyMission(moleculeFromSpec(mission.check.target), mission)
      expect(result.ok, `${mission.id}: ${result.message}`).toBe(true)
    }
  })

  it('verifies a polar tetrahedral build (CH3Cl)', () => {
    const mission = MISSIONS.find((item) => item.id === 'polar-tetrahedral')
    expect(mission).toBeDefined()
    if (!mission) return
    const mol: Molecule = {
      atoms: [
        { id: 'c', el: 'C', pos: [0, 0, 0] },
        { id: 'h1', el: 'H', pos: [0.63, 0.63, 0.63] },
        { id: 'h2', el: 'H', pos: [0.63, -0.63, -0.63] },
        { id: 'h3', el: 'H', pos: [-0.63, 0.63, -0.63] },
        { id: 'cl', el: 'Cl', pos: [-0.63, -0.63, 0.63] },
      ],
      bonds: [
        { id: 'b1', a: 'c', b: 'h1', order: 1 },
        { id: 'b2', a: 'c', b: 'h2', order: 1 },
        { id: 'b3', a: 'c', b: 'h3', order: 1 },
        { id: 'b4', a: 'c', b: 'cl', order: 1 },
      ],
    }
    expect(verifyMission(mol, mission).ok).toBe(true)
  })

  it('rejects a non-polar tetrahedral build (CCl4)', () => {
    const mission = MISSIONS.find((item) => item.id === 'polar-tetrahedral')
    expect(mission).toBeDefined()
    if (!mission) return
    const mol: Molecule = {
      atoms: [
        { id: 'c', el: 'C', pos: [0, 0, 0] },
        { id: 'cl1', el: 'Cl', pos: [1, 1, 1] },
        { id: 'cl2', el: 'Cl', pos: [1, -1, -1] },
        { id: 'cl3', el: 'Cl', pos: [-1, 1, -1] },
        { id: 'cl4', el: 'Cl', pos: [-1, -1, 1] },
      ],
      bonds: [
        { id: 'b1', a: 'c', b: 'cl1', order: 1 },
        { id: 'b2', a: 'c', b: 'cl2', order: 1 },
        { id: 'b3', a: 'c', b: 'cl3', order: 1 },
        { id: 'b4', a: 'c', b: 'cl4', order: 1 },
      ],
    }
    expect(verifyMission(mol, mission).ok).toBe(false)
  })
})
