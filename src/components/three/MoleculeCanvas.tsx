import { ContactShadows, Html, OrbitControls } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo } from 'react'
import {
  AdditiveBlending,
  BackSide,
  Color,
  DoubleSide,
  Quaternion,
  Vector3,
} from 'three'
import { ELEMENTS } from '../../data/elements'
import type { Atom, Bond, Molecule, Vec3, VisualMode } from '../../types'
import { displayRadius, molecularDipole, chargeLabels } from '../../lib/chemistry'
import { lonePairPositions } from '../../lib/geometry'
import { vec } from '../../lib/vec'
import { PhysicsDriver } from './PhysicsDriver'

const UP = new Vector3(0, 1, 0)

function useCursor() {
  return {
    over: (event: { stopPropagation: () => void }) => {
      event.stopPropagation()
      document.body.style.cursor = 'pointer'
    },
    out: () => {
      document.body.style.cursor = 'auto'
    },
  }
}

function AtomSphere({
  atom,
  mode,
  selected,
  onClick,
}: {
  atom: Atom
  mode: VisualMode
  selected: boolean
  onClick?: (id: string) => void
}) {
  const cursor = useCursor()
  const info = ELEMENTS[atom.el]
  const radius = displayRadius(atom.el, mode === 'space' ? 'space' : 'ball')
  return (
    <group position={atom.pos}>
      <mesh
        onClick={(event) => {
          event.stopPropagation()
          onClick?.(atom.id)
        }}
        onPointerOver={cursor.over}
        onPointerOut={cursor.out}
      >
        <sphereGeometry args={[radius, 32, 24]} />
        <meshStandardMaterial
          color={info.color}
          roughness={0.28}
          metalness={0.18}
          emissive={info.color}
          emissiveIntensity={selected ? 0.4 : 0.09}
        />
      </mesh>
      {selected &&
        (mode === 'space' ? (
          <mesh scale={1.05}>
            <sphereGeometry args={[radius, 24, 16]} />
            <meshBasicMaterial
              color="#c9ff63"
              side={BackSide}
              transparent
              opacity={0.55}
              depthWrite={false}
              blending={AdditiveBlending}
            />
          </mesh>
        ) : (
          <mesh scale={1.22}>
            <sphereGeometry args={[radius, 20, 14]} />
            <meshBasicMaterial color="#c9ff63" wireframe transparent opacity={0.42} depthWrite={false} />
          </mesh>
        ))}
    </group>
  )
}

