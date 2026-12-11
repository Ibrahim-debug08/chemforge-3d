import { describe, expect, it } from 'vitest'
import type { Bond, Molecule, Vec3 } from '../types'
import {
  canAddBond,
  canSetBondOrder,
  formalCharge,
  lonePairCount,
  molecularDipole,
  molecularFormula,
  partialCharges,
  bondLength,
} from './chemistry'
import { createPhysicsState, stepPhysics, bondAnglesAt } from './geometry'

const atom = (id: string, el: Molecule['atoms'][number]['el'], pos: Vec3) => ({ id, el, pos })
const bond = (id: string, a: string, b: string, order: 1 | 2 | 3 = 1): Bond => ({
  id,
  a,
  b,
  order,
})

const water: Molecule = {
  atoms: [
    atom('o', 'O', [0, 0, 0]),
    atom('h1', 'H', [0.76, 0.59, 0]),
    atom('h2', 'H', [-0.76, 0.59, 0]),
  ],
  bonds: [bond('b1', 'o', 'h1'), bond('b2', 'o', 'h2')],
}

const methane: Molecule = {
  atoms: [
    atom('c', 'C', [0, 0, 0]),
    atom('h1', 'H', [1, 1, 1]),
    atom('h2', 'H', [1, -1, -1]),
    atom('h3', 'H', [-1, 1, -1]),
    atom('h4', 'H', [-1, -1, 1]),
  ],
  bonds: [
    bond('b1', 'c', 'h1'),
    bond('b2', 'c', 'h2'),
    bond('b3', 'c', 'h3'),
    bond('b4', 'c', 'h4'),
  ],
}

