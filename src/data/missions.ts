import { ELEMENTS } from '../data/elements'
import type { Molecule } from '../types'
import { allCenters, describeCenter } from '../lib/geometry'
import { molecularDipole, molecularFormula, neighborsOf } from '../lib/chemistry'
import {
  specToGraph,
  verifyAgainstSpec,
  type GraphSpec,
  type VerificationResult,
} from '../lib/graph'

export type MissionDifficulty = 'Starter' | 'Core' | 'Advanced'

export type MissionCheck =
  | { kind: 'graph'; target: GraphSpec }
  | { kind: 'polarTetrahedral' }

export interface Mission {
  id: string
  number: number
  title: string
  subtitle: string
  brief: string
  hint: string
  structure: string
  difficulty: MissionDifficulty
  xp: number
  formula: string
  check: MissionCheck
}

const graph = (atoms: GraphSpec['atoms'], bonds: GraphSpec['bonds']): MissionCheck => ({
  kind: 'graph',
  target: { atoms, bonds },
})

const WATER = graph([{ id: 'o', el: 'O', h: 2 }], [])
const AMMONIA = graph([{ id: 'n', el: 'N', h: 3 }], [])
const METHANE = graph([{ id: 'c', el: 'C', h: 4 }], [])
const ETHANOL = graph(
  [
    { id: 'c1', el: 'C', h: 3 },
    { id: 'c2', el: 'C', h: 2 },
    { id: 'o', el: 'O', h: 1 },
  ],
  [
    { a: 'c1', b: 'c2', order: 1 },
    { a: 'c2', b: 'o', order: 1 },
  ],
)
const ETHENE = graph(
  [
    { id: 'c1', el: 'C', h: 2 },
    { id: 'c2', el: 'C', h: 2 },
  ],
  [{ a: 'c1', b: 'c2', order: 2 }],
)
const FORMALDEHYDE = graph(
  [
    { id: 'c', el: 'C', h: 2 },
    { id: 'o', el: 'O', h: 0 },
  ],
  [{ a: 'c', b: 'o', order: 2 }],
)
const ACETIC_ACID = graph(
  [
    { id: 'c1', el: 'C', h: 3 },
    { id: 'c2', el: 'C', h: 0 },
    { id: 'o1', el: 'O', h: 0 },
    { id: 'o2', el: 'O', h: 1 },
  ],
  [
    { a: 'c1', b: 'c2', order: 1 },
    { a: 'c2', b: 'o1', order: 2 },
    { a: 'c2', b: 'o2', order: 1 },
  ],
)
const ACETONE = graph(
  [
    { id: 'c1', el: 'C', h: 3 },
    { id: 'c2', el: 'C', h: 0 },
    { id: 'o', el: 'O', h: 0 },
    { id: 'c3', el: 'C', h: 3 },
  ],
  [
    { a: 'c1', b: 'c2', order: 1 },
    { a: 'c2', b: 'o', order: 2 },
    { a: 'c2', b: 'c3', order: 1 },
  ],
)
const ASPIRIN = graph(
  [
    { id: 'c1', el: 'C', h: 0 },
    { id: 'c2', el: 'C', h: 0 },
    { id: 'c3', el: 'C', h: 1 },
    { id: 'c4', el: 'C', h: 1 },
    { id: 'c5', el: 'C', h: 1 },
    { id: 'c6', el: 'C', h: 1 },
    { id: 'c7', el: 'C', h: 0 },
    { id: 'o8', el: 'O', h: 0 },
    { id: 'o9', el: 'O', h: 1 },
    { id: 'o10', el: 'O', h: 0 },
    { id: 'c11', el: 'C', h: 0 },
    { id: 'o12', el: 'O', h: 0 },
    { id: 'c13', el: 'C', h: 3 },
  ],
  [
    { a: 'c1', b: 'c2', order: 2 },
    { a: 'c2', b: 'c3', order: 1 },
    { a: 'c3', b: 'c4', order: 2 },
    { a: 'c4', b: 'c5', order: 1 },
    { a: 'c5', b: 'c6', order: 2 },
    { a: 'c6', b: 'c1', order: 1 },
    { a: 'c1', b: 'c7', order: 1 },
    { a: 'c7', b: 'o8', order: 2 },
    { a: 'c7', b: 'o9', order: 1 },
    { a: 'c2', b: 'o10', order: 1 },
    { a: 'o10', b: 'c11', order: 1 },
    { a: 'c11', b: 'o12', order: 2 },
    { a: 'c11', b: 'c13', order: 1 },
  ],
)