function CloudAtom({
  atom,
  selected,
  onClick,
}: {
  atom: Atom
  selected: boolean
  onClick?: (id: string) => void
}) {
  const cursor = useCursor()
  const info = ELEMENTS[atom.el]
  const radius = ELEMENTS[atom.el].vdwRadius * 1.03
  const uniforms = useMemo(
    () => ({
      uColor: { value: new Color(info.color) },
      uTime: { value: 0 },
      uOpacity: { value: 0.95 },
    }),
    [info.color],
  )
  useFrame((state) => {
    uniforms.uTime.value = state.clock.elapsedTime
  })
  return (
    <group position={atom.pos}>
      <mesh
        scale={radius}
        onClick={(event) => {
          event.stopPropagation()
          onClick?.(atom.id)
        }}
        onPointerOver={cursor.over}
        onPointerOut={cursor.out}
      >
        <sphereGeometry args={[1, 40, 28]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={`
            varying vec3 vNormal;
            varying vec3 vView;
            void main() {
              vNormal = normalize(normalMatrix * normal);
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              vView = -mv.xyz;
              gl_Position = projectionMatrix * mv;
            }
          `}
          fragmentShader={`
            uniform vec3 uColor;
            uniform float uTime;
            uniform float uOpacity;
            varying vec3 vNormal;
            varying vec3 vView;
            void main() {
              vec3 normal = normalize(vNormal);
              vec3 viewDir = normalize(vView);
              float fresnel = pow(1.0 - abs(dot(normal, viewDir)), 2.1);
              float pulse = 0.86 + 0.14 * sin(uTime * 1.5 + normal.x * 5.0 + normal.y * 3.0);
              float alpha = (0.055 + fresnel * 0.44) * uOpacity * pulse;
              gl_FragColor = vec4(uColor, alpha);
            }
          `}
          transparent
          depthWrite={false}
          side={DoubleSide}
          blending={AdditiveBlending}
        />
      </mesh>
      <mesh
        onClick={(event) => {
          event.stopPropagation()
          onClick?.(atom.id)
        }}
      >
        <sphereGeometry args={[selected ? 0.16 : 0.11, 20, 16]} />
        <meshStandardMaterial
          color={info.color}
          emissive={info.color}
          emissiveIntensity={selected ? 1.4 : 0.7}
          roughness={0.2}
        />
      </mesh>
      {selected && (
        <mesh>
          <sphereGeometry args={[0.24, 16, 12]} />
          <meshBasicMaterial
            color="#c9ff63"
            transparent
            opacity={0.55}
            depthWrite={false}
            blending={AdditiveBlending}
          />
        </mesh>
      )}
    </group>
  )
}

function BondStick({
  bond,
  positions,
  elements,
  selected,
  mode,
  onClick,
}: {
  bond: Bond
  positions: Record<string, Vec3>
  elements: Record<string, Atom['el']>
  selected: boolean
  mode: VisualMode
  onClick?: (id: string) => void
}) {
  const cursor = useCursor()
  const pa = positions[bond.a]
  const pb = positions[bond.b]
  if (!pa || !pb) return null
  const a = new Vector3(...pa)
  const b = new Vector3(...pb)
  const dir = b.clone().sub(a)
  const length = dir.length()
  if (length < 0.001) return null
  const quat = new Quaternion().setFromUnitVectors(UP, dir.clone().normalize())
  const mid = a.clone().add(b).multiplyScalar(0.5)
  const offsets = bond.order === 1 ? [0] : bond.order === 2 ? [-0.13, 0.13] : [-0.18, 0, 0.18]
  const opacity = mode === 'cloud' ? 0.22 : 1
  const radius = bond.order === 1 ? 0.072 : 0.055
  const aInfo = ELEMENTS[elements[bond.a] ?? 'C']
  const bInfo = ELEMENTS[elements[bond.b] ?? 'C']
  return (
    <group position={mid} quaternion={quat}>
      {offsets.map((offset) => (
        <group key={offset} position={[offset, 0, 0]}>
          <mesh position={[0, -length / 4, 0]}>
            <cylinderGeometry args={[radius, radius, length / 2, 14]} />
            <meshStandardMaterial
              color={selected ? '#c9ff63' : aInfo.color}
              roughness={0.4}
              metalness={0.12}
              transparent={opacity < 1}
              opacity={opacity}
              emissive={selected ? '#c9ff63' : aInfo.color}
              emissiveIntensity={selected ? 0.45 : 0.03}
            />
          </mesh>
          <mesh position={[0, length / 4, 0]}>
            <cylinderGeometry args={[radius, radius, length / 2, 14]} />
            <meshStandardMaterial
              color={selected ? '#c9ff63' : bInfo.color}
              roughness={0.4}
              metalness={0.12}
              transparent={opacity < 1}
              opacity={opacity}
              emissive={selected ? '#c9ff63' : bInfo.color}
              emissiveIntensity={selected ? 0.45 : 0.03}
            />
          </mesh>
        </group>
      ))}
      <mesh
        onClick={(event) => {
          event.stopPropagation()
          onClick?.(bond.id)
        }}
        onPointerOver={cursor.over}
        onPointerOut={cursor.out}
      >
        <cylinderGeometry args={[0.15, 0.15, length, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

function LonePairDots({ atom, position }: { atom: Atom; position: Vec3 }) {
  const dir = vec.normalize(vec.sub(position, atom.pos))
  const tangent = vec.normalize(
    vec.cross(dir, Math.abs(dir[1]) < 0.92 ? [0, 1, 0] : [1, 0, 0]),
  )
  const tangent2 = vec.normalize(vec.cross(dir, tangent))
  return (
    <group position={position}>
      <mesh scale={1}>
        <sphereGeometry args={[0.12, 14, 10]} />
        <meshBasicMaterial
          color="#67e8f9"
          transparent
          opacity={0.14}
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </mesh>
      <mesh position={vec.scale(tangent, 0.07)}>
        <sphereGeometry args={[0.052, 10, 8]} />
        <meshBasicMaterial color="#a5f3fc" />
      </mesh>
      <mesh position={vec.scale(tangent2, 0.07)}>
        <sphereGeometry args={[0.052, 10, 8]} />
        <meshBasicMaterial color="#a5f3fc" />
      </mesh>
    </group>
  )
}

function DipoleOverlay({ molecule }: { molecule: Molecule }) {
  const dipole = useMemo(() => molecularDipole(molecule), [molecule])
  const labels = useMemo(() => chargeLabels(molecule, 0.1), [molecule])
  const charges = dipole.charges
  const chemicalDir = vec.scale(dipole.vector, -1)
  const direction =
    dipole.magnitude > 0.001 ? vec.normalize(chemicalDir) : ([0, 1, 0] as Vec3)
  const length = Math.max(0.7, Math.min(3.1, 0.6 + dipole.magnitude * 1.7))
  const origin = vec.add(dipole.origin, vec.scale(direction, 0.45))
  const quat = new Quaternion().setFromUnitVectors(
    UP,
    new Vector3(...direction).normalize(),
  )
  const tip = vec.add(origin, vec.scale(direction, length))
  const top = molecule.atoms.reduce((max, atom) => Math.max(max, atom.pos[1]), 0)
  return (
    <group>
      {labels.map((label) => {
        const atom = molecule.atoms.find((item) => item.id === label.atomId)
        if (!atom) return null
        const radius = displayRadius(atom.el, 'ball')
        const isPositive = label.label === 'δ+'
        return (
          <Html
            key={`${label.atomId}-${label.label}`}
            position={[atom.pos[0], atom.pos[1] + radius + 0.24, atom.pos[2]]}
            center
            distanceFactor={9}
            zIndexRange={[30, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <span
              className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-medium shadow-lg ${
                isPositive
                  ? 'border-rose/40 bg-[#241019]/90 text-rose'
                  : 'border-aqua/40 bg-[#081c20]/90 text-aqua'
              }`}
              title={`partial charge ${charges[label.atomId]?.toFixed(2)}`}
            >
              {label.label}
            </span>
          </Html>
        )
      })}
      {dipole.magnitude > 0.06 ? (
        <>
          <group position={origin} quaternion={quat}>
            <mesh position={[0, (length - 0.24) / 2, 0]}>
              <cylinderGeometry args={[0.028, 0.028, length - 0.24, 12]} />
              <meshStandardMaterial
                color="#f472b6"
                emissive="#f472b6"
                emissiveIntensity={0.85}
                roughness={0.25}
              />
            </mesh>
            <mesh position={[0, length - 0.12, 0]}>
              <coneGeometry args={[0.11, 0.26, 16]} />
              <meshStandardMaterial
                color="#f472b6"
                emissive="#f472b6"
                emissiveIntensity={0.9}
                roughness={0.25}
              />
            </mesh>
          </group>
          <Html
            position={[tip[0], tip[1] + 0.28, tip[2]]}
            center
            distanceFactor={10}
            zIndexRange={[30, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <span className="rounded-md border border-rose/35 bg-[#1d0b14]/90 px-1.5 py-0.5 font-mono text-[9px] text-rose">
              μ {dipole.magnitude.toFixed(2)}
            </span>
          </Html>
        </>
      ) : (
        <Html
          position={[0, top + 1.1, 0]}
          center
          distanceFactor={10}
          zIndexRange={[30, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <span className="rounded-md border border-white/10 bg-black/70 px-1.5 py-0.5 font-mono text-[9px] text-slate-400">
            μ = 0 · symmetric
          </span>
        </Html>
      )}
    </group>
  )
}

function MoleculeModel({
  molecule,
  visualMode,
  selectedAtomId,
  selectedBondId,
  onAtomClick,
  onBondClick,
}: {
  molecule: Molecule
  visualMode: VisualMode
  selectedAtomId: string | null
  selectedBondId: string | null
  onAtomClick?: (id: string) => void
  onBondClick?: (id: string) => void
}) {
  const positions = useMemo(() => {
    const record: Record<string, Vec3> = {}
    for (const atom of molecule.atoms) record[atom.id] = atom.pos
    return record
  }, [molecule])
  const lonePairs = useMemo(() => lonePairPositions(molecule), [molecule])
  const elementMap = useMemo(() => {
    const map: Record<string, Atom['el']> = {}
    for (const atom of molecule.atoms) map[atom.id] = atom.el
    return map
  }, [molecule])

  return (
    <group>
      {visualMode !== 'space' &&
        molecule.bonds.map((bond) => (
          <BondStick
            key={bond.id}
            bond={bond}
            positions={positions}
            elements={elementMap}
            selected={selectedBondId === bond.id}
            mode={visualMode}
            onClick={onBondClick}
          />
        ))}
      {molecule.atoms.map((atom) =>
        visualMode === 'cloud' ? (
          <CloudAtom
            key={atom.id}
            atom={atom}
            selected={selectedAtomId === atom.id}
            onClick={onAtomClick}
          />
        ) : (
          <AtomSphere
            key={atom.id}
            atom={atom}
            mode={visualMode}
            selected={selectedAtomId === atom.id}
            onClick={onAtomClick}
          />
        ),
      )}
      {visualMode !== 'space' &&
        lonePairs.map((entry) => {
          const atom = molecule.atoms.find((item) => item.id === entry.atomId)
          if (!atom) return null
          return entry.positions.map((position, index) => (
            <LonePairDots
              key={`${entry.atomId}-lp-${index}`}
              atom={atom}
              position={position}
            />
          ))
        })}
      {visualMode === 'dipole' && <DipoleOverlay molecule={molecule} />}
    </group>
  )
}

export function MoleculeCanvas({
  molecule,
  visualMode,
  selectedAtomId = null,
  selectedBondId = null,
  onAtomClick,
  onBondClick,
  onRelax,
  autoRotate = false,
  className = '',
}: {
  molecule: Molecule
  visualMode: VisualMode
  selectedAtomId?: string | null
  selectedBondId?: string | null
  onAtomClick?: (id: string) => void
  onBondClick?: (id: string) => void
  onRelax?: (positions: Record<string, Vec3>) => void
  autoRotate?: boolean
  className?: string
}) {
  return (
    <div className={className}>
      <Canvas
        camera={{ position: [0, 1.3, 9.5], fov: 42 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={0.62} />
        <hemisphereLight args={['#d8ecff', '#08111a', 1.15]} />
        <directionalLight position={[6, 9, 7]} intensity={2.6} color="#f2f7ff" />
        <directionalLight position={[-7, 4, -4]} intensity={0.9} color="#5eead4" />
        <pointLight position={[0, -5, 4]} intensity={22} color="#b8f34a" distance={16} />
        <ContactShadows
          position={[0, -2.9, 0]}
          opacity={0.45}
          scale={16}
          blur={2.7}
          far={9}
          color="#000000"
        />
        <MoleculeModel
          molecule={molecule}
          visualMode={visualMode}
          selectedAtomId={selectedAtomId}
          selectedBondId={selectedBondId}
          onAtomClick={onAtomClick}
          onBondClick={onBondClick}
        />
        {onRelax && <PhysicsDriver molecule={molecule} onRelax={onRelax} />}
        <OrbitControls
          makeDefault
          enablePan={false}
          minDistance={4}
          maxDistance={20}
          minPolarAngle={0.18}
          maxPolarAngle={Math.PI - 0.18}
          enableDamping
          dampingFactor={0.08}
          autoRotate={autoRotate}
          autoRotateSpeed={0.55}
        />
      </Canvas>
    </div>
  )
}
