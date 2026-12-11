import type { BondOrder, ElementSymbol, Molecule } from '../types'
import { formulaFromCounts } from './chemistry'

export interface GraphNode {
  id: string
  el: ElementSymbol
  h: number
}

export interface GraphEdge {
  a: string
  b: string
  order: BondOrder
}

export interface NormalizedGraph {
  nodes: GraphNode[]
  edges: GraphEdge[]
  formula: string
  valid: boolean
  issues: string[]
}

export interface GraphSpec {
  atoms: { id: string; el: ElementSymbol; h: number }[]
  bonds: { a: string; b: string; order: BondOrder }[]
}

export function specToGraph(spec: GraphSpec): NormalizedGraph {
  const counts: Partial<Record<ElementSymbol, number>> = {}
  for (const atom of spec.atoms) {
    counts[atom.el] = (counts[atom.el] ?? 0) + 1
    counts.H = (counts.H ?? 0) + atom.h
  }
  return {
    nodes: spec.atoms.map((atom) => ({ ...atom })),
    edges: spec.bonds.map((bond) => ({ ...bond })),
    formula: formulaFromCounts(counts),
    valid: true,
    issues: [],
  }
}

/** Collapse explicit hydrogens into heavy-atom H counts. */
export function normalizeMolecule(mol: Molecule): NormalizedGraph {
  const issues: string[] = []
  const hydrogens = mol.atoms.filter((atom) => atom.el === 'H')
  const heavy = mol.atoms.filter((atom) => atom.el !== 'H')
  const hByHeavy = new Map<string, number>()
  for (const h of hydrogens) {
    const bonds = mol.bonds.filter((bond) => bond.a === h.id || bond.b === h.id)
    if (bonds.length !== 1) {
      issues.push(`Hydrogen ${h.id} must have exactly one bond.`)
      continue
    }
    const partnerId = bonds[0].a === h.id ? bonds[0].b : bonds[0].a
    const partner = mol.atoms.find((atom) => atom.id === partnerId)
    if (!partner || partner.el === 'H') {
      issues.push('Two hydrogen atoms cannot be bonded to each other.')
      continue
    }
    hByHeavy.set(partnerId, (hByHeavy.get(partnerId) ?? 0) + 1)
  }
  if (heavy.length === 0) issues.push('The structure contains no heavy atoms.')
  const nodes: GraphNode[] = heavy.map((atom) => ({
    id: atom.id,
    el: atom.el,
    h: hByHeavy.get(atom.id) ?? 0,
  }))
  const edges: GraphEdge[] = mol.bonds
    .filter((bond) => {
      const a = mol.atoms.find((atom) => atom.id === bond.a)
      const b = mol.atoms.find((atom) => atom.id === bond.b)
      return Boolean(a && b && a.el !== 'H' && b.el !== 'H')
    })
    .map((bond) => ({ a: bond.a, b: bond.b, order: bond.order }))
  const counts: Partial<Record<ElementSymbol, number>> = {}
  for (const atom of heavy) counts[atom.el] = (counts[atom.el] ?? 0) + 1
  counts.H = (counts.H ?? 0) + hydrogens.length
  return {
    nodes,
    edges,
    formula: formulaFromCounts(counts),
    valid: issues.length === 0,
    issues,
  }
}

function buildAdjacency(graph: NormalizedGraph): Map<string, Map<string, number>> {
  const adjacency = new Map<string, Map<string, number>>()
  for (const node of graph.nodes) adjacency.set(node.id, new Map())
  for (const edge of graph.edges) {
    const a = adjacency.get(edge.a)
    const b = adjacency.get(edge.b)
    if (!a || !b) continue
    a.set(edge.b, edge.order)
    b.set(edge.a, edge.order)
  }
  return adjacency
}

function nodeLabel(node: GraphNode): string {
  return `${node.el}:${node.h}`
}

function neighborProfile(
  nodeId: string,
  graph: NormalizedGraph,
  adjacency: Map<string, Map<string, number>>,
): string {
  const byId = new Map(graph.nodes.map((node) => [node.id, node]))
  const neighbors = [...(adjacency.get(nodeId)?.entries() ?? [])].map(([id, order]) => {
    const node = byId.get(id)
    return `${node ? nodeLabel(node) : '?'}:${order}`
  })
  return neighbors.sort().join('|')
}