describe('valence calculator', () => {
  it('derives lone pairs from valence electrons and bond order', () => {
    expect(lonePairCount(water, 'o')).toBe(2)
    expect(lonePairCount(water, 'h1')).toBe(0)
    expect(lonePairCount(methane, 'c')).toBe(0)

    const ammonia: Molecule = {
      atoms: [atom('n', 'N', [0, 0, 0]), atom('h1', 'H', [1, 0, 0]), atom('h2', 'H', [-1, 0, 0]), atom('h3', 'H', [0, 1, 0])],
      bonds: [bond('b1', 'n', 'h1'), bond('b2', 'n', 'h2'), bond('b3', 'n', 'h3')],
    }
    expect(lonePairCount(ammonia, 'n')).toBe(1)

    const fluorine: Molecule = {
      atoms: [atom('f', 'F', [0, 0, 0]), atom('c', 'C', [1, 0, 0])],
      bonds: [bond('b1', 'f', 'c')],
    }
    expect(lonePairCount(fluorine, 'f')).toBe(3)
    expect(formalCharge(water, 'o')).toBe(0)
    expect(formalCharge(water, 'h1')).toBe(0)
  })

  it('rejects bonds that exceed an element valence shell', () => {
    expect(canAddBond(water, 'o', 'h1', 1).ok).toBe(false)
    expect(canAddBond(water, 'h1', 'h2', 1).ok).toBe(false)

    const oxygenThirdBond: Molecule = {
      atoms: [atom('o', 'O', [0, 0, 0]), atom('c1', 'C', [1, 0, 0]), atom('c2', 'C', [-1, 0, 0]), atom('c3', 'C', [0, 1, 0])],
      bonds: [bond('b1', 'o', 'c1'), bond('b2', 'o', 'c2')],
    }
    const check = canAddBond(oxygenThirdBond, 'o', 'c3', 1)
    expect(check.ok).toBe(false)
    expect(check.reason).toContain('Oxygen')
  })

  it('accepts expanded octets for P and S but keeps hydrogen monovalent', () => {
    const sulfur: Molecule = {
      atoms: [
        atom('s', 'S', [0, 0, 0]),
        atom('o1', 'O', [1, 0, 0]),
        atom('o2', 'O', [-1, 0, 0]),
        atom('o3', 'O', [0, 1, 0]),
        atom('o4', 'O', [0, -1, 0]),
        atom('o5', 'O', [0, 0, 1]),
        atom('o6', 'O', [0, 0, -1]),
      ],
      bonds: [
        bond('b1', 's', 'o1', 2),
        bond('b2', 's', 'o2', 2),
      ],
    }
    expect(canAddBond(sulfur, 's', 'o3', 1).ok).toBe(true)
    const hydrogen: Molecule = {
      atoms: [atom('h', 'H', [0, 0, 0]), atom('c', 'C', [1, 0, 0])],
      bonds: [],
    }
    expect(canAddBond(hydrogen, 'h', 'c', 2).ok).toBe(false)
  })

  it('validates bond-order edits against current valence use', () => {
    const ethene: Molecule = {
      atoms: [atom('c1', 'C', [0, 0, 0]), atom('c2', 'C', [1.3, 0, 0])],
      bonds: [bond('b1', 'c1', 'c2', 2)],
    }
    expect(canSetBondOrder(ethene, 'b1', 3).ok).toBe(true)
    expect(canSetBondOrder(ethene, 'b1', 1).ok).toBe(true)

    const saturatedCarbon: Molecule = {
      atoms: [
        atom('c', 'C', [0, 0, 0]),
        atom('h1', 'H', [1, 0, 0]),
        atom('h2', 'H', [-1, 0, 0]),
        atom('h3', 'H', [0, 1, 0]),
        atom('h4', 'H', [0, 0, 1]),
      ],
      bonds: [
        bond('b1', 'c', 'h1'),
        bond('b2', 'c', 'h2'),
        bond('b3', 'c', 'h3'),
        bond('b4', 'c', 'h4'),
      ],
    }
    expect(canSetBondOrder(saturatedCarbon, 'b1', 2).ok).toBe(false)
  })

  it('computes Hill formulas and bond lengths by order', () => {
    expect(molecularFormula(water)).toBe('H2O')
    expect(molecularFormula(methane)).toBe('CH4')
    const ethanol: Molecule = {
      atoms: [
        atom('c1', 'C', [0, 0, 0]),
        atom('c2', 'C', [1.5, 0, 0]),
        atom('o', 'O', [2.4, 1, 0]),
        atom('h1', 'H', [-0.5, 0, 0]),
        atom('h2', 'H', [0, 0.8, 0]),
        atom('h3', 'H', [0, -0.8, 0]),
        atom('h4', 'H', [1.5, 0.9, 0]),
        atom('h5', 'H', [1.5, -0.9, 0]),
        atom('h6', 'H', [3.2, 1, 0]),
      ],
      bonds: [
        bond('b1', 'c1', 'c2'),
        bond('b2', 'c2', 'o'),
        bond('b3', 'c1', 'h1'),
        bond('b4', 'c1', 'h2'),
        bond('b5', 'c1', 'h3'),
        bond('b6', 'c2', 'h4'),
        bond('b7', 'c2', 'h5'),
        bond('b8', 'o', 'h6'),
      ],
    }
    expect(molecularFormula(ethanol)).toBe('C2H6O')
    expect(bondLength('C', 'C', 2)).toBeLessThan(bondLength('C', 'C', 1))
    expect(bondLength('C', 'C', 3)).toBeLessThan(bondLength('C', 'C', 2))
  })

  it('detects polar and symmetric dipoles from partial charges', () => {
    const waterDipole = molecularDipole(water)
    expect(waterDipole.polar).toBe(true)
    expect(waterDipole.magnitude).toBeGreaterThan(0.13)
    const charges = partialCharges(water)
    expect(charges.o).toBeLessThan(0)
    expect(charges.h1).toBeGreaterThan(0)

    const methaneDipole = molecularDipole(methane)
    expect(methaneDipole.polar).toBe(false)
    expect(methaneDipole.magnitude).toBeLessThan(0.01)
  })
})

describe('VSEPR relaxation engine', () => {
  it('relaxes a bent water geometry toward the lone-pair-compressed angle', () => {
    const initial: Molecule = {
      atoms: [
        atom('o', 'O', [0, 0, 0]),
        atom('h1', 'H', [1.8, 0.2, 0]),
        atom('h2', 'H', [-0.4, 1.6, 0.3]),
      ],
      bonds: [bond('b1', 'o', 'h1'), bond('b2', 'o', 'h2')],
    }
    const state = createPhysicsState(initial)
    let current = initial
    for (let step = 0; step < 900; step += 1) {
      stepPhysics(current, state, 1 / 90)
      current = {
        ...current,
        atoms: current.atoms.map((item) => {
          const pos = state.positions.get(item.id)
          return pos ? { ...item, pos: [...pos] as Vec3 } : item
        }),
      }
    }
    const angles = bondAnglesAt(current, 'o')
    expect(angles).toHaveLength(1)
    expect(angles[0].degrees).toBeGreaterThan(90)
    expect(angles[0].degrees).toBeLessThan(120)
  })
})
