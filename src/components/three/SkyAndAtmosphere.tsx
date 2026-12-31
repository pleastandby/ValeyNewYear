import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SceneId } from '../../types/scene';
import { createCrescentGeometry, getGlowTexture } from './utils/glowTexture';

interface SkyAndAtmosphereProps {
  scene: SceneId;
  midnightProgress: number;
  wishMade: boolean;
  reducedMotion: boolean;
  isMobile: boolean;
}

const SKY_VERTEX = /* glsl */ `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAGMENT = /* glsl */ `
  uniform vec3 uTopColor;
  uniform vec3 uMidColor;
  uniform vec3 uBottomColor;
  uniform vec3 uAccentColor;
  uniform float uTime;
  uniform float uGlowStrength;
  varying vec3 vWorldPosition;

  void main() {
    vec3 dir = normalize(vWorldPosition);
    float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);

    vec3 col = mix(uBottomColor, uMidColor, smoothstep(0.18, 0.56, h));
    col = mix(col, uTopColor, smoothstep(0.48, 0.96, h));

    // Soft dreamy aurora / nebula band along the horizon (GLSL-safe, zero NaN pow)
    float wave = sin(dir.x * 2.4 + uTime * 0.12) * 0.06 + cos(dir.z * 1.9 - uTime * 0.09) * 0.05;
    float d = (h - 0.45 + wave) * 4.2;
    float band = exp(-(d * d));
    col += uAccentColor * band * uGlowStrength;

    // Gentle warm moon/horizon glow pocket
    float hg = max(0.0, 1.0 - abs(dir.y - 0.08));
    float horizonGlow = hg * hg * hg * hg * hg * 0.18 * uGlowStrength;
    col += uAccentColor * horizonGlow;

    gl_FragColor = vec4(col, 1.0);
  }
