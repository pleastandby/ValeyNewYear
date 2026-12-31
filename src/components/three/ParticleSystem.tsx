import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SceneId } from '../../types/scene';
import { getGlowTexture, getSoftDotTexture } from './utils/glowTexture';

interface ParticleSystemProps {
  scene: SceneId;
  isMobile: boolean;
  reducedMotion: boolean;
  wishMade: boolean;
  midnightProgress: number;
  arrivalBurstKey: number;
}

export function ParticleSystem({
  scene,
  isMobile,
  reducedMotion,
  wishMade,
  midnightProgress,
  arrivalBurstKey,
}: ParticleSystemProps) {
  const starPointsRef = useRef<THREE.Points>(null);
  const firefliesRef = useRef<THREE.Points>(null);
  const wishDustRef = useRef<THREE.Points>(null);
  const confettiRef = useRef<THREE.InstancedMesh>(null);
  const burstRef = useRef<THREE.Points>(null);
  const burstTimeRef = useRef(0);
  const lastBurstKeyRef = useRef(arrivalBurstKey);

  const dotTex = useMemo(() => getSoftDotTexture(), []);
  const glowTex = useMemo(() => getGlowTexture(), []);

  // Multi-tint distant stars
  const starCount = isMobile ? 420 : 880;
  const starData = useMemo(() => {
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color('#fff9ee'),
      new THREE.Color('#ffe59e'),
      new THREE.Color('#d8ceff'),
      new THREE.Color('#f8d5e1'),
    ];
    for (let i = 0; i < starCount; i += 1) {
      const r = 18 + Math.random() * 34;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi) * 0.8 + 2;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const col = palette[i % palette.length];
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }
    return { positions, colors };
  }, [starCount]);

  // Warm ambient fireflies orbiting the island
  const fireflyCount = isMobile ? 36 : 72;
  const fireflyData = useMemo(() => {
    const positions = new Float32Array(fireflyCount * 3);
    const base = new Float32Array(fireflyCount * 3);
    const phases = new Float32Array(fireflyCount);
    for (let i = 0; i < fireflyCount; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 2.1 + Math.random() * 5.2;
      const y = -1.2 + Math.random() * 5.0;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      base[i * 3] = x;
      base[i * 3 + 1] = y;
      base[i * 3 + 2] = z;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      phases[i] = Math.random() * Math.PI * 2;
    }
    return { positions, base, phases };
  }, [fireflyCount]);

  // Upward golden wish stardust when the candles are blown out
  const wishCount = isMobile ? 55 : 110;
  const wishData = useMemo(() => {
    const positions = new Float32Array(wishCount * 3);
    const speeds = new Float32Array(wishCount);
    const offsets = new Float32Array(wishCount);
    for (let i = 0; i < wishCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 1.4;
      positions[i * 3 + 1] = 1.1 + Math.random() * 4.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 1.4 + 0.55;
      speeds[i] = 0.55 + Math.random() * 1.1;
      offsets[i] = Math.random() * Math.PI * 2;
    }
    return { positions, speeds, offsets };
  }, [wishCount]);

  // Arrival star-scatter burst
  const burstCount = isMobile ? 50 : 95;
  const burstData = useMemo(() => {
    const positions = new Float32Array(burstCount * 3);
    const velocities = new Float32Array(burstCount * 3);
    for (let i = 0; i < burstCount; i += 1) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 2.6 + Math.random() * 5.8;
      velocities[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      velocities[i * 3 + 1] = Math.cos(phi) * speed * 0.7;
      velocities[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0.5;
      positions[i * 3 + 2] = 0;
    }
    return { positions, velocities };
  }, [burstCount]);

  // Delicate falling confetti ribbons for Midnight & Gift celebration
  const confettiCount = isMobile ? 60 : 120;
  const confettiMeta = useMemo(() => {
    const items = [];
    const palette = ['#ffe59e', '#f6c4d2', '#c7b9f5', '#f9cfb0', '#fdf7ee'];
    for (let i = 0; i < confettiCount; i += 1) {
      items.push({
        x: (Math.random() - 0.5) * 14,
        y: Math.random() * 11,
        z: (Math.random() - 0.5) * 9 - 1,
        speed: 0.75 + Math.random() * 0.85,
        rotSpeed: (Math.random() - 0.5) * 2.5,
        sway: Math.random() * Math.PI * 2,
        color: new THREE.Color(palette[i % palette.length]),
      });
    }
    return items;
  }, [confettiCount]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const confettiColorsApplied = useRef(false);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    if (starPointsRef.current && !reducedMotion) {
      starPointsRef.current.rotation.y = t * 0.008;
      starPointsRef.current.rotation.x = Math.sin(t * 0.04) * 0.015;
    }

    if (firefliesRef.current && !reducedMotion) {
      const posAttr = firefliesRef.current.geometry.attributes
        .position as THREE.BufferAttribute;
      for (let i = 0; i < fireflyCount; i += 1) {
        const ph = fireflyData.phases[i];
        posAttr.setXYZ(
          i,
          fireflyData.base[i * 3] + Math.sin(t * 0.45 + ph) * 0.35,
          fireflyData.base[i * 3 + 1] + Math.sin(t * 0.7 + ph * 1.3) * 0.28,
          fireflyData.base[i * 3 + 2] + Math.cos(t * 0.42 + ph) * 0.35
        );
      }
      posAttr.needsUpdate = true;
    }

    // Trigger arrival scatter burst when button clicked
    if (arrivalBurstKey !== lastBurstKeyRef.current) {
      lastBurstKeyRef.current = arrivalBurstKey;
      burstTimeRef.current = 0.001;
    }
    if (burstRef.current && burstTimeRef.current > 0) {
      burstTimeRef.current += dt;
      const bt = burstTimeRef.current;
      const posAttr = burstRef.current.geometry.attributes
        .position as THREE.BufferAttribute;
      for (let i = 0; i < burstCount; i += 1) {
        posAttr.setXYZ(
          i,
          burstData.velocities[i * 3] * bt * 0.85,
          0.5 + burstData.velocities[i * 3 + 1] * bt * 0.85,
          burstData.velocities[i * 3 + 2] * bt * 0.85
        );
      }
      posAttr.needsUpdate = true;
      const mat = burstRef.current.material as THREE.PointsMaterial;
      mat.opacity = Math.max(0, 1 - bt / 2.2);
      if (bt > 2.3) burstTimeRef.current = 0;
    }

    // Upward wish sparkles when candles are blown out
    if (wishDustRef.current) {
      const active = (scene === 'wish' && wishMade) || (scene === 'newyear' && midnightProgress > 0.2);
      wishDustRef.current.visible = active;
      if (active && !reducedMotion) {
        const posAttr = wishDustRef.current.geometry.attributes
          .position as THREE.BufferAttribute;
        for (let i = 0; i < wishCount; i += 1) {
          let y = posAttr.getY(i) + wishData.speeds[i] * dt;
          let x = posAttr.getX(i) + Math.sin(t * 1.4 + wishData.offsets[i]) * dt * 0.35;
          if (y > 6.8) {
            y = 1.0 + Math.random() * 0.4;
            x = (Math.random() - 0.5) * 1.3;
          }
          posAttr.setXY(i, x, y);
        }
        posAttr.needsUpdate = true;
      }
    }

    // Falling confetti after midnight
    if (confettiRef.current) {
      const showConfetti =
        (scene === 'newyear' && midnightProgress > 0.72) || scene === 'gift';
      confettiRef.current.visible = showConfetti;
      if (showConfetti) {
        if (!confettiColorsApplied.current) {
          confettiMeta.forEach((c, i) => {
            confettiRef.current?.setColorAt(i, c.color);
          });
          if (confettiRef.current.instanceColor) {
            confettiRef.current.instanceColor.needsUpdate = true;
          }
          confettiColorsApplied.current = true;
        }
        for (let i = 0; i < confettiCount; i += 1) {
          const item = confettiMeta[i];
          if (!reducedMotion) {
            item.y -= item.speed * dt;
            if (item.y < -3.5) item.y = 8.0 + Math.random() * 2.5;
          }
          dummy.position.set(
            item.x + Math.sin(t * 1.2 + item.sway) * 0.35,
            item.y,
            item.z
          );
          dummy.rotation.set(
            t * item.rotSpeed + item.sway,
            t * item.rotSpeed * 0.6,
            item.sway
          );
          dummy.scale.set(0.08, 0.14, 0.02);
          dummy.updateMatrix();
          confettiRef.current.setMatrixAt(i, dummy.matrix);
        }
        confettiRef.current.instanceMatrix.needsUpdate = true;
      }
    }
  });

  const starSize = wishMade || midnightProgress > 0.5 ? 0.38 : 0.28;

  return (
    <group>
      {/* Distant Twinkling Stars */}
      <points ref={starPointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={starCount}
            array={starData.positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={starCount}
            array={starData.colors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={isMobile ? starSize * 1.2 : starSize}
          map={dotTex}
          vertexColors
          transparent
          opacity={scene === 'wish' && wishMade ? 1 : 0.88}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Warm Golden Fireflies */}
      <points ref={firefliesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={fireflyCount}
            array={fireflyData.positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={isMobile ? 0.34 : 0.26}
          color="#ffe6a4"
          map={glowTex}
          transparent
          opacity={0.78}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Wish Stardust Rising */}
      <points ref={wishDustRef} visible={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={wishCount}
            array={wishData.positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.28}
          color="#fff1b8"
          map={glowTex}
          transparent
          opacity={0.92}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Arrival Star Scatter Burst */}
      <points ref={burstRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={burstCount}
            array={burstData.positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.42}
          color="#fff2cb"
          map={glowTex}
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Celebration Confetti Ribbons */}
      <instancedMesh
        ref={confettiRef}
        args={[undefined, undefined, confettiCount]}
        visible={false}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial side={THREE.DoubleSide} transparent opacity={0.9} />
      </instancedMesh>
    </group>
  );
}
