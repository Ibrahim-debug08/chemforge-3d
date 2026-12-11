import { useFrame } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import type { Molecule, Vec3 } from '../../types'
import {
  createPhysicsState,
  positionsRecord,
  stepPhysics,
  syncPhysicsState,
} from '../../lib/geometry'

export function PhysicsDriver({
  molecule,
  onRelax,
}: {
  molecule: Molecule
  onRelax: (positions: Record<string, Vec3>) => void
}) {
  const stateRef = useRef(createPhysicsState(molecule))
  const moleculeRef = useRef(molecule)
  const onRelaxRef = useRef(onRelax)
  const accumulator = useRef(0)
  moleculeRef.current = molecule
  onRelaxRef.current = onRelax

  const signature = `${molecule.atoms.map((atom) => atom.id).join('.')}|${molecule.bonds
    .map((bond) => `${bond.a}-${bond.b}-${bond.order}`)
    .join('.')}`

  useEffect(() => {
    syncPhysicsState(moleculeRef.current, stateRef.current)
    // Sync topology only; positions are owned by the solver.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature])

  useFrame((_, delta) => {
    const mol = moleculeRef.current
    if (mol.atoms.length === 0) return
    const dt = Math.min(delta, 0.05)
    const substeps = 3
    for (let i = 0; i < substeps; i += 1) {
      stepPhysics(mol, stateRef.current, dt / substeps)
    }
    accumulator.current += dt
    if (accumulator.current >= 0.055) {
      accumulator.current = 0
      onRelaxRef.current(positionsRecord(mol, stateRef.current))
    }
  })

  return null
}
