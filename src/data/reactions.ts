import type { BondOrder, ElementSymbol, Vec3 } from '../types'

export interface ReactionAtom {
  id: string
  el: ElementSymbol
  pos: Vec3
  charge?: '+' | '−'
  label?: string
}

export interface ReactionBond {
  a: string
  b: string
  order: BondOrder
}

export interface ReactionStage {
  title: string
  caption: string
  atoms: ReactionAtom[]
  bonds: ReactionBond[]
  energy: number
  light?: boolean
}

export interface Reaction {
  id: string
  name: string
  shortName: string
  equation: string
  tagline: string
  kind: 'Exothermic' | 'Endothermic'
  deltaH: number
  activationEnergy: number
  accent: string
  stages: ReactionStage[]
  mechanism: string[]
}

const atom = (id: string, el: ElementSymbol, pos: Vec3, extra?: Partial<ReactionAtom>): ReactionAtom => ({
  id,
  el,
  pos,
  ...extra,
})

const bond = (a: string, b: string, order: BondOrder = 1): ReactionBond => ({ a, b, order })

const METHANE_STAGES: ReactionStage[] = [
  {
    title: 'Reactants',
    caption: 'Methane and two oxygen molecules drift in. Every C–H bond is a store of chemical energy.',
    energy: 0,
    atoms: [
      atom('c1', 'C', [-4, 0, 0]),
      atom('h1', 'H', [-3.35, 0.72, 0.62]),
      atom('h2', 'H', [-3.55, -0.72, -0.55]),
      atom('h3', 'H', [-4.72, 0.55, -0.62]),
      atom('h4', 'H', [-4.45, -0.62, 0.55]),
      atom('o1', 'O', [2.2, 1.8, 0]),
      atom('o2', 'O', [3.22, 1.8, 0]),
      atom('o3', 'O', [2.2, -1.8, 0]),
      atom('o4', 'O', [3.22, -1.8, 0]),
    ],
    bonds: [
      bond('c1', 'h1'),
      bond('c1', 'h2'),
      bond('c1', 'h3'),
      bond('c1', 'h4'),
      bond('o1', 'o2', 2),
      bond('o3', 'o4', 2),
    ],
  },
  {
    title: 'Collision',
    caption: 'O₂ reaches the electron cloud of methane. Collisions with enough energy can overcome the activation barrier.',
    energy: 45,
    atoms: [
      atom('c1', 'C', [-1.8, 0, 0]),
      atom('h1', 'H', [-1.15, 0.65, 0.55]),
      atom('h2', 'H', [-1.4, -0.7, -0.5]),
      atom('h3', 'H', [-2.5, 0.55, -0.55]),
      atom('h4', 'H', [-2.3, -0.6, 0.5]),
      atom('o1', 'O', [1.4, 1.1, 0]),
      atom('o2', 'O', [2.35, 1.1, 0]),
      atom('o3', 'O', [1.4, -1.1, 0]),
      atom('o4', 'O', [2.35, -1.1, 0]),
    ],
    bonds: [
      bond('c1', 'h1'),
      bond('c1', 'h2'),
      bond('c1', 'h3'),
      bond('c1', 'h4'),
      bond('o1', 'o2', 2),
      bond('o3', 'o4', 2),
    ],
  },
  {
    title: 'Transition state',
    caption: 'The activated complex. C–H bonds break while O–H and C=O bonds begin to form. Energy peaks at +125 kJ/mol.',
    energy: 125,
    atoms: [
      atom('c1', 'C', [0, 0, 0]),
      atom('h1', 'H', [1.35, 1.15, 0.4]),
      atom('h2', 'H', [1.35, -1.15, -0.35]),
      atom('h3', 'H', [-1.55, 1.25, -0.35]),
      atom('h4', 'H', [-1.55, -1.25, 0.35]),
      atom('o1', 'O', [-0.1, 1.55, 0.25]),
      atom('o2', 'O', [-0.1, -1.55, -0.25]),
      atom('o3', 'O', [2.05, 1.45, 0]),
      atom('o4', 'O', [2.05, -1.45, 0]),
    ],
    bonds: [
      bond('c1', 'o1'),
      bond('c1', 'o2'),
      bond('o3', 'h1'),
      bond('o3', 'h2'),
      bond('o4', 'h3'),
      bond('o4', 'h4'),
    ],
  },
  {
    title: 'Products form',
    caption: 'CO₂ snaps into a linear O=C=O arrangement; two water molecules condense out.',
    energy: -820,
    atoms: [
      atom('c1', 'C', [-1.4, 0, 0]),
      atom('o1', 'O', [-2.55, 0, 0]),
      atom('o2', 'O', [-0.25, 0, 0]),
      atom('o3', 'O', [2.5, 1.6, 0]),
      atom('h1', 'H', [1.75, 2.2, 0]),
      atom('h2', 'H', [3.25, 2.2, 0]),
      atom('o4', 'O', [2.5, -1.6, 0]),
      atom('h3', 'H', [1.75, -2.2, 0]),
      atom('h4', 'H', [3.25, -2.2, 0]),
    ],
    bonds: [
      bond('c1', 'o1', 2),
      bond('c1', 'o2', 2),
      bond('o3', 'h1'),
      bond('o3', 'h2'),
      bond('o4', 'h3'),
      bond('o4', 'h4'),
    ],
  },
  {
    title: 'Heat released',
    caption: 'The products separate. ΔH = −890 kJ/mol is released as heat and light — combustion is strongly exothermic.',
    energy: -890,
    atoms: [
      atom('c1', 'C', [-2, 0, 0]),
      atom('o1', 'O', [-3.25, 0, 0]),
      atom('o2', 'O', [-0.75, 0, 0]),
      atom('o3', 'O', [3.1, 2.1, 0]),
      atom('h1', 'H', [2.35, 2.7, 0]),
      atom('h2', 'H', [3.85, 2.7, 0]),
      atom('o4', 'O', [3.1, -2.1, 0]),
      atom('h3', 'H', [2.35, -2.7, 0]),
      atom('h4', 'H', [3.85, -2.7, 0]),
    ],
    bonds: [
      bond('c1', 'o1', 2),
      bond('c1', 'o2', 2),
      bond('o3', 'h1'),
      bond('o3', 'h2'),
      bond('o4', 'h3'),
      bond('o4', 'h4'),
    ],
  },
]

