import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createStarGeometry, getGlowTexture } from './utils/glowTexture';

interface FloatingEnvelopeProps {
  visible: boolean;
  isOpen: boolean;
  reducedMotion: boolean;
  onOpen: () => void;
}

export function FloatingEnvelope({
  visible,
  isOpen,
  reducedMotion,
  onOpen,
}: FloatingEnvelopeProps) {
  const groupRef = useRef<THREE.Group>(null);
  const flapRef = useRef<THREE.Group>(null);
  const cardRef = useRef<THREE.Mesh>(null);
  const sealRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const glowTex = useMemo(() => getGlowTexture(), []);
  const starGeo = useMemo(() => createStarGeometry(0.095, 0.046, 0.032), []);

  // Build clean triangular top flap geometry hinged at y = 0
  const flapGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.12, 0);
    shape.lineTo(1.12, 0);
    shape.lineTo(0, -0.82);
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.025,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
  }, []);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    if (groupRef.current) {
      const targetScale = visible ? (hovered && !isOpen ? 1.06 : 1) : 0.001;
      groupRef.current.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        dt * 4.5
      );
      if (!reducedMotion && visible) {
        groupRef.current.position.y =
          (isOpen ? 1.25 : 1.75) + Math.sin(t * 1.1) * 0.08;
        groupRef.current.rotation.y = isOpen
          ? THREE.MathUtils.lerp(groupRef.current.rotation.y, 0, dt * 3)
          : Math.sin(t * 0.6) * 0.14;
        groupRef.current.rotation.x = isOpen
          ? THREE.MathUtils.lerp(groupRef.current.rotation.x, -0.08, dt * 3)
          : Math.cos(t * 0.5) * 0.06;
      }
    }

    // Flap folds smoothly upward and BACK behind the emerging card
    if (flapRef.current) {
      const targetRotX = isOpen ? 2.52 : 0;
      flapRef.current.rotation.x = THREE.MathUtils.lerp(
        flapRef.current.rotation.x,
        targetRotX,
        dt * 3.8
      );
      flapRef.current.position.z = THREE.MathUtils.lerp(
        flapRef.current.position.z,
        isOpen ? -0.055 : 0.05,
        dt * 3.8
      );
    }

    // 3D cardstock letter glides upward out of envelope
    if (cardRef.current) {
      const targetY = isOpen ? 0.95 : 0.02;
      const targetZ = isOpen ? 0.14 : -0.02;
      cardRef.current.position.y = THREE.MathUtils.lerp(
        cardRef.current.position.y,
        targetY,
        dt * 2.8
      );
      cardRef.current.position.z = THREE.MathUtils.lerp(
        cardRef.current.position.z,
        targetZ,
        dt * 2.8
      );
    }

    // Wax seal gently pulses to invite tapping, fades/scales when opened
    if (sealRef.current) {
      const s = isOpen
        ? 0.001
        : 1 + (reducedMotion ? 0 : Math.sin(t * 3.1) * 0.06);
      sealRef.current.scale.lerp(new THREE.Vector3(s, s, s), dt * 6);
    }
  });

  if (!visible) return null;

  return (
    <group
      ref={groupRef}
      position={[0, 1.75, 1.2]}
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
      {/* Back cream envelope shell */}
      <mesh position={[0, 0, -0.06]} castShadow>
        <boxGeometry args={[2.28, 1.48, 0.05]} />
        <meshStandardMaterial color="#f5e9da" roughness={0.78} />
      </mesh>
      {/* Lavender inner lining */}
      <mesh position={[0, 0, -0.03]}>
        <planeGeometry args={[2.16, 1.38]} />
        <meshStandardMaterial color="#d9cdf7" roughness={0.85} />
      </mesh>

      {/* Emerging 3D paper letter card */}
      <mesh ref={cardRef} position={[0, 0.02, -0.015]}>
        <boxGeometry args={[1.94, 1.26, 0.025]} />
        <meshStandardMaterial color="#fff9ef" roughness={0.72} />
      </mesh>

      {/* Front envelope pocket */}
      <mesh position={[0, -0.02, 0.03]} castShadow>
        <boxGeometry args={[2.28, 1.44, 0.04]} />
        <meshStandardMaterial color="#fdf3e7" roughness={0.74} />
      </mesh>
      {/* Subtle diagonal fold accent lines on the pocket face */}
      <mesh position={[-0.58, -0.26, 0.052]} rotation={[0, 0, -0.58]}>
        <boxGeometry args={[1.32, 0.012, 0.006]} />
        <meshStandardMaterial color="#e6d3c1" roughness={0.85} />
      </mesh>
      <mesh position={[0.58, -0.26, 0.052]} rotation={[0, 0, 0.58]}>
        <boxGeometry args={[1.32, 0.012, 0.006]} />
        <meshStandardMaterial color="#e6d3c1" roughness={0.85} />
      </mesh>

      {/* Hinged top triangular flap */}
      <group ref={flapRef} position={[0, 0.72, 0.05]}>
        <mesh geometry={flapGeo} castShadow>
          <meshStandardMaterial color="#f7e9d9" roughness={0.75} />
        </mesh>
      </group>

      {/* Powder-pink wax seal with golden 3D star */}
      <group ref={sealRef} position={[0, -0.04, 0.095]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.21, 0.23, 0.06, 20]} />
          <meshStandardMaterial
            color="#e89bb2"
            emissive="#f6c4d2"
            emissiveIntensity={0.28}
            roughness={0.34}
            metalness={0.08}
          />
        </mesh>
        <mesh geometry={starGeo} position={[0, 0, 0.04]}>
          <meshStandardMaterial
            color="#ffe59e"
            emissive="#ffd275"
            emissiveIntensity={0.95}
            roughness={0.32}
            metalness={0.25}
          />
        </mesh>
        <sprite scale={[0.92, 0.92, 1]} position={[0, 0, 0.12]}>
          <spriteMaterial
            map={glowTex}
            color="#ffe59e"
            transparent
            opacity={0.42}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      </group>

      {/* Subtle warm halo behind envelope */}
      <sprite scale={[4.4, 3.2, 1]} position={[0, 0, -0.5]}>
        <spriteMaterial
          map={glowTex}
          color="#c7b9f5"
          transparent
          opacity={0.22}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
    </group>
  );
}
