import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { EXPERIENCE_CONTENT } from '../../config/content';
import { createStarGeometry, getGlowTexture } from './utils/glowTexture';

interface GiftRevealProps {
  visible: boolean;
  isOpen: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
  onOpen: () => void;
}

interface ButterflyConfig {
  color: string;
  phase: number;
  radius: number;
  heightOffset: number;
  speed: number;
}

function GlowingButterfly({
  config,
  active,
  reducedMotion,
}: {
  config: ButterflyConfig;
  active: boolean;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const leftWingRef = useRef<THREE.Mesh>(null);
  const rightWingRef = useRef<THREE.Mesh>(null);
  const ageRef = useRef(0);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    if (!groupRef.current) return;

    if (!active) {
      ageRef.current = 0;
      groupRef.current.scale.setScalar(0.001);
      groupRef.current.position.set(0, 0.4, 0);
      return;
    }

    ageRef.current += dt;
    const rise = Math.min(1, ageRef.current / 2.6);
    const ease = 1 - Math.pow(1 - rise, 2.2);

    const angle = config.phase + t * config.speed;
    const r = config.radius * ease;
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r * 0.65;
    const y = 0.65 + ease * config.heightOffset + (reducedMotion ? 0 : Math.sin(t * 2.2 + config.phase) * 0.14);

    groupRef.current.position.set(x, y, z);
    groupRef.current.rotation.y = -angle + Math.PI / 2;
    groupRef.current.scale.lerp(new THREE.Vector3(1, 1, 1), dt * 4);

    const flap = reducedMotion ? 0.35 : Math.sin(t * 11 + config.phase) * 0.85;
    if (leftWingRef.current && rightWingRef.current) {
      leftWingRef.current.rotation.y = flap;
      rightWingRef.current.rotation.y = -flap;
    }
  });

  return (
    <group ref={groupRef} scale={0.001}>
      <mesh ref={leftWingRef} position={[-0.08, 0, 0]} rotation={[0.2, 0, 0.15]}>
        <circleGeometry args={[0.1, 12]} />
        <meshStandardMaterial
          color={config.color}
          emissive={config.color}
          emissiveIntensity={1.1}
          side={THREE.DoubleSide}
          roughness={0.35}
        />
      </mesh>
      <mesh ref={rightWingRef} position={[0.08, 0, 0]} rotation={[0.2, 0, -0.15]}>
        <circleGeometry args={[0.1, 12]} />
        <meshStandardMaterial
          color={config.color}
          emissive={config.color}
          emissiveIntensity={1.1}
          side={THREE.DoubleSide}
          roughness={0.35}
        />
      </mesh>
    </group>
  );
}

function FloatingPolaroid({
  src,
  targetPos,
  targetRotZ,
  phase,
  active,
  reducedMotion,
}: {
  src: string;
  targetPos: [number, number, number];
  targetRotZ: number;
  phase: number;
  active: boolean;
  reducedMotion: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  const [tex, setTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    let mounted = true;
    loader.load(
      src,
      (loaded) => {
        if (!mounted) {
          loaded.dispose();
          return;
        }
        loaded.colorSpace = THREE.SRGBColorSpace;
        loaded.minFilter = THREE.LinearFilter;
        setTex(loaded);
      },
      undefined,
      () => {
        // Silently ignore if photo replaced/missing
      }
    );
    return () => {
      mounted = false;
    };
  }, [src]);

  useEffect(() => {
    return () => {
      tex?.dispose();
    };
  }, [tex]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    if (!ref.current) return;
    if (!active) {
      ref.current.scale.lerp(new THREE.Vector3(0.001, 0.001, 0.001), dt * 6);
      ref.current.position.lerp(new THREE.Vector3(0, 0.2, 0), dt * 6);
      return;
    }
    ref.current.scale.lerp(new THREE.Vector3(1, 1, 1), dt * 3.0);
    const hoverY = reducedMotion ? 0 : Math.sin(t * 1.15 + phase) * 0.08;
    ref.current.position.lerp(
      new THREE.Vector3(targetPos[0], targetPos[1] + hoverY, targetPos[2]),
      dt * 2.4
    );
    ref.current.rotation.z = THREE.MathUtils.lerp(
      ref.current.rotation.z,
      targetRotZ + (reducedMotion ? 0 : Math.sin(t * 0.7 + phase) * 0.04),
      dt * 2.4
    );
  });

  if (!tex) return null;

  return (
    <group ref={ref} position={[0, 0.2, 0]} scale={0.001}>
      {/* Cream polaroid card backing */}
      <mesh>
        <boxGeometry args={[0.92, 1.1, 0.03]} />
        <meshStandardMaterial color="#fff9f1" roughness={0.62} />
      </mesh>
      {/* Valey's keepsake photo */}
      <mesh position={[0, 0.08, 0.018]}>
        <planeGeometry args={[0.78, 0.82]} />
        <meshBasicMaterial map={tex} />
      </mesh>
    </group>
  );
}