const NEUTRALIZATION_STAGES: ReactionStage[] = [
  {
    title: 'Reactants',
    caption: 'Hydrochloric acid and sodium hydroxide float as neutral species before proton transfer.',
    energy: 0,
    atoms: [
      atom('h1', 'H', [-4.9, 0.5, 0]),
      atom('cl1', 'Cl', [-3.7, 0, 0]),
      atom('na1', 'Na', [3.7, 0.45, 0]),
      atom('o1', 'O', [2.4, -0.05, 0]),
      atom('h2', 'H', [1.7, 0.45, 0]),
    ],
    bonds: [bond('h1', 'cl1'), bond('na1', 'o1'), bond('o1', 'h2')],
  },
  {
    title: 'Ionization',
    caption: 'In water, HCl dissociates into H⁺ and Cl⁻ while NaOH separates into Na⁺ and OH⁻.',
    energy: 8,
    atoms: [
      atom('h1', 'H', [-4.6, 0.6, 0]),
      atom('cl1', 'Cl', [-3.65, 0, 0], { charge: '−' }),
      atom('na1', 'Na', [3.75, 0.4, 0], { charge: '+' }),
      atom('o1', 'O', [2.2, -0.05, 0]),
      atom('h2', 'H', [1.5, 0.45, 0]),
    ],
    bonds: [bond('h1', 'cl1'), bond('na1', 'o1'), bond('o1', 'h2')],
  },
  {
    title: 'Transition state',
    caption: 'A proton jumps from H₃O⁺ to OH⁻. The O–H bond forms while H–Cl breaks.',
    energy: 18,
    atoms: [
      atom('h1', 'H', [-1.2, 0.25, 0.1]),
      atom('cl1', 'Cl', [-3.15, 0, 0], { charge: '−' }),
      atom('na1', 'Na', [3.1, 0.45, 0], { charge: '+' }),
      atom('o1', 'O', [1, 0, 0]),
      atom('h2', 'H', [0.25, 0.6, 0]),
    ],
    bonds: [bond('o1', 'h1'), bond('o1', 'h2')],
  },
  {
    title: 'Salt + water',
    caption: 'Na⁺ and Cl⁻ form an ion pair. The remaining H⁺ and OH⁻ become water.',
    energy: -52,
    atoms: [
      atom('h1', 'H', [1.7, 0.7, 0]),
      atom('cl1', 'Cl', [-1.7, 0, 0], { charge: '−' }),
      atom('na1', 'Na', [-3, 0, 0], { charge: '+' }),
      atom('o1', 'O', [2.3, 0, 0]),
      atom('h2', 'H', [2.9, 0.7, 0]),
    ],
    bonds: [bond('na1', 'cl1'), bond('o1', 'h1'), bond('o1', 'h2')],
  },
  {
    title: 'Heat released',
    caption: 'Neutralization releases −57.3 kJ/mol. The water molecule keeps its bent 104.5° geometry.',
    energy: -57.3,
    atoms: [
      atom('h1', 'H', [2, 0.7, 0]),
      atom('cl1', 'Cl', [-1.9, 0.2, 0], { charge: '−' }),
      atom('na1', 'Na', [-3.4, 0.2, 0], { charge: '+' }),
      atom('o1', 'O', [2.6, 0, 0]),
      atom('h2', 'H', [3.2, 0.7, 0]),
    ],
    bonds: [bond('na1', 'cl1'), bond('o1', 'h1'), bond('o1', 'h2')],
  },
]