function quickReject(a: NormalizedGraph, b: NormalizedGraph): boolean {
  if (!a.valid || !b.valid) return true
  if (a.formula !== b.formula) return true
  if (a.nodes.length !== b.nodes.length) return true
  if (a.edges.length !== b.edges.length) return true
  if (a.edges.reduce((sum, edge) => sum + edge.order, 0) !== b.edges.reduce((sum, edge) => sum + edge.order, 0)) {
    return true
  }
  const aCounts = new Map<string, number>()
  const bCounts = new Map<string, number>()
  for (const node of a.nodes) aCounts.set(nodeLabel(node), (aCounts.get(nodeLabel(node)) ?? 0) + 1)
  for (const node of b.nodes) bCounts.set(nodeLabel(node), (bCounts.get(nodeLabel(node)) ?? 0) + 1)
  if (aCounts.size !== bCounts.size) return true
  for (const [key, value] of aCounts) if (bCounts.get(key) !== value) return true

  const adjA = buildAdjacency(a)
  const adjB = buildAdjacency(b)
  const aProfiles = a.nodes.map((node) => {
    const degree = adjA.get(node.id)?.size ?? 0
    const sum = [...(adjA.get(node.id)?.values() ?? [])].reduce((total, value) => total + value, 0)
    return `${nodeLabel(node)}|d${degree}|s${sum}|${neighborProfile(node.id, a, adjA)}`
  })
  const bProfiles = b.nodes.map((node) => {
    const degree = adjB.get(node.id)?.size ?? 0
    const sum = [...(adjB.get(node.id)?.values() ?? [])].reduce((total, value) => total + value, 0)
    return `${nodeLabel(node)}|d${degree}|s${sum}|${neighborProfile(node.id, b, adjB)}`
  })
  aProfiles.sort()
  bProfiles.sort()
  return aProfiles.some((profile, index) => profile !== bProfiles[index])
}

export function graphIsomorphic(a: NormalizedGraph, b: NormalizedGraph): boolean {
  if (quickReject(a, b)) return false
  const adjA = buildAdjacency(a)
  const adjB = buildAdjacency(b)

  const order = [...a.nodes].sort((x, y) => {
    const degreeX = adjA.get(x.id)?.size ?? 0
    const degreeY = adjA.get(y.id)?.size ?? 0
    const sumX = [...(adjA.get(x.id)?.values() ?? [])].reduce((sum, value) => sum + value, 0)
    const sumY = [...(adjA.get(y.id)?.values() ?? [])].reduce((sum, value) => sum + value, 0)
    return degreeY - degreeX || sumY - sumX || nodeLabel(x).localeCompare(nodeLabel(y))
  })

  const candidatesFor = (target: GraphNode): GraphNode[] => {
    const targetDegree = adjA.get(target.id)?.size ?? 0
    const targetSum = [...(adjA.get(target.id)?.values() ?? [])].reduce((sum, value) => sum + value, 0)
    const targetProfile = neighborProfile(target.id, a, adjA)
    return b.nodes.filter((candidate) => {
      if (nodeLabel(candidate) !== nodeLabel(target)) return false
      const degree = adjB.get(candidate.id)?.size ?? 0
      const sum = [...(adjB.get(candidate.id)?.values() ?? [])].reduce((total, value) => total + value, 0)
      return degree === targetDegree && sum === targetSum && neighborProfile(candidate.id, b, adjB) === targetProfile
    })
  }

  const mapping = new Map<string, string>()
  const used = new Set<string>()

  const search = (index: number): boolean => {
    if (index === order.length) return true
    const target = order[index]
    for (const candidate of candidatesFor(target)) {
      if (used.has(candidate.id)) continue
      let compatible = true
      for (const [neighborId, orderValue] of adjA.get(target.id) ?? []) {
        const mappedNeighbor = mapping.get(neighborId)
        if (!mappedNeighbor) continue
        if (adjB.get(candidate.id)?.get(mappedNeighbor) !== orderValue) {
          compatible = false
          break
        }
      }
      if (compatible) {
        for (const [neighborId, orderValue] of adjB.get(candidate.id) ?? []) {
          if (!used.has(neighborId)) continue
          for (const [targetId, mapped] of mapping) {
            if (mapped === neighborId && adjA.get(target.id)?.get(targetId) !== orderValue) {
              compatible = false
              break
            }
          }
          if (!compatible) break
        }
      }
      if (!compatible) continue
      mapping.set(target.id, candidate.id)
      used.add(candidate.id)
      if (search(index + 1)) return true
      mapping.delete(target.id)
      used.delete(candidate.id)
    }
    return false
  }

  const result = search(0)
  return result
}

export interface VerificationResult {
  ok: boolean
  message: string
  actualFormula: string
  targetFormula: string
}

export function verifyAgainstSpec(mol: Molecule, spec: GraphSpec): VerificationResult {
  const actual = normalizeMolecule(mol)
  const target = specToGraph(spec)
  if (!actual.valid) {
    return {
      ok: false,
      message: actual.issues[0] ?? 'Invalid structure.',
      actualFormula: actual.formula,
      targetFormula: target.formula,
    }
  }
  if (actual.formula !== target.formula) {
    return {
      ok: false,
      message: `Formula is ${actual.formula || 'empty'}, but the target is ${target.formula}.`,
      actualFormula: actual.formula,
      targetFormula: target.formula,
    }
  }
  if (actual.nodes.length !== target.nodes.length) {
    return {
      ok: false,
      message: `Target uses ${target.nodes.length} heavy atoms; this build has ${actual.nodes.length}.`,
      actualFormula: actual.formula,
      targetFormula: target.formula,
    }
  }
  if (!graphIsomorphic(actual, target)) {
    return {
      ok: false,
      message: 'Formula matches, but the connectivity or bond orders do not. Re-check the skeleton.',
      actualFormula: actual.formula,
      targetFormula: target.formula,
    }
  }
  return {
    ok: true,
    message: 'Exact graph match — synthesis verified.',
    actualFormula: actual.formula,
    targetFormula: target.formula,
  }
}