export function GiftReveal({
  visible,
  isOpen,
  isMobile,
  reducedMotion,
  onOpen,
}: GiftRevealProps) {
  const boxRef = useRef<THREE.Group>(null);
  const lidRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const glowTex = useMemo(() => getGlowTexture(), []);
  const starGeo = useMemo(() => createStarGeometry(0.18, 0.085, 0.055), []);

  const butterflies = useMemo<ButterflyConfig[]>(
    () => [
      { color: '#ffe59e', phase: 0.2, radius: 1.45, heightOffset: 1.55, speed: 0.75 },
      { color: '#f6c4d2', phase: 1.5, radius: 1.75, heightOffset: 1.95, speed: -0.62 },
      { color: '#c7b9f5', phase: 2.9, radius: 1.25, heightOffset: 2.25, speed: 0.85 },
      { color: '#f9cfb0', phase: 4.1, radius: 1.95, heightOffset: 1.35, speed: -0.7 },
      { color: '#fff3c4', phase: 5.2, radius: 1.55, heightOffset: 2.45, speed: 0.68 },
    ],
    []
  );

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    if (boxRef.current) {
      const targetS = visible ? (hovered && !isOpen ? 1.07 : 1.0) : 0.001;
      boxRef.current.scale.lerp(new THREE.Vector3(targetS, targetS, targetS), dt * 4);
      if (!reducedMotion && visible) {
        boxRef.current.position.y =
          (isOpen ? 0.55 : 0.92) + Math.sin(t * 1.15) * 0.07;
        boxRef.current.rotation.y = isOpen
          ? THREE.MathUtils.lerp(boxRef.current.rotation.y, 0.16, dt * 2.5)
          : Math.sin(t * 0.65) * 0.24;
      }
    }

    if (lidRef.current) {
      const targetRotX = isOpen ? -1.35 : 0;
      const targetY = isOpen ? 0.94 : 0.62;
      const targetZ = isOpen ? -0.68 : 0;
      lidRef.current.rotation.x = THREE.MathUtils.lerp(
        lidRef.current.rotation.x,
        targetRotX,
        dt * 3.6
      );
      lidRef.current.position.y = THREE.MathUtils.lerp(
        lidRef.current.position.y,
        targetY,
        dt * 3.6
      );
      lidRef.current.position.z = THREE.MathUtils.lerp(
        lidRef.current.position.z,
        targetZ,
        dt * 3.6
      );
    }
  });

  if (!visible) return null;

  return (
    <group
      ref={boxRef}
      position={[0, 0.92, 0.85]}
      onClick={(e) => {
        if (!isOpen) {
          e.stopPropagation();
          onOpen();
        }
      }}
      onPointerOver={() => {
        if (!isOpen) {
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Gift box body */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.38, 1.12, 1.38]} />
        <meshStandardMaterial
          color="#f4b9cb"
          emissive="#f6c4d2"
          emissiveIntensity={0.14}
          roughness={0.56}
        />
      </mesh>

      {/* Soft satin butter-yellow vertical ribbons */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.41, 1.13, 0.24]} />
        <meshStandardMaterial
          color="#ffe59e"
          emissive="#ffd275"
          emissiveIntensity={0.22}
          roughness={0.38}
        />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.24, 1.13, 1.41]} />
        <meshStandardMaterial
          color="#ffe59e"
          emissive="#ffd275"
          emissiveIntensity={0.22}
          roughness={0.38}
        />
      </mesh>

      {/* Glowing golden light spilling from inside when open */}
      {isOpen && (
        <>
          <pointLight
            position={[0, 0.9, 0]}
            color="#ffe5a3"
            intensity={3.0}
            distance={6}
            decay={2}
          />
          <sprite scale={[3.4, 3.4, 1]} position={[0, 1.05, 0]}>
            <spriteMaterial
              map={glowTex}
              color="#ffe59e"
              transparent
              opacity={0.48}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
        </>
      )}

      {/* Hinged lid with sculpted bow + star ornament */}
      <group ref={lidRef} position={[0, 0.62, 0]}>
        <mesh castShadow>
          <boxGeometry args={[1.5, 0.26, 1.5]} />
          <meshStandardMaterial
            color="#f8cbd9"
            emissive="#f6c4d2"
            emissiveIntensity={0.18}
            roughness={0.5}
          />
        </mesh>
        <mesh>
          <boxGeometry args={[1.52, 0.27, 0.26]} />
          <meshStandardMaterial color="#ffe59e" roughness={0.36} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.26, 0.27, 1.52]} />
          <meshStandardMaterial color="#ffe59e" roughness={0.36} />
        </mesh>

        {/* Bow loops */}
        {[-0.24, 0.24].map((x, idx) => (
          <mesh
            key={idx}
            position={[x, 0.24, 0]}
            rotation={[0, 0, idx === 0 ? 0.55 : -0.55]}
          >
            <torusGeometry args={[0.18, 0.055, 10, 20]} />
            <meshStandardMaterial color="#ffe59e" roughness={0.35} />
          </mesh>
        ))}

        {/* Golden star ornament */}
        <mesh geometry={starGeo} position={[0, 0.34, 0]}>
          <meshStandardMaterial
            color="#fff2c2"
            emissive="#ffd275"
            emissiveIntensity={1.0}
            roughness={0.28}
            metalness={0.25}
          />
        </mesh>
      </group>

      {/* Soft aura ring around closed box */}
      {!isOpen && (
        <sprite scale={[3.4, 3.4, 1]} position={[0, 0.1, -0.5]}>
          <spriteMaterial
            map={glowTex}
            color="#ffe59e"
            transparent
            opacity={0.24}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      )}

      {/* Glowing butterflies emerging when opened */}
      {butterflies.map((b, i) => (
        <GlowingButterfly
          key={i}
          config={b}
          active={isOpen}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Keepsake Polaroids of Valey drifting out in a delicate arc */}
      {EXPERIENCE_CONTENT.keepsakes[0] && (
        <FloatingPolaroid
          src={EXPERIENCE_CONTENT.keepsakes[0].src}
          targetPos={[isMobile ? -1.16 : -1.68, isMobile ? 1.85 : 1.72, 0.2]}
          targetRotZ={-0.16}
          phase={0.4}
          active={isOpen}
          reducedMotion={reducedMotion}
        />
      )}
      {EXPERIENCE_CONTENT.keepsakes[1] && (
        <FloatingPolaroid
          src={EXPERIENCE_CONTENT.keepsakes[1].src}
          targetPos={[0, isMobile ? 2.28 : 2.12, 0.1]}
          targetRotZ={0.04}
          phase={1.9}
          active={isOpen}
          reducedMotion={reducedMotion}
        />
      )}
      {EXPERIENCE_CONTENT.keepsakes[2] && (
        <FloatingPolaroid
          src={EXPERIENCE_CONTENT.keepsakes[2].src}
          targetPos={[isMobile ? 1.16 : 1.68, isMobile ? 1.85 : 1.72, 0.2]}
          targetRotZ={0.14}
          phase={3.1}
          active={isOpen}
          reducedMotion={reducedMotion}
        />
      )}
    </group>
  );
}
