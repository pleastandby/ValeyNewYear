import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createStarGeometry, getGlowTexture } from './utils/glowTexture';

interface BirthdayIslandProps {
  glowBoost: number;
  reducedMotion: boolean;
  isMobile: boolean;
  onCreatureTap: () => void;
  children?: React.ReactNode;
}

interface BalloonProps {
  position: [number, number, number];
  color: string;
  phase: number;
  scale?: number;
  reducedMotion: boolean;
}

function FloatingBalloon({
  position,
  color,
  phase,
  scale = 1,
  reducedMotion,
}: BalloonProps) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current || reducedMotion) return;
    const t = clock.getElapsedTime();
    ref.current.position.y = position[1] + Math.sin(t * 0.9 + phase) * 0.22;
    ref.current.rotation.z = Math.sin(t * 0.6 + phase) * 0.08;
    ref.current.rotation.x = Math.cos(t * 0.5 + phase) * 0.05;
  });

  return (
    <group ref={ref} position={position} scale={scale}>
      {/* Balloon body */}
      <mesh scale={[0.92, 1.1, 0.92]}>
        <sphereGeometry args={[0.32, 20, 16]} />
        <meshStandardMaterial
          color={color}
          roughness={0.32}
          metalness={0.05}
          emissive={color}
          emissiveIntensity={0.08}
        />
      </mesh>
      {/* Cute knot */}
      <mesh position={[0, -0.35, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.05, 0.09, 10]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
      {/* Subtle hanging string */}
      <mesh position={[0, -0.92, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 1.12, 6]} />
        <meshStandardMaterial color="#f6eee2" roughness={0.8} transparent opacity={0.65} />
      </mesh>
    </group>
  );
}

interface CreatureProps {
  position: [number, number, number];
  rotationY: number;
  bodyColor: string;
  earColor: string;
  phase: number;
  reducedMotion: boolean;
  onTap: () => void;
  variant?: 'bunny' | 'puff';
}