export const MISSIONS: Mission[] = [
  {
    id: 'water',
    number: 1,
    title: 'Build Water',
    subtitle: 'The bent polar classic',
    brief: 'Assemble H₂O and watch two lone pairs squeeze the H–O–H angle below the tetrahedral ideal.',
    hint: 'Add one oxygen, bond two hydrogens, then run “Saturate H”. The O center should read Bent / 104.5°.',
    structure: 'O with two H atoms',
    difficulty: 'Starter',
    xp: 50,
    formula: 'H2O',
    check: WATER,
  },
  {
    id: 'ammonia',
    number: 2,
    title: 'Build Ammonia',
    subtitle: 'A lone pair with presence',
    brief: 'Build NH₃ and confirm the trigonal pyramidal shape produced by one lone pair.',
    hint: 'One N, three H. Nitrogen has one lone pair, so the H–N–H angles close to about 107°.',
    structure: 'N with three H atoms',
    difficulty: 'Starter',
    xp: 60,
    formula: 'H3N',
    check: AMMONIA,
  },
  {
    id: 'methane',
    number: 3,
    title: 'Build Methane',
    subtitle: 'Perfect tetrahedron',
    brief: 'Create CH₄ and check that all six H–C–H angles relax toward 109.5°.',
    hint: 'One carbon, four hydrogens. Use single bonds only, then “Saturate H” if needed.',
    structure: 'C with four H atoms',
    difficulty: 'Starter',
    xp: 60,
    formula: 'CH4',
    check: METHANE,
  },
  {
    id: 'ethanol',
    number: 4,
    title: 'Build Ethanol',
    subtitle: 'A two-carbon runway',
    brief: 'Assemble the C–C–O skeleton of ethanol and saturate it with hydrogen.',
    hint: 'Build a chain C–C–O with single bonds, then use “Saturate H”. Formula target: C₂H₆O.',
    structure: 'C–C–O chain • 3 H, 2 H, 1 H',
    difficulty: 'Core',
    xp: 100,
    formula: 'C2H6O',
    check: ETHANOL,
  },
  {
    id: 'ethene',
    number: 5,
    title: 'Build Ethene',
    subtitle: 'Lock in a double bond',
    brief: 'Make C₂H₄ with a C=C double bond and verify its planar trigonal geometry.',
    hint: 'Two carbons, one double bond, two H on each. Each carbon should read Trigonal Planar / 120°.',
    structure: 'C=C, two H on each carbon',
    difficulty: 'Core',
    xp: 110,
    formula: 'C2H4',
    check: ETHENE,
  },
  {
    id: 'formaldehyde',
    number: 6,
    title: 'Build Formaldehyde',
    subtitle: 'A carbonyl with a bite',
    brief: 'Pair a C=O double bond with two C–H bonds and study the polar carbonyl group.',
    hint: 'One C, one O, one double bond, then two H on carbon. Target: CH₂O.',
    structure: 'H₂C=O',
    difficulty: 'Core',
    xp: 110,
    formula: 'CH2O',
    check: FORMALDEHYDE,
  },
  {
    id: 'acetic-acid',
    number: 7,
    title: 'Build Acetic Acid',
    subtitle: 'The vinegar molecule',
    brief: 'Construct CH₃COOH: a methyl group, a carbonyl and a hydroxyl on the same carbon.',
    hint: 'Skeleton C–C(=O)–O–H. Saturate the methyl carbon with three H. Target: C₂H₄O₂.',
    structure: 'CH₃–C(=O)–OH',
    difficulty: 'Advanced',
    xp: 160,
    formula: 'C2H4O2',
    check: ACETIC_ACID,
  },
  {
    id: 'acetone',
    number: 8,
    title: 'Build Acetone',
    subtitle: 'A symmetric ketone',
    brief: 'Build (CH₃)₂C=O and confirm the planar carbonyl carbon with two identical methyl arms.',
    hint: 'Central C double-bonded to O, single-bonded to two methyl carbons. Target: C₃H₆O.',
    structure: 'CH₃–C(=O)–CH₃',
    difficulty: 'Advanced',
    xp: 160,
    formula: 'C3H6O',
    check: ACETONE,
  },
  {
    id: 'polar-tetrahedral',
    number: 9,
    title: 'Create a Polar Tetrahedral Molecule',
    subtitle: 'Break the symmetry',
    brief: 'Build any tetrahedral molecule with a non-zero net dipole. Chloromethane is the classic answer.',
    hint: 'A carbon with four single bonds; swap one H for Cl so the bond dipoles no longer cancel. CH₃Cl works.',
    structure: 'Tetrahedral center • one polar bond • net μ ≠ 0',
    difficulty: 'Advanced',
    xp: 180,
    formula: 'e.g. CH3Cl',
    check: { kind: 'polarTetrahedral' },
  },
  {
    id: 'aspirin',
    number: 10,
    title: 'Build Aspirin Core',
    subtitle: 'The boss mission',
    brief: 'Recreate acetylsalicylic acid: a benzene ring carrying a carboxylic acid and an acetate ester.',
    hint: 'Benzene ring with alternating single/double bonds. Put –COOH on one ring carbon and –O–C(=O)–CH₃ on the adjacent one. Target: C₉H₈O₄.',
    structure: 'Benzene • –COOH • –OCOCH₃',
    difficulty: 'Advanced',
    xp: 400,
    formula: 'C9H8O4',
    check: ASPIRIN,
  },
]