const ESTERIFICATION_STAGES: ReactionStage[] = [
  {
    title: 'Reactants',
    caption: 'Acetic acid and ethanol meet. The acid OH and the alcohol OH are the reactive handles.',
    energy: 0,
    atoms: [
      atom('c1', 'C', [-5.3, 0, 0], { label: 'CH₃' }),
      atom('c2', 'C', [-3.9, 0.35, 0]),
      atom('o1', 'O', [-3.5, 1.55, 0]),
      atom('o2', 'O', [-3.1, -0.45, 0]),
      atom('h1', 'H', [-2.45, -0.9, 0]),
      atom('c3', 'C', [2.4, 0.2, 0], { label: 'CH₂' }),
      atom('c4', 'C', [3.7, -0.25, 0], { label: 'CH₃' }),
      atom('o3', 'O', [1.25, -0.2, 0]),
      atom('h2', 'H', [0.55, 0.2, 0]),
    ],
    bonds: [
      bond('c1', 'c2'),
      bond('c2', 'o1', 2),
      bond('c2', 'o2'),
      bond('o2', 'h1'),
      bond('c3', 'c4'),
      bond('c3', 'o3'),
      bond('o3', 'h2'),
    ],
  },
  {
    title: 'Approach',
    caption: 'The alcohol oxygen lines up on the carbonyl carbon. A tetrahedral intermediate is coming.',
    energy: 12,
    atoms: [
      atom('c1', 'C', [-3.7, 0, 0], { label: 'CH₃' }),
      atom('c2', 'C', [-2.4, 0.3, 0]),
      atom('o1', 'O', [-2, 1.5, 0]),
      atom('o2', 'O', [-1.65, -0.5, 0]),
      atom('h1', 'H', [-1, -0.9, 0]),
      atom('c3', 'C', [0.9, 0.2, 0], { label: 'CH₂' }),
      atom('c4', 'C', [2.2, -0.2, 0], { label: 'CH₃' }),
      atom('o3', 'O', [-0.2, -0.2, 0]),
      atom('h2', 'H', [-0.85, 0.2, 0]),
    ],
    bonds: [
      bond('c1', 'c2'),
      bond('c2', 'o1', 2),
      bond('c2', 'o2'),
      bond('o2', 'h1'),
      bond('c3', 'c4'),
      bond('c3', 'o3'),
      bond('o3', 'h2'),
    ],
  },
  {
    title: 'Tetrahedral intermediate',
    caption: 'The alcohol oxygen attacks the carbonyl. The π bond opens; a proton shuttle begins. This is the rate-determining step.',
    energy: 65,
    atoms: [
      atom('c1', 'C', [-2.4, 0.1, 0], { label: 'CH₃' }),
      atom('c2', 'C', [-1.1, 0.35, 0]),
      atom('o1', 'O', [-0.75, 1.5, 0]),
      atom('o2', 'O', [0.35, -0.35, 0]),
      atom('h1', 'H', [0.25, 0.7, 0]),
      atom('c3', 'C', [1.55, 0.25, 0], { label: 'CH₂' }),
      atom('c4', 'C', [2.8, -0.2, 0], { label: 'CH₃' }),
      atom('o3', 'O', [-0.15, -1.15, 0]),
      atom('h2', 'H', [-0.75, -1.55, 0]),
    ],
    bonds: [
      bond('c1', 'c2'),
      bond('c2', 'o1', 2),
      bond('c2', 'o2'),
      bond('o2', 'h1'),
      bond('o2', 'c3'),
      bond('o3', 'h1'),
      bond('o3', 'h2'),
      bond('c3', 'c4'),
    ],
  },
  {
    title: 'Ester + water',
    caption: 'Water leaves and the ester linkage locks in. The sweet-smelling ethyl acetate is formed.',
    energy: -2,
    atoms: [
      atom('c1', 'C', [-2.1, 0, 0], { label: 'CH₃' }),
      atom('c2', 'C', [-0.8, 0.3, 0]),
      atom('o1', 'O', [-0.45, 1.5, 0]),
      atom('o2', 'O', [0.5, -0.35, 0]),
      atom('c3', 'C', [1.65, 0.2, 0], { label: 'CH₂' }),
      atom('c4', 'C', [2.9, -0.2, 0], { label: 'CH₃' }),
      atom('o3', 'O', [-0.2, -1.8, 0]),
      atom('h1', 'H', [-0.8, -1.2, 0]),
      atom('h2', 'H', [0.4, -1.2, 0]),
    ],
    bonds: [
      bond('c1', 'c2'),
      bond('c2', 'o1', 2),
      bond('c2', 'o2'),
      bond('o2', 'c3'),
      bond('c3', 'c4'),
      bond('o3', 'h1'),
      bond('o3', 'h2'),
    ],
  },
  {
    title: 'Products separate',
    caption: 'Ethyl acetate and water. The reaction is nearly thermoneutral: ΔH ≈ −4 kJ/mol.',
    energy: -4,
    atoms: [
      atom('c1', 'C', [-2.5, 0, 0], { label: 'CH₃' }),
      atom('c2', 'C', [-1.2, 0.3, 0]),
      atom('o1', 'O', [-0.85, 1.5, 0]),
      atom('o2', 'O', [0.1, -0.35, 0]),
      atom('c3', 'C', [1.25, 0.2, 0], { label: 'CH₂' }),
      atom('c4', 'C', [2.5, -0.2, 0], { label: 'CH₃' }),
      atom('o3', 'O', [-0.6, -2.1, 0]),
      atom('h1', 'H', [-1.2, -1.5, 0]),
      atom('h2', 'H', [0, -1.5, 0]),
    ],
    bonds: [
      bond('c1', 'c2'),
      bond('c2', 'o1', 2),
      bond('c2', 'o2'),
      bond('o2', 'c3'),
      bond('c3', 'c4'),
      bond('o3', 'h1'),
      bond('o3', 'h2'),
    ],
  },
]