function CuteCreature({
  position,
  rotationY,
  bodyColor,
  earColor,
  phase,
  reducedMotion,
  onTap,
  variant = 'bunny',
}: CreatureProps) {
  const ref = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);
  const [hopTime, setHopTime] = useState(0);
  const hopRef = useRef(0);

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    hopRef.current = 0.001;
    setHopTime((v) => v + 1);
    onTap();
  };

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    if (ref.current) {
      let hopY = 0;
      let squash = 1;
      if (hopRef.current > 0) {
        hopRef.current += dt;
        const p = hopRef.current / 0.55;
        if (p < 1) {
          hopY = Math.sin(p * Math.PI) * 0.42;
          squash = 1 + Math.sin(p * Math.PI * 2) * 0.1;
        } else {
          hopRef.current = 0;
        }
      }
      const breathe = reducedMotion ? 1 : 1 + Math.sin(t * 2.2 + phase) * 0.035;
      ref.current.position.y = position[1] + 0.22 + hopY;
      ref.current.scale.set(1 / Math.sqrt(squash), breathe * squash, 1 / Math.sqrt(squash));
    }

    // Periodic cute blink
    const cycle = (t + phase * 1.7) % 4.4;
    const blinkScaleY = cycle > 4.2 ? 0.12 : 1;
    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = blinkScaleY;
      rightEyeRef.current.scale.y = blinkScaleY;
    }
  });

  // Reference hopTime so React keeps state cleanly
  void hopTime;

  return (
    <group
      ref={ref}
      position={[position[0], position[1] + 0.22, position[2]]}
      rotation={[0, rotationY, 0]}
      onClick={handleClick}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Plump clay body */}
      <mesh scale={[1.05, 0.92, 0.96]} castShadow>
        <sphereGeometry args={[0.24, 18, 16]} />
        <meshStandardMaterial color={bodyColor} roughness={0.78} />
      </mesh>

      {/* Ears or little star crown */}
      {variant === 'bunny' ? (
        <>
          <mesh position={[-0.1, 0.27, -0.02]} rotation={[0.1, 0, 0.22]}>
            <capsuleGeometry args={[0.055, 0.16, 6, 10]} />
            <meshStandardMaterial color={earColor} roughness={0.78} />
          </mesh>
          <mesh position={[0.1, 0.27, -0.02]} rotation={[0.1, 0, -0.22]}>
            <capsuleGeometry args={[0.055, 0.16, 6, 10]} />
            <meshStandardMaterial color={earColor} roughness={0.78} />
          </mesh>
        </>
      ) : (
        <mesh position={[0, 0.26, 0]}>
          <octahedronGeometry args={[0.085, 0]} />
          <meshStandardMaterial
            color="#ffe59e"
            emissive="#ffd275"
            emissiveIntensity={0.65}
            roughness={0.4}
          />
        </mesh>
      )}

      {/* Eyes */}
      <mesh ref={leftEyeRef} position={[-0.085, 0.04, 0.205]}>
        <sphereGeometry args={[0.026, 10, 8]} />
        <meshStandardMaterial color="#2b2438" roughness={0.25} />
      </mesh>
      <mesh ref={rightEyeRef} position={[0.085, 0.04, 0.205]}>
        <sphereGeometry args={[0.026, 10, 8]} />
        <meshStandardMaterial color="#2b2438" roughness={0.25} />
      </mesh>

      {/* Soft rosy cheeks */}
      <mesh position={[-0.135, -0.015, 0.185]} scale={[1.2, 0.7, 0.5]}>
        <sphereGeometry args={[0.032, 8, 8]} />
        <meshStandardMaterial color="#f5a5bd" roughness={0.85} />
      </mesh>
      <mesh position={[0.135, -0.015, 0.185]} scale={[1.2, 0.7, 0.5]}>
        <sphereGeometry args={[0.032, 8, 8]} />
        <meshStandardMaterial color="#f5a5bd" roughness={0.85} />
      </mesh>

      {/* Tiny nose */}
      <mesh position={[0, 0.0, 0.23]}>
        <sphereGeometry args={[0.016, 8, 8]} />
        <meshStandardMaterial color="#e68fa8" roughness={0.6} />
      </mesh>

      {/* Invisible generous touch hitbox */}
      <mesh visible={false}>
        <sphereGeometry args={[0.45, 8, 8]} />
        <meshBasicMaterial />
      </mesh>
    </group>
  );
}

