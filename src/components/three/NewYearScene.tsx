import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createStarGeometry, getGlowTexture } from './utils/glowTexture';

interface NewYearSceneProps {
  visible: boolean;
  midnightProgress: number;
  isMobile: boolean;
  reducedMotion: boolean;
  onFireworkBurst?: () => void;
}

interface BurstState {
  origin: THREE.Vector3;
  color: THREE.Color;
  age: number;
  duration: number;
  delay: number;
  dirs: Float32Array;
  speeds: Float32Array;
}

function createHappyNewYearTexture(): THREE.CanvasTexture {
  const width = 1024;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, width, height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Soft outer gold aura
    ctx.shadowColor = 'rgba(255, 222, 138, 0.9)';
    ctx.shadowBlur = 32;

    const grad = ctx.createLinearGradient(160, 0, width - 160, 0);
    grad.addColorStop(0, '#fdf2d8');
    grad.addColorStop(0.5, '#ffe59e');
    grad.addColorStop(1, '#f8d2df');

    ctx.fillStyle = grad;
    ctx.font = '600 84px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('HAPPY NEW YEAR', width / 2, height / 2 - 8);

    // Delicate underline flourish with tiny star
    ctx.shadowBlur = 14;
    ctx.strokeStyle = 'rgba(255, 232, 175, 0.75)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(width / 2 - 220, height / 2 + 52);
    ctx.lineTo(width / 2 - 26, height / 2 + 52);
    ctx.moveTo(width / 2 + 26, height / 2 + 52);
    ctx.lineTo(width / 2 + 220, height / 2 + 52);
    ctx.stroke();

    ctx.fillStyle = '#ffe59e';
    ctx.font = '400 28px Georgia, serif';
    ctx.fillText('✦', width / 2, height / 2 + 53);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function FireworkBurst({
  burst,
  count,
  glowTex,
  active,
  onReset,
}: {
  burst: BurstState;
  count: number;
  glowTex: THREE.CanvasTexture;
  active: boolean;
  onReset: () => void;
}) {
  const pointsRef = useRef<THREE.Points>(null);
  const flashRef = useRef<THREE.Sprite>(null);
  const startedRef = useRef(false);

  const positions = useMemo(() => new Float32Array(count * 3), [count]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!active) {
      burst.age = -burst.delay;
      startedRef.current = false;
      if (pointsRef.current) pointsRef.current.visible = false;
      if (flashRef.current) flashRef.current.visible = false;
      return;
    }

    burst.age += dt;
    if (burst.age < 0) {
      if (pointsRef.current) pointsRef.current.visible = false;
      if (flashRef.current) flashRef.current.visible = false;
      return;
    }

    if (!startedRef.current) {
      startedRef.current = true;
      onReset();
    }

    if (burst.age > burst.duration) {
      burst.age = -0.6 - Math.random() * 1.4;
      startedRef.current = false;
      return;
    }

    const p = burst.age / burst.duration;
    const ease = 1 - Math.pow(1 - p, 2.3);
    const gravity = p * p * 1.15;

    if (pointsRef.current) {
      pointsRef.current.visible = true;
      const attr = pointsRef.current.geometry.attributes
        .position as THREE.BufferAttribute;
      for (let i = 0; i < count; i += 1) {
        const speed = burst.speeds[i];
        attr.setXYZ(
          i,
          burst.origin.x + burst.dirs[i * 3] * speed * ease,
          burst.origin.y + burst.dirs[i * 3 + 1] * speed * ease - gravity,
          burst.origin.z + burst.dirs[i * 3 + 2] * speed * ease
        );
      }
      attr.needsUpdate = true;
      const mat = pointsRef.current.material as THREE.PointsMaterial;
      mat.opacity = Math.max(0, (1 - p) * 0.95);
    }

    if (flashRef.current) {
      flashRef.current.visible = p < 0.35;
      const fp = p / 0.35;
      const scale = 0.6 + fp * 4.2;
      flashRef.current.scale.set(scale, scale, 1);
      (flashRef.current.material as THREE.SpriteMaterial).opacity =
        Math.max(0, (1 - fp) * 0.65);
    }
  });

  return (
    <group>
      <points ref={pointsRef} visible={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={count}
            array={positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.34}
          color={burst.color}
          map={glowTex}
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
      <sprite ref={flashRef} position={burst.origin} visible={false}>
        <spriteMaterial
          map={glowTex}
          color={burst.color}
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
    </group>
  );
}

