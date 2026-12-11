# ChemForge 3D

Interactive molecular builder, VSEPR geometry lab, reaction theatre and synthesis missions.

## Features

- **Builder** — 8-element palette, single/double/triple bonds with valence checks, `Saturate H`, lone pairs.
- **Live VSEPR** — spring + repulsion solver relaxes coordinates in 3D; measured bond angles for Linear, Bent, Trigonal Planar, Tetrahedral and Trigonal Pyramidal centers.
- **Visual modes** — Ball & Stick, Space-Filling, Electron Density Cloud (shader), Polarity dipole with δ+/δ−.
- **Reaction Theatre** — 5 animated mechanisms (methane combustion, neutralization, esterification, SN2, photosynthesis) with energy profile (Ea, TS, ΔH).
- **Lab Missions** — 10 challenges graded by labelled multigraph isomorphism (elements, H counts, bond orders).

## Commands

```bash
npm install
npm run dev
npm test
npm run build
```

Stack: Vite 8, React 19, TypeScript 7, Tailwind 4, three.js via @react-three/fiber + drei, Vitest.