function FairyTree({
  glowBoost,
  reducedMotion,
}: {
  glowBoost: number;
  reducedMotion: boolean;
}) {
  const lightsRef = useRef<THREE.Group>(null);
  const glowTex = useMemo(() => getGlowTexture(), []);

  const bulbPositions = useMemo<Array<[number, number, number]>>(
    () => [
      [-0.45, 1.48, 0.48],
      [0.12, 1.82, 0.56],
      [0.52, 1.42, 0.36],
      [-0.22, 1.24, 0.55],
      [0.35, 1.98, -0.2],
      [-0.38, 1.95, 0.18],
      [0.02, 2.28, 0.32],
      [0.55, 1.65, -0.25],
      [-0.6, 1.56, -0.15],
    ],
    []
  );

  useFrame(({ clock }) => {
    if (!lightsRef.current || reducedMotion) return;
    const t = clock.getElapsedTime();
    lightsRef.current.children.forEach((child, i) => {
      const pulse = 0.85 + Math.sin(t * 2.4 + i * 1.1) * 0.22;
      child.scale.setScalar(pulse);
    });
  });

  return (
    <group position={[1.52, 0, -0.82]}>
      {/* Slightly curved clay trunk */}
      <mesh position={[0, 0.55, 0]} rotation={[0.04, 0, -0.07]} castShadow>
        <cylinderGeometry args={[0.14, 0.24, 1.2, 12]} />
        <meshStandardMaterial color="#8f6b58" roughness={0.92} />
      </mesh>
      {/* Root base mound */}
      <mesh position={[0, 0.04, 0]} scale={[1.2, 0.32, 1.2]}>
        <sphereGeometry args={[0.28, 12, 10]} />
        <meshStandardMaterial color="#7da88d" roughness={0.9} />
      </mesh>

      {/* Puffy layered pastel canopy */}
      <mesh position={[0, 1.58, 0]} castShadow>
        <sphereGeometry args={[0.68, 20, 16]} />
        <meshStandardMaterial color="#89ba9d" roughness={0.86} />
      </mesh>
      <mesh position={[-0.45, 1.44, 0.15]} castShadow>
        <sphereGeometry args={[0.46, 16, 14]} />
        <meshStandardMaterial color="#9fc9ae" roughness={0.86} />
      </mesh>
      <mesh position={[0.46, 1.48, -0.05]} castShadow>
        <sphereGeometry args={[0.44, 16, 14]} />
        <meshStandardMaterial color="#84b497" roughness={0.86} />
      </mesh>
      <mesh position={[0.08, 2.02, 0.08]} castShadow>
        <sphereGeometry args={[0.42, 16, 14]} />
        <meshStandardMaterial color="#b1d6bc" roughness={0.85} />
      </mesh>
      <mesh position={[-0.25, 1.88, -0.22]} castShadow>
        <sphereGeometry args={[0.38, 14, 12]} />
        <meshStandardMaterial color="#d2c3ee" roughness={0.86} />
      </mesh>

      {/* Warm fairy light bulbs */}
      <group ref={lightsRef}>
        {bulbPositions.map((pos, idx) => (
          <group key={idx} position={pos}>
            <mesh>
              <sphereGeometry args={[0.048, 8, 8]} />
              <meshStandardMaterial
                color="#fff6cf"
                emissive="#ffd670"
                emissiveIntensity={1.25 + glowBoost * 0.9}
              />
            </mesh>
            <sprite scale={[0.32, 0.32, 1]}>
              <spriteMaterial
                map={glowTex}
                color="#ffe59e"
                transparent
                opacity={0.55 + glowBoost * 0.25}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </sprite>
          </group>
        ))}
      </group>
    </group>
  );
}