export function NewYearScene({
  visible,
  midnightProgress,
  isMobile,
  reducedMotion,
  onFireworkBurst,
}: NewYearSceneProps) {
  const clockGroupRef = useRef<THREE.Group>(null);
  const minuteHandRef = useRef<THREE.Group>(null);
  const hourHandRef = useRef<THREE.Group>(null);
  const bannerRef = useRef<THREE.Mesh>(null);
  const burstAudioCooldown = useRef(0);

  const glowTex = useMemo(() => getGlowTexture(), []);
  const starGeo = useMemo(() => createStarGeometry(0.18, 0.085, 0.05), []);
  const bannerTex = useMemo(() => createHappyNewYearTexture(), []);

  useEffect(() => {
    let active = true;
    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts.ready.then(() => {
        if (!active) return;
        const fresh = createHappyNewYearTexture();
        if (bannerRef.current) {
          const mat = bannerRef.current.material as THREE.MeshBasicMaterial;
          const old = mat.map;
          mat.map = fresh;
          mat.needsUpdate = true;
          old?.dispose();
        }
      });
    }
    return () => {
      active = false;
      bannerTex.dispose();
    };
  }, [bannerTex]);

  const burstCount = isMobile ? 42 : 72;
  const bursts = useMemo<BurstState[]>(() => {
    const configs = [
      { pos: [-4.6, 5.2, -5.8], col: '#ffe59e', delay: 0.05 },
      { pos: [4.8, 5.6, -6.4], col: '#f6c4d2', delay: 0.55 },
      { pos: [0.3, 6.9, -7.2], col: '#d8cbff', delay: 1.15 },
      { pos: [-3.2, 6.8, -8.2], col: '#f9cfb0', delay: 1.85 },
      { pos: [3.6, 4.4, -5.5], col: '#fff1b8', delay: 2.3 },
    ];
    const used = isMobile ? configs.slice(0, 4) : configs;

    return used.map((cfg) => {
      const dirs = new Float32Array(burstCount * 3);
      const speeds = new Float32Array(burstCount);
      for (let i = 0; i < burstCount; i += 1) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        dirs[i * 3] = Math.sin(phi) * Math.cos(theta);
        dirs[i * 3 + 1] = Math.cos(phi);
        dirs[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * 0.6;
        speeds[i] = 1.4 + Math.random() * 1.9;
      }
      return {
        origin: new THREE.Vector3(cfg.pos[0], cfg.pos[1], cfg.pos[2]),
        color: new THREE.Color(cfg.col),
        age: -cfg.delay,
        duration: 2.5 + Math.random() * 0.6,
        delay: cfg.delay,
        dirs,
        speeds,
      };
    });
  }, [burstCount, isMobile]);

  const hourMarks = useMemo(
    () => Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2),
    []
  );

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    if (burstAudioCooldown.current > 0) burstAudioCooldown.current -= dt;

    if (clockGroupRef.current) {
      const s = visible ? (midnightProgress > 0.85 ? 0.94 : 1.0) : 0.001;
      clockGroupRef.current.scale.lerp(new THREE.Vector3(s, s, s), dt * 3.5);
      if (!reducedMotion && visible) {
        clockGroupRef.current.position.y =
          (midnightProgress > 0.8 ? 4.15 : 3.55) + Math.sin(t * 0.7) * 0.09;
      }
    }

    // Sweep hands from 11:55 to 12:00 smoothly with midnightProgress
    const eased = THREE.MathUtils.smoothstep(midnightProgress, 0, 0.92);
    if (minuteHandRef.current) {
      // From ~+30° (11:55, clockwise negative in z) to 0° (12:00)
      minuteHandRef.current.rotation.z = THREE.MathUtils.lerp(
        Math.PI / 6,
        0,
        eased
      );
    }
    if (hourHandRef.current) {
      hourHandRef.current.rotation.z = THREE.MathUtils.lerp(
        Math.PI / 36,
        0,
        eased
      );
    }

    // Luminous "HAPPY NEW YEAR" floating 3D banner at midnight
    if (bannerRef.current) {
      const mat = bannerRef.current.material as THREE.MeshBasicMaterial;
      const targetOpacity =
        visible && midnightProgress > 0.78
          ? Math.min(1, (midnightProgress - 0.78) / 0.22)
          : 0;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity, dt * 4);
      bannerRef.current.visible = mat.opacity > 0.02;
      if (!reducedMotion) {
        bannerRef.current.position.y = 2.05 + Math.sin(t * 1.1) * 0.07;
      }
    }
  });

  const handleBurstReset = () => {
    if (onFireworkBurst && burstAudioCooldown.current <= 0) {
      burstAudioCooldown.current = 0.8;
      onFireworkBurst();
    }
  };

  const showFireworks = visible && midnightProgress >= 0.86;

  return (
    <group>
      {/* Celestial Floating Midnight Clock */}
      <group
        ref={clockGroupRef}
        position={[0, 3.55, -2.55]}
        scale={0.001}
        visible={visible}
      >
        {/* Outer rose-gold halo rim */}
        <mesh>
          <torusGeometry args={[1.56, 0.09, 16, 48]} />
          <meshStandardMaterial
            color="#ffe0a3"
            emissive="#ffca6d"
            emissiveIntensity={0.45 + midnightProgress * 0.65}
            metalness={0.45}
            roughness={0.28}
          />
        </mesh>
        {/* Delicate lavender outer decorative ring */}
        <mesh>
          <torusGeometry args={[1.76, 0.028, 10, 48]} />
          <meshStandardMaterial
            color="#dcd2f7"
            emissive="#c7b9f5"
            emissiveIntensity={0.45 + midnightProgress * 0.5}
          />
        </mesh>

        {/* Cream porcelain clock face body (rotated to face camera) */}
        <mesh position={[0, 0, -0.05]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.5, 1.5, 0.14, 48]} />
          <meshStandardMaterial
            color="#fdf7ee"
            emissive="#f6e3cb"
            emissiveIntensity={0.22 + midnightProgress * 0.25}
            roughness={0.42}
          />
        </mesh>

        {/* Rotate face cylinder to face camera */}
        <mesh position={[0, 0, 0.04]}>
          <circleGeometry args={[1.48, 48]} />
          <meshStandardMaterial
            color="#fff9f0"
            emissive="#ffecc4"
            emissiveIntensity={0.18 + midnightProgress * 0.2}
            roughness={0.4}
          />
        </mesh>

        {/* 12 Hour ticks */}
        {hourMarks.map((angle, i) => {
          const isMajor = i % 3 === 0;
          const r = 1.24;
          return (
            <mesh
              key={i}
              position={[Math.sin(angle) * r, Math.cos(angle) * r, 0.06]}
              rotation={[0, 0, -angle]}
            >
              <boxGeometry
                args={[isMajor ? 0.075 : 0.042, isMajor ? 0.22 : 0.12, 0.03]}
              />
              <meshStandardMaterial
                color={i === 0 ? '#e89bb2' : '#85709e'}
                emissive={i === 0 ? '#f6c4d2' : '#ffe59e'}
                emissiveIntensity={i === 0 ? 0.65 + midnightProgress : 0.12}
                roughness={0.4}
              />
            </mesh>
          );
        })}

        {/* Minute hand */}
        <group ref={minuteHandRef} position={[0, 0, 0.085]}>
          <mesh position={[0, 0.46, 0]}>
            <boxGeometry args={[0.055, 0.98, 0.03]} />
            <meshStandardMaterial
              color="#433457"
              emissive="#ffe59e"
              emissiveIntensity={0.15 + midnightProgress * 0.45}
              roughness={0.35}
            />
          </mesh>
        </group>

        {/* Hour hand */}
        <group ref={hourHandRef} position={[0, 0, 0.095]}>
          <mesh position={[0, 0.3, 0]}>
            <boxGeometry args={[0.078, 0.66, 0.03]} />
            <meshStandardMaterial
              color="#c8869a"
              emissive="#f6c4d2"
              emissiveIntensity={0.25 + midnightProgress * 0.45}
              roughness={0.35}
            />
          </mesh>
        </group>

        {/* Center star cap */}
        <mesh geometry={starGeo} position={[0, 0, 0.12]}>
          <meshStandardMaterial
            color="#ffe59e"
            emissive="#ffd275"
            emissiveIntensity={0.95}
            roughness={0.3}
          />
        </mesh>

        {/* Soft clock backlight halo */}
        <sprite scale={[5.8, 5.8, 1]} position={[0, 0, -0.4]}>
          <spriteMaterial
            map={glowTex}
            color={midnightProgress > 0.7 ? '#ffe59e' : '#c7b9f5'}
            transparent
            opacity={0.28 + midnightProgress * 0.35}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      </group>

      {/* Glowing 3D "HAPPY NEW YEAR" Sky Typography */}
      <mesh
        ref={bannerRef}
        position={[0, 2.05, -0.6]}
        visible={false}
        scale={isMobile ? [4.5, 1.12, 1] : [6.4, 1.6, 1]}
      >
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={bannerTex}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>

      {/* Delicate Pastel Fireworks */}
      {bursts.map((burst, idx) => (
        <FireworkBurst
          key={idx}
          burst={burst}
          count={burstCount}
          glowTex={glowTex}
          active={showFireworks}
          onReset={handleBurstReset}
        />
      ))}
    </group>
  );
}