export function targetFormula(mission: Mission): string {
  return mission.check.kind === 'graph' ? specToGraph(mission.check.target).formula : 'polar tetrahedral'
}

export function verifyMission(mol: Molecule, mission: Mission): VerificationResult {
  if (mission.check.kind === 'graph') {
    return verifyAgainstSpec(mol, mission.check.target)
  }
  const tetraCenter = allCenters(mol).find(
    (center) => center.shape === 'Tetrahedral' && center.domains === 4,
  )
  const info = tetraCenter ? describeCenter(mol, tetraCenter.atomId) : null
  if (!info || info.shape !== 'Tetrahedral') {
    return {
      ok: false,
      message: 'No tetrahedral center found. Build a central atom with four single bonds and no lone pairs.',
      actualFormula: molecularFormula(mol),
      targetFormula: 'polar tetrahedral',
    }
  }
  const polarBond = neighborsOf(mol, info.atomId).some((id) => {
    const centerAtom = mol.atoms.find((atom) => atom.id === info.atomId)
    const other = mol.atoms.find((atom) => atom.id === id)
    if (!centerAtom || !other) return false
    return Math.abs(ELEMENTS[centerAtom.el].electronegativity - ELEMENTS[other.el].electronegativity) > 0.4
  })
  if (!polarBond) {
    return {
      ok: false,
      message: 'The tetrahedral center has no sufficiently polar bond. Try C–Cl, C–O or C–F.',
      actualFormula: molecularFormula(mol),
      targetFormula: 'polar tetrahedral',
    }
  }
  const dipole = molecularDipole(mol)
  if (!dipole.polar) {
    return {
      ok: false,
      message: 'The bond dipoles cancel. Break the symmetry by using different substituents.',
      actualFormula: molecularFormula(mol),
      targetFormula: 'polar tetrahedral',
    }
  }
  return {
    ok: true,
    message: `Polar tetrahedral geometry confirmed — net dipole ${dipole.magnitude.toFixed(2)} D.`,
    actualFormula: molecularFormula(mol),
    targetFormula: 'polar tetrahedral',
  }
}