function CozyCottage({
  glowBoost,
  reducedMotion,
}: {
  glowBoost: number;
  reducedMotion: boolean;
}) {
  const smokeRef = useRef<THREE.Group>(null);
  const glowTex = useMemo(() => getGlowTexture(), []);
  const starGeo = useMemo(() => createStarGeometry(0.11, 0.05, 0.03), []);

  useFrame(({ clock }) => {
    if (!smokeRef.current || reducedMotion) return;
    const t = clock.getElapsedTime();
    smokeRef.current.children.forEach((puff, i) => {
      const cycle = ((t * 0.45 + i * 0.33) % 1);
      puff.position.y = 1.68 + cycle * 0.95;
      puff.position.x = 0.45 + Math.sin(t * 1.1 + i) * 0.08;
      puff.scale.setScalar(0.1 + cycle * 0.24);
      const mat = (puff as THREE.Mesh).material as THREE.MeshStandardMaterial;
      if (mat) mat.opacity = (1 - cycle) * 0.55;
    });
  });

  return (
    <group position={[-1.18, 0, -0.68]} rotation={[0, 0.48, 0]}>
      {/* Warm stone foundation */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.48, 0.16, 1.24]} />
        <meshStandardMaterial color="#d8cfc6" roughness={0.92} />
      </mesh>
      {/* Rounded cream cottage body */}
      <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.34, 0.86, 1.08]} />
        <meshStandardMaterial color="#f9efe3" roughness={0.86} />
      </mesh>
      {/* Cozy pitched pastel-terracotta roof */}
      <mesh position={[0, 1.18, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[1.18, 0.78, 4]} />
        <meshStandardMaterial color="#d98f88" roughness={0.78} />
      </mesh>
      {/* Little gold star crest on the roof */}
      <mesh geometry={starGeo} position={[0, 1.62, 0]} rotation={[0, 0.2, 0]}>
        <meshStandardMaterial
          color="#ffe59e"
          emissive="#ffd275"
          emissiveIntensity={0.85}
          roughness={0.35}
        />
      </mesh>
      {/* Chimney */}
      <mesh position={[0.45, 1.38, -0.18]} castShadow>
        <boxGeometry args={[0.22, 0.48, 0.22]} />
        <meshStandardMaterial color="#e6d6c8" roughness={0.9} />
      </mesh>
      {/* Rising chimney smoke puffs */}
      <group ref={smokeRef}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[0.45, 1.7 + i * 0.28, -0.18]}>
            <sphereGeometry args={[0.38, 10, 8]} />
            <meshStandardMaterial
              color="#fdf7ee"
              roughness={1}
              transparent
              opacity={0.42}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      {/* Arched wooden front door */}
      <mesh position={[-0.14, 0.36, 0.55]}>
        <boxGeometry args={[0.34, 0.52, 0.06]} />
        <meshStandardMaterial color="#a67768" roughness={0.8} />
      </mesh>
      <mesh position={[-0.14, 0.61, 0.55]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.17, 0.17, 0.06, 16]} />
        <meshStandardMaterial color="#a67768" roughness={0.8} />
      </mesh>
      {/* Tiny gold doorknob */}
      <mesh position={[-0.04, 0.36, 0.59]}>
        <sphereGeometry args={[0.025, 8, 8]} />
        <meshStandardMaterial color="#ffe59e" metalness={0.5} roughness={0.3} />
      </mesh>

      {/* Glowing warm front window */}
      <group position={[0.36, 0.58, 0.55]}>
        <mesh>
          <boxGeometry args={[0.28, 0.28, 0.05]} />
          <meshStandardMaterial
            color="#fff2c2"
            emissive="#ffca69"
            emissiveIntensity={1.25 + glowBoost * 0.7}
          />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <boxGeometry args={[0.32, 0.03, 0.02]} />
          <meshStandardMaterial color="#a67768" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <boxGeometry args={[0.03, 0.32, 0.02]} />
          <meshStandardMaterial color="#a67768" roughness={0.85} />
        </mesh>
        <sprite scale={[0.92, 0.92, 1]} position={[0, 0, 0.1]}>
          <spriteMaterial
            map={glowTex}
            color="#ffd885"
            transparent
            opacity={0.34 + glowBoost * 0.2}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      </group>

      {/* Side round glowing window */}
      <group position={[0.68, 0.58, 0.05]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <circleGeometry args={[0.14, 16]} />
          <meshStandardMaterial
            color="#fff2c2"
            emissive="#ffca69"
            emissiveIntensity={1.15 + glowBoost * 0.7}
          />
        </mesh>
        <mesh position={[0, 0, -0.01]}>
          <ringGeometry args={[0.14, 0.18, 16]} />
          <meshStandardMaterial color="#a67768" roughness={0.85} />
        </mesh>
      </group>

      {/* Tiny warm porch lantern */}
      <group position={[-0.4, 0.56, 0.64]}>
        <mesh>
          <sphereGeometry args={[0.055, 10, 8]} />
          <meshStandardMaterial
            color="#fff5d2"
            emissive="#ffd275"
            emissiveIntensity={1.4 + glowBoost * 0.8}
          />
        </mesh>
        <sprite scale={[0.48, 0.48, 1]}>
          <spriteMaterial
            map={glowTex}
            color="#ffe59e"
            transparent
            opacity={0.48}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      </group>
    </group>
  );
}