const SN2_STAGES: ReactionStage[] = [
  {
    title: 'Reactants',
    caption: 'Hydroxide approaches bromomethane from the side opposite the C–Br bond. Backside attack is stereospecific.',
    energy: 0,
    atoms: [
      atom('o1', 'O', [-4.6, 0, 0], { charge: '−' }),
      atom('h1', 'H', [-5.25, 0.55, 0]),
      atom('c1', 'C', [1.4, 0, 0]),
      atom('br1', 'Br', [2.9, 0, 0]),
      atom('h2', 'H', [0.8, 0.85, 0.5]),
      atom('h3', 'H', [0.8, -0.8, -0.5]),
      atom('h4', 'H', [1.2, 0.1, 1]),
    ],
    bonds: [bond('o1', 'h1'), bond('c1', 'h2'), bond('c1', 'h3'), bond('c1', 'h4'), bond('c1', 'br1')],
  },
  {
    title: 'Nucleophilic attack',
    caption: 'The lone pair on OH⁻ begins to form a bond to carbon while C–Br stretches.',
    energy: 8,
    atoms: [
      atom('o1', 'O', [-1.8, 0, 0], { charge: '−' }),
      atom('h1', 'H', [-2.45, 0.5, 0]),
      atom('c1', 'C', [0.8, 0, 0]),
      atom('br1', 'Br', [2.4, 0, 0]),
      atom('h2', 'H', [0.2, 0.9, 0.45]),
      atom('h3', 'H', [0.2, -0.85, -0.45]),
      atom('h4', 'H', [0.6, 0.1, 1]),
    ],
    bonds: [bond('o1', 'h1'), bond('c1', 'h2'), bond('c1', 'h3'), bond('c1', 'h4'), bond('c1', 'br1')],
  },
  {
    title: 'Transition state',
    caption: 'A trigonal bipyramidal activated complex: C–O and C–Br are both half-formed. The three C–H bonds lie in a plane.',
    energy: 30,
    atoms: [
      atom('o1', 'O', [-1.35, 0, 0], { charge: '−' }),
      atom('h1', 'H', [-2, 0.5, 0]),
      atom('c1', 'C', [0, 0, 0]),
      atom('br1', 'Br', [1.45, 0, 0]),
      atom('h2', 'H', [-0.15, 1.05, 0.35]),
      atom('h3', 'H', [-0.15, -1, -0.35]),
      atom('h4', 'H', [-0.05, 0.1, 1.05]),
    ],
    bonds: [
      bond('o1', 'h1'),
      bond('o1', 'c1'),
      bond('c1', 'h2'),
      bond('c1', 'h3'),
      bond('c1', 'h4'),
      bond('c1', 'br1'),
    ],
  },
  {
    title: 'Walden inversion',
    caption: 'The umbrella flips inside out. Methanol forms with inverted stereochemistry and Br⁻ departs.',
    energy: -70,
    atoms: [
      atom('o1', 'O', [-1.25, 0, 0]),
      atom('h1', 'H', [-1.9, 0.55, 0]),
      atom('c1', 'C', [0, 0, 0]),
      atom('br1', 'Br', [2.8, 0, 0], { charge: '−' }),
      atom('h2', 'H', [0.45, 0.95, 0.45]),
      atom('h3', 'H', [0.45, -0.9, -0.45]),
      atom('h4', 'H', [0.3, 0.05, 1.1]),
    ],
    bonds: [bond('o1', 'h1'), bond('o1', 'c1'), bond('c1', 'h2'), bond('c1', 'h3'), bond('c1', 'h4')],
  },
  {
    title: 'Products',
    caption: 'Methanol and bromide ion. SN2 is concerted and strongly exothermic: ΔH ≈ −85 kJ/mol.',
    energy: -85,
    atoms: [
      atom('o1', 'O', [-1.45, 0, 0]),
      atom('h1', 'H', [-2.1, 0.55, 0]),
      atom('c1', 'C', [0, 0, 0]),
      atom('br1', 'Br', [3.4, 0, 0], { charge: '−' }),
      atom('h2', 'H', [0.45, 0.95, 0.45]),
      atom('h3', 'H', [0.45, -0.9, -0.45]),
      atom('h4', 'H', [0.3, 0.05, 1.1]),
    ],
    bonds: [bond('o1', 'h1'), bond('o1', 'c1'), bond('c1', 'h2'), bond('c1', 'h3'), bond('c1', 'h4')],
  },
]

