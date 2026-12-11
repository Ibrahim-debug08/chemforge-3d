import { ContactShadows, Html, OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Mesh, Quaternion, Vector3 } from 'three'
import { ELEMENTS } from '../../data/elements'
import type { Reaction } from '../../data/reactions'
import type { ElementSymbol, Vec3 } from '../../types'
import { displayRadius } from '../../lib/chemistry'
import { vec } from '../../lib/vec'

const UP = new Vector3(0, 1, 0)

function ResponsiveCamera({ distance }: { distance: number }) {
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height)
    camera.position.z = aspect < 1 ? distance * 1.95 : distance
    camera.updateProjectionMatrix()
  }, [camera, size.width, size.height, distance])
  return null
}

interface RenderAtom {
  id: string
  el: ElementSymbol
  pos: Vec3
  opacity: number
  label?: string
  charge?: '+' | '−'
}

interface RenderBond {
  key: string
  a: string
  b: string
  order: 1 | 2 | 3
  opacity: number
}

function buildFrame(reaction: Reaction, progress: number): {
  atoms: RenderAtom[]
  bonds: RenderBond[]
  index: number
} {
  const clamped = Math.max(0, Math.min(reaction.stages.length - 1, progress))
  const index = Math.floor(clamped)
  const nextIndex = Math.min(reaction.stages.length - 1, index + 1)
  const rawBlend = clamped - index
  const blend = rawBlend * rawBlend * (3 - 2 * rawBlend)
  const current = reaction.stages[index]
  const next = reaction.stages[nextIndex]
  const currentAtoms = new Map(current.atoms.map((atom) => [atom.id, atom]))
  const nextAtoms = new Map(next.atoms.map((atom) => [atom.id, atom]))
  const ids = new Set([...currentAtoms.keys(), ...nextAtoms.keys()])
  const atoms: RenderAtom[] = []
  for (const id of ids) {
    const a = currentAtoms.get(id)
    const b = nextAtoms.get(id)
    if (a && b) {
      atoms.push({
        id,
        el: a.el,
        pos: vec.lerp(a.pos, b.pos, blend),
        opacity: 1,
        label: a.label ?? b.label,
        charge: a.charge ?? b.charge,
      })
    } else if (a) {
      atoms.push({ ...a, opacity: 1 - blend })
    } else if (b) {
      atoms.push({ ...b, opacity: blend })
    }
  }
  const bondMap = new Map<string, RenderBond>()
  const addBonds = (bonds: typeof current.bonds, opacity: number, preferNext: boolean) => {
    for (const bond of bonds) {
      const key = bond.a < bond.b ? `${bond.a}~${bond.b}` : `${bond.b}~${bond.a}`
      const existing = bondMap.get(key)
      if (existing) {
        existing.opacity = 1
        if (preferNext) existing.order = bond.order
      } else {
        bondMap.set(key, { key, a: bond.a, b: bond.b, order: bond.order, opacity })
      }
    }
  }
  if (current === next) {
    addBonds(current.bonds, 1, false)
  } else {
    addBonds(current.bonds, 1 - blend, false)
    addBonds(next.bonds, blend, true)
  }
  return { atoms, bonds: [...bondMap.values()], index }
}