function PastelFlowers({
  isMobile,
  reducedMotion,
}: {
  isMobile: boolean;
  reducedMotion: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  const flowers = useMemo(() => {
    const items = [
      { pos: [-2.05, 0, 0.55] as [number, number, number], col: '#f6c4d2' },
      { pos: [-1.85, 0, 0.92] as [number, number, number], col: '#ffe59e' },
      { pos: [-2.28, 0, 0.1] as [number, number, number], col: '#c7b9f5' },
      { pos: [1.95, 0, 0.55] as [number, number, number], col: '#f9cfb0' },
      { pos: [2.25, 0, 0.2] as [number, number, number], col: '#f6c4d2' },
      { pos: [1.82, 0, 1.15] as [number, number, number], col: '#c7b9f5' },
      { pos: [-0.8, 0, 1.68] as [number, number, number], col: '#ffe59e' },
      { pos: [0.95, 0, 1.72] as [number, number, number], col: '#f6c4d2' },
      { pos: [-0.25, 0, -1.75] as [number, number, number], col: '#f9cfb0' },
      { pos: [0.45, 0, -1.92] as [number, number, number], col: '#c7b9f5' },
      { pos: [-1.52, 0, -1.85] as [number, number, number], col: '#f6c4d2' },
      { pos: [1.22, 0, -1.72] as [number, number, number], col: '#ffe59e' },
    ];
    return isMobile ? items.slice(0, 8) : items;
  }, [isMobile]);

  useFrame(({ clock }) => {
    if (!ref.current || reducedMotion) return;
    const t = clock.getElapsedTime();
    ref.current.children.forEach((f, idx) => {
      f.rotation.z = Math.sin(t * 1.6 + idx * 0.9) * 0.08;
    });
  });

  return (
    <group ref={ref}>
      {flowers.map((f, i) => (
        <group key={i} position={f.pos}>
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.015, 0.02, 0.2, 6]} />
            <meshStandardMaterial color="#70a383" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <sphereGeometry args={[0.075, 10, 8]} />
            <meshStandardMaterial color={f.col} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.255, 0]}>
            <sphereGeometry args={[0.028, 8, 8]} />
            <meshStandardMaterial color="#fff3cf" roughness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function BirthdayIsland({
  glowBoost,
  reducedMotion,
  isMobile,
  onCreatureTap,
  children,
}: BirthdayIslandProps) {
  const islandGroupRef = useRef<THREE.Group>(null);

  const steppingStones = useMemo<Array<[number, number, number]>>(
    () => [
      [-0.86, 0.02, 0.1],
      [-0.58, 0.02, 0.28],
      [-0.28, 0.02, 0.42],
      [0.42, 0.02, 0.98],
      [0.72, 0.02, 1.24],
      [1.02, 0.02, 1.48],
    ],
    []
  );

  useFrame(({ clock }) => {
    if (!islandGroupRef.current || reducedMotion) return;
    const t = clock.getElapsedTime();
    islandGroupRef.current.position.y = Math.sin(t * 0.55) * 0.12;
  });

  return (
    <group ref={islandGroupRef}>
      {/* Main soft clay grass cap */}
      <mesh position={[0, -0.22, 0]} receiveShadow>
        <cylinderGeometry args={[3.15, 3.02, 0.44, 36]} />
        <meshStandardMaterial color="#8bc0a1" roughness={0.88} />
      </mesh>
      {/* Rounded mossy rim */}
      <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.04, 0.14, 12, 42]} />
        <meshStandardMaterial color="#96c9aa" roughness={0.88} />
      </mesh>
      {/* Soft peach-terracotta layered tapered underside */}
      <mesh position={[0, -0.74, 0]}>
        <cylinderGeometry args={[2.95, 2.28, 0.68, 32]} />
        <meshStandardMaterial color="#c9a18e" roughness={0.94} />
      </mesh>
      <mesh position={[0, -1.78, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[2.28, 1.45, 28]} />
        <meshStandardMaterial color="#9e7f84" roughness={0.95} />
      </mesh>
      {/* Rounded floating rock tip */}
      <mesh position={[0, -2.52, 0]} scale={[0.9, 0.85, 0.9]}>
        <dodecahedronGeometry args={[0.34, 1]} />
        <meshStandardMaterial color="#8a7180" roughness={0.95} />
      </mesh>

      {/* Cute floating miniature satellite islets */}
      <group position={[-4.2, -0.65, -1.1]}>
        <mesh scale={[1, 0.42, 1]}>
          <sphereGeometry args={[0.62, 14, 12]} />
          <meshStandardMaterial color="#98c4a8" roughness={0.9} />
        </mesh>
        <mesh position={[0, -0.35, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.52, 0.65, 10]} />
          <meshStandardMaterial color="#b48f8f" roughness={0.94} />
        </mesh>
      </group>
      <group position={[4.3, 0.25, -1.4]}>
        <mesh scale={[1, 0.38, 1]}>
          <sphereGeometry args={[0.52, 14, 12]} />
          <meshStandardMaterial color="#a6ceb3" roughness={0.9} />
        </mesh>
        <mesh position={[0, -0.32, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.42, 0.56, 10]} />
          <meshStandardMaterial color="#a2838c" roughness={0.94} />
        </mesh>
      </group>

      {/* Winding cream stepping-stone pathway */}
      {steppingStones.map((pos, idx) => (
        <mesh
          key={idx}
          position={pos}
          scale={[1.18, 0.22, 0.9]}
          receiveShadow
        >
          <cylinderGeometry args={[0.2, 0.22, 0.14, 12]} />
          <meshStandardMaterial color="#efe3d2" roughness={0.92} />
        </mesh>
      ))}

      {/* Cozy cottage & fairytale tree */}
      <CozyCottage glowBoost={glowBoost} reducedMotion={reducedMotion} />
      <FairyTree glowBoost={glowBoost} reducedMotion={reducedMotion} />

      {/* Pastel garden flowers */}
      <PastelFlowers isMobile={isMobile} reducedMotion={reducedMotion} />

      {/* Drifting pastel balloons */}
      <FloatingBalloon
        position={[-2.35, 2.35, 0.15]}
        color="#f6c4d2"
        phase={0.2}
        reducedMotion={reducedMotion}
      />
      <FloatingBalloon
        position={[-1.95, 2.75, -0.25]}
        color="#ffe59e"
        phase={1.8}
        scale={0.86}
        reducedMotion={reducedMotion}
      />
      <FloatingBalloon
        position={[2.35, 2.25, 0.28]}
        color="#c7b9f5"
        phase={2.9}
        reducedMotion={reducedMotion}
      />
      <FloatingBalloon
        position={[2.68, 2.68, -0.18]}
        color="#f9cfb0"
        phase={4.1}
        scale={0.82}
        reducedMotion={reducedMotion}
      />

      {/* Adorable blinking clay creatures */}
      <CuteCreature
        position={[-1.42, 0, 1.18]}
        rotationY={0.55}
        bodyColor="#fdf7ee"
        earColor="#f6d8e0"
        phase={0.3}
        reducedMotion={reducedMotion}
        onTap={onCreatureTap}
        variant="bunny"
      />
      <CuteCreature
        position={[1.38, 0, 0.85]}
        rotationY={-0.65}
        bodyColor="#dcd2f7"
        earColor="#c7b9f5"
        phase={2.1}
        reducedMotion={reducedMotion}
        onTap={onCreatureTap}
        variant="puff"
      />
      {!isMobile && (
        <CuteCreature
          position={[0.45, 0, -1.55]}
          rotationY={0.12}
          bodyColor="#f9cfb0"
          earColor="#f6c4d2"
          phase={3.8}
          reducedMotion={reducedMotion}
          onTap={onCreatureTap}
          variant="bunny"
        />
      )}

      {/* Mounted island props (like the Birthday Cake) */}
      {children}
    </group>
  );
}