const PHOTOSYNTHESIS_STAGES: ReactionStage[] = [
  {
    title: 'Light + reactants',
    caption: 'Carbon dioxide and water absorb photons in the chloroplast. This is a simplified unit of the overall equation.',
    energy: 0,
    light: true,
    atoms: [
      atom('c1', 'C', [-4, 0, 0]),
      atom('o1', 'O', [-5.2, 0, 0]),
      atom('o2', 'O', [-2.8, 0, 0]),
      atom('o3', 'O', [2.8, 0, 0]),
      atom('h1', 'H', [2.1, 0.7, 0]),
      atom('h2', 'H', [3.5, 0.7, 0]),
    ],
    bonds: [bond('o1', 'c1', 2), bond('c1', 'o2', 2), bond('o3', 'h1'), bond('o3', 'h2')],
  },
  {
    title: 'Light harvesting',
    caption: 'Chlorophyll captures photon energy and drives electrons into an excited state. Energy climbs.',
    energy: 50,
    light: true,
    atoms: [
      atom('c1', 'C', [-3.6, 0.2, 0]),
      atom('o1', 'O', [-4.8, 0.2, 0]),
      atom('o2', 'O', [-2.4, 0.2, 0]),
      atom('o3', 'O', [2.4, -0.2, 0]),
      atom('h1', 'H', [1.7, 0.5, 0]),
      atom('h2', 'H', [3.1, 0.5, 0]),
    ],
    bonds: [bond('o1', 'c1', 2), bond('c1', 'o2', 2), bond('o3', 'h1'), bond('o3', 'h2')],
  },
  {
    title: 'Excited transition state',
    caption: 'Light energy breaks the stable C=O and O–H bonds. Electrons rearrange toward carbohydrate and oxygen.',
    energy: 120,
    light: true,
    atoms: [
      atom('c1', 'C', [0, 0, 0]),
      atom('o1', 'O', [-1.15, 0.35, 0.1]),
      atom('o2', 'O', [0.25, 1.15, -0.1]),
      atom('o3', 'O', [1.35, -0.45, 0.1]),
      atom('h1', 'H', [0.6, -1.15, 0.2]),
      atom('h2', 'H', [1.9, -0.9, -0.2]),
    ],
    bonds: [
      bond('c1', 'o1', 2),
      bond('c1', 'o2'),
      bond('c1', 'h1'),
      bond('c1', 'h2'),
      bond('o2', 'o3', 2),
    ],
  },
  {
    title: 'Carbohydrate + O₂',
    caption: 'A CH₂O unit (the repeating unit of sugar) and O₂ appear. Real photosynthesis builds C₆H₁₂O₆.',
    energy: 2400,
    light: true,
    atoms: [
      atom('c1', 'C', [-2.4, 0, 0]),
      atom('o1', 'O', [-2.4, 1.4, 0]),
      atom('h1', 'H', [-1.4, -0.5, 0.35]),
      atom('h2', 'H', [-3.4, -0.5, -0.35]),
      atom('o2', 'O', [2.5, 0.2, 0]),
      atom('o3', 'O', [3.6, 0.2, 0]),
    ],
    bonds: [bond('c1', 'o1', 2), bond('c1', 'h1'), bond('c1', 'h2'), bond('o2', 'o3', 2)],
  },
  {
    title: 'Energy stored',
    caption: 'Overall: 6 CO₂ + 6 H₂O + light → C₆H₁₂O₆ + 6 O₂. ΔH ≈ +2803 kJ/mol — light energy is stored in bonds.',
    energy: 2803,
    light: true,
    atoms: [
      atom('c1', 'C', [-2.8, 0, 0]),
      atom('o1', 'O', [-2.8, 1.5, 0]),
      atom('h1', 'H', [-1.75, -0.6, 0.4]),
      atom('h2', 'H', [-3.85, -0.6, -0.4]),
      atom('o2', 'O', [2.8, 0.2, 0]),
      atom('o3', 'O', [3.95, 0.2, 0]),
    ],
    bonds: [bond('c1', 'o1', 2), bond('c1', 'h1'), bond('c1', 'h2'), bond('o2', 'o3', 2)],
  },
]