function ReactionBondCylinder({
  bond,
  atoms,
  accent,
  opacity,
}: {
  bond: RenderBond
  atoms: Map<string, RenderAtom>
  accent: string
  opacity: number
}) {
  const atomA = atoms.get(bond.a)
  const atomB = atoms.get(bond.b)
  if (!atomA || !atomB) return null
  const a = new Vector3(...atomA.pos)
  const b = new Vector3(...atomB.pos)
  const dir = b.clone().sub(a)
  const length = dir.length()
  if (length < 0.001) return null
  const quat = new Quaternion().setFromUnitVectors(UP, dir.clone().normalize())
  const mid = a.clone().add(b).multiplyScalar(0.5)
  const offsets = bond.order === 1 ? [0] : bond.order === 2 ? [-0.12, 0.12] : [-0.17, 0, 0.17]
  const radius = bond.order === 1 ? 0.064 : 0.048
  const colorA = ELEMENTS[atomA.el].color
  const colorB = ELEMENTS[atomB.el].color
  return (
    <group position={mid} quaternion={quat}>
      {offsets.map((offset) => (
        <group key={offset} position={[offset, 0, 0]}>
          <mesh position={[0, -length / 4, 0]}>
            <cylinderGeometry args={[radius, radius, length / 2, 12]} />
            <meshStandardMaterial
              color={colorA}
              roughness={0.42}
              metalness={0.1}
              transparent
              opacity={opacity}
            />
          </mesh>
          <mesh position={[0, length / 4, 0]}>
            <cylinderGeometry args={[radius, radius, length / 2, 12]} />
            <meshStandardMaterial
              color={colorB}
              roughness={0.42}
              metalness={0.1}
              transparent
              opacity={opacity}
              emissive={accent}
              emissiveIntensity={0.02}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function PhotonOrb({ color }: { color: string }) {
  const ref = useRef<Mesh>(null)
  useFrame((state) => {
    if (ref.current) {
      ref.current.position.y = 4.2 + Math.sin(state.clock.elapsedTime * 1.2) * 0.25
    }
  })
  return (
    <group>
      <pointLight position={[0, 4.2, 3]} intensity={55} color={color} distance={18} />
      <mesh position={[0, 4.2, 3]} ref={ref}>
        <sphereGeometry args={[0.13, 16, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[0, 4.2, 3]} scale={2.6}>
        <sphereGeometry args={[0.3, 16, 12]} />
        <meshBasicMaterial color={color} transparent opacity={0.08} depthWrite={false} />
      </mesh>
    </group>
  )
}

function ReactionModel({ reaction, progress }: { reaction: Reaction; progress: number }) {
  const { atoms, bonds } = useMemo(() => buildFrame(reaction, progress), [reaction, progress])
  const atomMap = useMemo(() => new Map(atoms.map((atom) => [atom.id, atom])), [atoms])
  const currentStage = reaction.stages[Math.min(reaction.stages.length - 1, Math.floor(Math.max(0, progress)))]
  return (
    <group>
      {bonds.map((bond) => (
        <ReactionBondCylinder
          key={bond.key}
          bond={bond}
          atoms={atomMap}
          accent={reaction.accent}
          opacity={bond.opacity}
        />
      ))}
      {atoms.map((atom) => {
        const info = ELEMENTS[atom.el]
        const radius = displayRadius(atom.el, 'ball')
        return (
          <group key={atom.id} position={atom.pos}>
            <mesh>
              <sphereGeometry args={[radius, 28, 20]} />
              <meshStandardMaterial
                color={info.color}
                roughness={0.28}
                metalness={0.18}
                emissive={info.color}
                emissiveIntensity={0.08}
                transparent={atom.opacity < 1}
                opacity={atom.opacity}
              />
            </mesh>
            {atom.opacity > 0.45 && atom.label && (
              <Html
                position={[0, radius + 0.28, 0]}
                center
                distanceFactor={10}
                zIndexRange={[25, 0]}
                style={{ pointerEvents: 'none' }}
              >
                <span
                  className="whitespace-nowrap rounded-md border bg-[#060c13]/85 px-1.5 py-0.5 font-mono text-[9px] shadow-lg backdrop-blur"
                  style={{ borderColor: `${info.color}44`, color: info.color }}
                >
                  {atom.label}
                </span>
              </Html>
            )}
            {atom.opacity > 0.45 && atom.charge && !atom.label && (
              <Html
                position={[0, -radius - 0.26, 0]}
                center
                distanceFactor={10}
                zIndexRange={[25, 0]}
                style={{ pointerEvents: 'none' }}
              >
                <span className="grid size-4 place-items-center rounded-full border border-white/15 bg-[#060c13]/90 font-mono text-[9px] text-slate-200">
                  {atom.charge}
                </span>
              </Html>
            )}
          </group>
        )
      })}
      {currentStage?.light && <PhotonOrb color={reaction.accent} />}
    </group>
  )
}

export function ReactionCanvas({
  reaction,
  progress,
  className = '',
}: {
  reaction: Reaction
  progress: number
  className?: string
}) {
  return (
    <div className={className}>
      <Canvas
        camera={{ position: [0, 0.7, 11], fov: 44 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.66} />
        <hemisphereLight args={['#e3f2ff', '#08111a', 1.1]} />
        <directionalLight position={[6, 8, 7]} intensity={2.4} color="#f4f8ff" />
        <directionalLight position={[-7, 2, -4]} intensity={0.8} color={reaction.accent} />
        <pointLight position={[0, -5, 4]} intensity={28} color={reaction.accent} distance={18} />
        <ContactShadows
          position={[0, -3.4, 0]}
          opacity={0.4}
          scale={18}
          blur={3}
          far={10}
          color="#000000"
        />
        <ReactionModel reaction={reaction} progress={progress} />
        <ResponsiveCamera distance={11} />
        <OrbitControls
          makeDefault
          enablePan={false}
          minDistance={6}
          maxDistance={30}
          minPolarAngle={0.3}
          maxPolarAngle={Math.PI - 0.3}
          enableDamping
          dampingFactor={0.08}
          autoRotate
          autoRotateSpeed={0.28}
        />
      </Canvas>
    </div>
  )
}