`;

interface CloudConfig {
  pos: [number, number, number];
  scale: number;
  speed: number;
  phase: number;
  tint: string;
}

function PuffyCloud({
  config,
  reducedMotion,
}: {
  config: CloudConfig;
  reducedMotion: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current || reducedMotion) return;
    const t = clock.getElapsedTime();
    ref.current.position.x =
      config.pos[0] + Math.sin(t * config.speed + config.phase) * 0.95;
    ref.current.position.y =
      config.pos[1] + Math.cos(t * config.speed * 0.8 + config.phase) * 0.18;
  });

  return (
    <group ref={ref} position={config.pos} scale={config.scale}>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.78, 16, 14]} />
        <meshStandardMaterial
          color={config.tint}
          roughness={0.94}
          metalness={0}
          emissive="#c7b9f5"
          emissiveIntensity={0.08}
        />
      </mesh>
      <mesh position={[-0.68, -0.14, 0.05]}>
        <sphereGeometry args={[0.56, 14, 12]} />
        <meshStandardMaterial
          color={config.tint}
          roughness={0.95}
          emissive="#c7b9f5"
          emissiveIntensity={0.06}
        />
      </mesh>
      <mesh position={[0.66, -0.16, -0.06]}>
        <sphereGeometry args={[0.58, 14, 12]} />
        <meshStandardMaterial
          color={config.tint}
          roughness={0.95}
          emissive="#f6c4d2"
          emissiveIntensity={0.06}
        />
      </mesh>
      <mesh position={[0.22, 0.34, 0.12]}>
        <sphereGeometry args={[0.48, 14, 12]} />
        <meshStandardMaterial
          color="#fdf7ee"
          roughness={0.92}
          emissive="#ffe59e"
          emissiveIntensity={0.05}
        />
      </mesh>
      <mesh position={[-0.28, 0.22, -0.12]}>
        <sphereGeometry args={[0.42, 12, 10]} />
        <meshStandardMaterial color={config.tint} roughness={0.95} />
      </mesh>
    </group>
  );
}

export function SkyAndAtmosphere({
  scene,
  midnightProgress,
  wishMade,
  reducedMotion,
  isMobile,
}: SkyAndAtmosphereProps) {
  const skyMatRef = useRef<THREE.ShaderMaterial>(null);
  const moonRef = useRef<THREE.Group>(null);

  const glowTexture = useMemo(() => getGlowTexture(), []);
  const moonGeo = useMemo(() => createCrescentGeometry(), []);

  const uniforms = useMemo(
    () => ({
      uTopColor: { value: new THREE.Color('#0c1330') },
      uMidColor: { value: new THREE.Color('#1d2452') },
      uBottomColor: { value: new THREE.Color('#3a3269') },
      uAccentColor: { value: new THREE.Color('#c7b9f5') },
      uTime: { value: 0 },
      uGlowStrength: { value: 0.22 },
    }),
    []
  );

  // Target palette objects to avoid per-frame allocations
  const targets = useMemo(
    () => ({
      top: new THREE.Color(),
      mid: new THREE.Color(),
      bottom: new THREE.Color(),
      accent: new THREE.Color(),
    }),
    []
  );

  const clouds = useMemo<CloudConfig[]>(() => {
    const base: CloudConfig[] = [
      { pos: [-7.4, -2.0, -9.5], scale: 1.55, speed: 0.14, phase: 0.2, tint: '#dfd7f2' },
      { pos: [7.8, -1.5, -10.5], scale: 1.75, speed: 0.11, phase: 1.8, tint: '#e6d8ee' },
      { pos: [-5.5, 4.6, -13.0], scale: 1.3, speed: 0.09, phase: 3.1, tint: '#d4cde8' },
      { pos: [5.6, 4.2, -12.2], scale: 1.15, speed: 0.13, phase: 4.5, tint: '#eadce8' },
      { pos: [0.5, -4.4, -8.5], scale: 1.9, speed: 0.08, phase: 2.3, tint: '#d2c9e6' },
      { pos: [-10.5, 1.5, -14.0], scale: 1.4, speed: 0.1, phase: 5.0, tint: '#c9c1e0' },
      { pos: [11.2, 2.2, -14.5], scale: 1.5, speed: 0.1, phase: 0.9, tint: '#d9cee8' },
    ];
    return isMobile ? base.slice(0, 5) : base;
  }, [isMobile]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    if (skyMatRef.current) {
      const u = skyMatRef.current.uniforms;
      u.uTime.value = clock.getElapsedTime();

      let targetGlow = 0.24;
      if (scene === 'arrival') {
        targets.top.set('#090e26');
        targets.mid.set('#18214b');
        targets.bottom.set('#372e64');
        targets.accent.set('#b9a7f0');
        targetGlow = 0.24;
      } else if (scene === 'world' || scene === 'message') {
        targets.top.set('#0f1638');
        targets.mid.set('#262c63');
        targets.bottom.set('#564175');
        targets.accent.set('#e8b8d0');
        targetGlow = 0.28;
      } else if (scene === 'wish') {
        if (wishMade) {
          targets.top.set('#0e1536');
          targets.mid.set('#2b2964');
          targets.bottom.set('#5d4177');
          targets.accent.set('#ffe59e');
          targetGlow = 0.36;
        } else {
          targets.top.set('#090d22');
          targets.mid.set('#151a3d');
          targets.bottom.set('#322952');
          targets.accent.set('#f6c4d2');
          targetGlow = 0.18;
        }
      } else if (scene === 'newyear') {
        // Blend from midnight navy into dreamy lavender, pink & soft gold
        const p = midnightProgress;
        targets.top.set('#0d1230').lerp(new THREE.Color('#282059'), p);
        targets.mid.set('#222454').lerp(new THREE.Color('#7b5fa3'), p);
        targets.bottom.set('#463569').lerp(new THREE.Color('#f0aec3'), p);
        targets.accent.set('#c7b9f5').lerp(new THREE.Color('#ffe29c'), p);
        targetGlow = 0.24 + p * 0.48;
      } else {
        // gift scene — warm celebratory dusk
        targets.top.set('#1c1b47');
        targets.mid.set('#4c3d7b');
        targets.bottom.set('#c98fa8');
        targets.accent.set('#ffe0a3');
        targetGlow = 0.42;
      }

      const lerpFactor = Math.min(1, dt * 1.4);
      (u.uTopColor.value as THREE.Color).lerp(targets.top, lerpFactor);
      (u.uMidColor.value as THREE.Color).lerp(targets.mid, lerpFactor);
      (u.uBottomColor.value as THREE.Color).lerp(targets.bottom, lerpFactor);
      (u.uAccentColor.value as THREE.Color).lerp(targets.accent, lerpFactor);
      u.uGlowStrength.value = THREE.MathUtils.lerp(
        u.uGlowStrength.value,
        targetGlow,
        lerpFactor
      );
    }

    if (moonRef.current && !reducedMotion) {
      const t = clock.getElapsedTime();
      moonRef.current.rotation.z = 0.36 + Math.sin(t * 0.35) * 0.04;
      moonRef.current.position.y = 5.4 + Math.sin(t * 0.4) * 0.14;
    }
  });

  return (
    <group>
      {/* Gradient Sky Dome */}
      <mesh scale={65}>
        <sphereGeometry args={[1, 32, 24]} />
        <shaderMaterial
          ref={skyMatRef}
          vertexShader={SKY_VERTEX}
          fragmentShader={SKY_FRAGMENT}
          uniforms={uniforms}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Soft Crescent Moon */}
      <group
        ref={moonRef}
        position={[isMobile ? 2.6 : 7.6, 5.4, -12.5]}
        rotation={[0.08, -0.22, 0.36]}
        scale={isMobile ? 0.92 : 1.12}
      >
        <mesh geometry={moonGeo}>
          <meshStandardMaterial
            color="#fff2cb"
            emissive="#ffe29a"
            emissiveIntensity={0.85}
            roughness={0.45}
            metalness={0.05}
          />
        </mesh>
        <sprite scale={[7.2, 7.2, 1]} position={[-0.15, 0, -0.2]}>
          <spriteMaterial
            map={glowTexture}
            color="#ffe5a3"
            transparent
            opacity={0.34}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      </group>

      {/* Puffy Pastel Clouds */}
      {clouds.map((c, idx) => (
        <PuffyCloud key={idx} config={c} reducedMotion={reducedMotion} />
      ))}
    </group>
  );
}