export const REACTIONS: Reaction[] = [
  {
    id: 'combustion',
    name: 'Combustion of Methane',
    shortName: 'Methane burn',
    equation: 'CH₄ + 2 O₂ → CO₂ + 2 H₂O',
    tagline: 'A fuel meets oxygen and releases a large packet of energy.',
    kind: 'Exothermic',
    deltaH: -890,
    activationEnergy: 125,
    accent: '#b7f34a',
    stages: METHANE_STAGES,
    mechanism: [
      'Initiation: O–O bond weakens as oxygen approaches the C–H cloud.',
      'Transition state: C–H bonds break while C=O and O–H bonds form.',
      'Products: linear CO₂ plus two bent H₂O molecules; energy leaves as heat.',
    ],
  },
  {
    id: 'neutralization',
    name: 'Acid–Base Neutralization',
    shortName: 'Neutralization',
    equation: 'HCl + NaOH → NaCl + H₂O',
    tagline: 'A proton transfer that turns a strong acid and base into salt water.',
    kind: 'Exothermic',
    deltaH: -57.3,
    activationEnergy: 18,
    accent: '#5eead4',
    stages: NEUTRALIZATION_STAGES,
    mechanism: [
      'Both electrolytes ionize in water: H₃O⁺ / Cl⁻ and Na⁺ / OH⁻.',
      'A proton hops from hydronium to hydroxide in a single concerted step.',
      'NaCl stays dissociated; the water product holds a 104.5° H–O–H angle.',
    ],
  },
  {
    id: 'esterification',
    name: 'Esterification',
    shortName: 'Esterification',
    equation: 'CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O',
    tagline: 'An acid and an alcohol condense into a fragrant ester.',
    kind: 'Exothermic',
    deltaH: -4,
    activationEnergy: 65,
    accent: '#f0abfc',
    stages: ESTERIFICATION_STAGES,
    mechanism: [
      'The alcohol oxygen attacks the protonated carbonyl carbon.',
      'A tetrahedral intermediate forms; a proton shuttle rebuilds the C=O π bond.',
      'Water is eliminated and the ester C–O–C linkage remains.',
    ],
  },
  {
    id: 'sn2',
    name: 'SN2 Nucleophilic Substitution',
    shortName: 'SN2',
    equation: 'CH₃Br + OH⁻ → CH₃OH + Br⁻',
    tagline: 'One concerted step, backside attack, complete stereochemical inversion.',
    kind: 'Exothermic',
    deltaH: -85,
    activationEnergy: 30,
    accent: '#fbbf24',
    stages: SN2_STAGES,
    mechanism: [
      'The nucleophile approaches the electrophilic carbon opposite the leaving group.',
      'A trigonal bipyramidal transition state holds both C–O and C–Br partial bonds.',
      'The umbrella inverts and Br⁻ leaves — the Walden inversion.',
    ],
  },
  {
    id: 'photosynthesis',
    name: 'Photosynthesis Summary',
    shortName: 'Photosynthesis',
    equation: '6 CO₂ + 6 H₂O + light → C₆H₁₂O₆ + 6 O₂',
    tagline: 'Light pushes a strongly endothermic reaction uphill to store energy.',
    kind: 'Endothermic',
    deltaH: 2803,
    activationEnergy: 120,
    accent: '#7dd3fc',
    stages: PHOTOSYNTHESIS_STAGES,
    mechanism: [
      'Chlorophyll absorbs photons and excites electrons to a higher energy state.',
      'Water is split; CO₂ is reduced through the Calvin cycle.',
      'Glucose stores the photon energy, while O₂ is released.',
    ],
  },
]
