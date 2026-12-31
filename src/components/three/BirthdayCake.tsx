import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createStarGeometry, getGlowTexture } from './utils/glowTexture';

interface BirthdayCakeProps {
  visible: boolean;
  candlesLit: boolean;
  isInteractive: boolean;
  reducedMotion: boolean;
  onBlowCandles: () => void;
}

/**
 * New Year's Eve Wishing Lantern centerpiece resting on a scalloped ceramic pedestal.
 * Surrounded by 4 delicate wish candles — when Valey makes a wish, the little candle
 * flames puff out into rising stardust while the main sky lantern glows bright and
 * gently lifts upward toward the stars.
 */
const TEA_CANDLES: Array<[number, number, string]> = [
  [-0.58, 0.24, '#f6c4d2'],
  [0.58, 0.24, '#c7b9f5'],
  [-0.36, -0.48, '#ffe59e'],
  [0.36, -0.48, '#f9cfb0'],
];

export function BirthdayCake({
  visible,
  candlesLit,
  isInteractive,
  reducedMotion,
  onBlowCandles,
}: BirthdayCakeProps) {
  const groupRef = useRef<THREE.Group>(null);
  const lanternRef = useRef<THREE.Group>(null);
  const flamesRef = useRef<THREE.Group>(null);
  const smokeRef = useRef<THREE.Group>(null);
  const glowTex = useMemo(() => getGlowTexture(), []);
  const starGeo = useMemo(() => createStarGeometry(0.14, 0.065, 0.036), []);
  const extinguishedTimeRef = useRef(0);

  const ribAngles = useMemo(
    () => Array.from({ length: 6 }, (_, i) => (i / 6) * Math.PI * 2),
    []
  );

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    // Gently float the paper wish lantern higher once the wish is sent!
    if (lanternRef.current) {
      const baseLift = candlesLit ? 0.92 : 1.72;
      const bob = reducedMotion ? 0 : Math.sin(t * 1.4) * (candlesLit ? 0.035 : 0.09);
      lanternRef.current.position.y = THREE.MathUtils.lerp(
        lanternRef.current.position.y,
        baseLift + bob,
        dt * 1.8
      );
      if (!reducedMotion) {
        lanternRef.current.rotation.y += dt * (candlesLit ? 0.12 : 0.28);
        lanternRef.current.rotation.z = Math.sin(t * 1.1) * 0.035;
      }
    }

    if (flamesRef.current) {
      flamesRef.current.children.forEach((flame, idx) => {
        if (candlesLit) {
          const flicker = reducedMotion
            ? 1
            : 0.92 + Math.sin(t * 8.6 + idx * 1.7) * 0.12 + Math.cos(t * 13.4 + idx) * 0.06;
          flame.scale.set(0.88 + flicker * 0.12, flicker, 0.88 + flicker * 0.12);
          flame.rotation.z = reducedMotion ? 0 : Math.sin(t * 6.2 + idx) * 0.1;
        } else {
          flame.scale.lerp(new THREE.Vector3(0.001, 0.001, 0.001), dt * 8);
        }
      });
    }

    if (!candlesLit) {
      extinguishedTimeRef.current += dt;
    } else {
      extinguishedTimeRef.current = 0;
    }

    if (smokeRef.current) {
      const active = !candlesLit && extinguishedTimeRef.current < 3.6;
      smokeRef.current.visible = active;
      if (active) {
        const st = extinguishedTimeRef.current;
        smokeRef.current.children.forEach((puff, i) => {
          const progress = Math.min(1, st / 3.2);
          const [cx, cz] = TEA_CANDLES[i % TEA_CANDLES.length];
          puff.position.y = 0.72 + progress * (0.9 + (i % 2) * 0.28);
          puff.position.x = cx + Math.sin(t * 2.3 + i) * 0.08;
          puff.position.z = cz;
          puff.scale.setScalar(0.05 + progress * 0.14);
          const mat = (puff as THREE.Mesh).material as THREE.MeshBasicMaterial;
          mat.opacity = Math.max(0, (1 - progress) * 0.48);
        });
      }
    }

    if (groupRef.current) {
      const targetScale = visible ? 1 : 0.001;
      const next = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, dt * 4);
      groupRef.current.scale.setScalar(next);
    }
  });

  const wishMade = !candlesLit;

  return (
    <group
      ref={groupRef}
      position={[0, 0, 0.65]}
      visible={visible}
      onClick={(e) => {
        if (!isInteractive || !candlesLit) return;
        e.stopPropagation();
        onBlowCandles();
      }}
      onPointerOver={() => {
        if (isInteractive && candlesLit) document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Scalloped cream ceramic wishing pedestal */}
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.18, 0.34, 0.32, 20]} />
        <meshStandardMaterial color="#f9efe3" roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.88, 0.82, 0.08, 32]} />
        <meshStandardMaterial color="#fff9f0" roughness={0.45} />
      </mesh>
      {/* Gold decorative rim around pedestal */}
      <mesh position={[0, 0.385, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.84, 0.022, 10, 40]} />
        <meshStandardMaterial color="#ffe0a3" metalness={0.35} roughness={0.35} />
      </mesh>

      {/* Main glowing New Year's Eve Paper Wish Lantern */}
      <group ref={lanternRef} position={[0, 0.92, 0]}>
        {/* Bottom rose-gold wooden ring */}
        <mesh position={[0, -0.44, 0]}>
          <cylinderGeometry args={[0.26, 0.24, 0.06, 20]} />
          <meshStandardMaterial color="#d49e8a" roughness={0.55} />
        </mesh>

        {/* Soft luminous translucent paper lantern body */}
        <mesh scale={[1, 1.18, 1]} castShadow>
          <sphereGeometry args={[0.42, 24, 20]} />
          <meshStandardMaterial
            color={wishMade ? '#fff2cb' : '#fbe3cf'}
            emissive={wishMade ? '#ffd275' : '#ffb873'}
            emissiveIntensity={wishMade ? 1.45 : 0.72}
            roughness={0.52}
          />
        </mesh>

        {/* Delicate vertical lantern ribs */}
        {ribAngles.map((a, idx) => (
          <mesh
            key={idx}
            rotation={[0, a, 0]}
            scale={[1, 1.18, 1]}
          >
            <torusGeometry args={[0.425, 0.012, 8, 28]} />
            <meshStandardMaterial color="#c9937a" roughness={0.48} />
          </mesh>
        ))}

        {/* Top brass cap + glowing star finial */}
        <mesh position={[0, 0.49, 0]}>
          <cylinderGeometry args={[0.16, 0.24, 0.07, 20]} />
          <meshStandardMaterial color="#e6be8a" metalness={0.35} roughness={0.35} />
        </mesh>
        <mesh geometry={starGeo} position={[0, 0.65, 0]}>
          <meshStandardMaterial
            color="#fff6d6"
            emissive="#ffd275"
            emissiveIntensity={wishMade ? 1.8 : 1.0}
            roughness={0.28}
          />
        </mesh>

        {/* Cute soft peach tassel hanging beneath */}
        <mesh position={[0, -0.57, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.22, 8]} />
          <meshStandardMaterial color="#f6c4d2" roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.7, 0]}>
          <coneGeometry args={[0.045, 0.12, 10]} />
          <meshStandardMaterial color="#e89bb2" roughness={0.72} />
        </mesh>

        {/* Warm soft outer glow halo */}
        <sprite scale={[wishMade ? 3.2 : 2.3, wishMade ? 3.2 : 2.3, 1]}>
          <spriteMaterial
            map={glowTex}
            color="#ffd885"
            transparent
            opacity={wishMade ? 0.68 : 0.4}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>

        <pointLight
          position={[0, 0.05, 0]}
          color="#ffd485"
          intensity={wishMade ? 2.8 : 1.4}
          distance={6}
          decay={2}
        />
      </group>

      {/* Four tiny pastel wishing candles on the saucer */}
      {TEA_CANDLES.map(([x, z, color], idx) => (
        <group key={idx} position={[x, 0.46, z]}>
          <mesh>
            <cylinderGeometry args={[0.055, 0.06, 0.16, 12]} />
            <meshStandardMaterial color={color} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.005, 0.005, 0.045, 6]} />
            <meshStandardMaterial color="#2f2536" />
          </mesh>
        </group>
      ))}

      {/* Flickering candle flames */}
      <group ref={flamesRef}>
        {TEA_CANDLES.map(([x, z], idx) => (
          <group key={idx} position={[x, 0.61, z]}>
            <mesh scale={[0.75, 1.35, 0.75]}>
              <sphereGeometry args={[0.036, 10, 10]} />
              <meshStandardMaterial
                color="#fff6cf"
                emissive="#ffbc57"
                emissiveIntensity={2.1}
                toneMapped={false}
              />
            </mesh>
            <sprite scale={[0.32, 0.36, 1]}>
              <spriteMaterial
                map={glowTex}
                color="#ffd275"
                transparent
                opacity={candlesLit ? 0.8 : 0}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </sprite>
          </group>
        ))}
      </group>

      {/* Rising stardust smoke wisps after wish */}
      <group ref={smokeRef} visible={false}>
        {TEA_CANDLES.map((_, idx) => (
          <mesh key={idx}>
            <sphereGeometry args={[0.24, 8, 8]} />
            <meshBasicMaterial
              color="#fff1c7"
              transparent
              opacity={0.4}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>

      {/* Generous invisible hitbox for mobile touch */}
      {isInteractive && candlesLit && (
        <mesh visible={false} position={[0, 0.95, 0]}>
          <cylinderGeometry args={[1.05, 1.05, 1.8, 12]} />
          <meshBasicMaterial />
        </mesh>
      )}
    </group>
  );
}
