import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SceneId } from '../../types/scene';
import { SkyAndAtmosphere } from './SkyAndAtmosphere';
import { ParticleSystem } from './ParticleSystem';
import { ResponsiveCamera } from './ResponsiveCamera';
import { BirthdayIsland } from './BirthdayIsland';
import { BirthdayCake } from './BirthdayCake';
import { FloatingEnvelope } from './FloatingEnvelope';
import { NewYearScene } from './NewYearScene';
import { GiftReveal } from './GiftReveal';

export interface SceneManagerProps {
  scene: SceneId;
  isMobile: boolean;
  isTouch: boolean;
  isPortrait: boolean;
  reducedMotion: boolean;
  dpr: [number, number];
  envelopeOpen: boolean;
  candlesLit: boolean;
  wishMade: boolean;
  midnightProgress: number;
  giftOpen: boolean;
  arrivalBurstKey: number;
  onCreatureTap: () => void;
  onOpenEnvelope: () => void;
  onBlowCandles: () => void;
  onFireworkBurst: () => void;
  onOpenGift: () => void;
  onWebGLContextLost: () => void;
}

function DynamicLighting({
  scene,
  candlesLit,
  wishMade,
  midnightProgress,
}: {
  scene: SceneId;
  candlesLit: boolean;
  wishMade: boolean;
  midnightProgress: number;
}) {
  const keyRef = useRef<THREE.DirectionalLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const warmColor = useMemoColor('#ffe8c4');
  const duskColor = useMemoColor('#f8c7da');

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (keyRef.current) {
      let targetIntensity = 1.45;
      if (scene === 'wish' && !wishMade) targetIntensity = 0.72;
      else if (scene === 'wish' && wishMade) targetIntensity = 1.15;
      else if (scene === 'newyear') targetIntensity = 1.2 + midnightProgress * 0.75;
      else if (scene === 'gift') targetIntensity = 1.6;
      keyRef.current.intensity = THREE.MathUtils.lerp(
        keyRef.current.intensity,
        targetIntensity,
        dt * 2
      );
      keyRef.current.color.lerp(
        scene === 'newyear' && midnightProgress > 0.65 ? duskColor : warmColor,
        dt * 1.5
      );
    }

    if (hemiRef.current) {
      let targetHemi = 0.85;
      if (scene === 'wish' && !wishMade) targetHemi = 0.42;
      else if (scene === 'newyear') targetHemi = 0.75 + midnightProgress * 0.55;
      hemiRef.current.intensity = THREE.MathUtils.lerp(
        hemiRef.current.intensity,
        targetHemi,
        dt * 2
      );
    }
  });

  // Reference candlesLit softly so lint stays happy
  void candlesLit;

  return (
    <>
      <ambientLight intensity={0.28} color="#d8d2f5" />
      <hemisphereLight
        ref={hemiRef}
        args={['#dfd7ff', '#6a5275', 0.85]}
      />
      <directionalLight
        ref={keyRef}
        position={[5.5, 8.2, 6.2]}
        intensity={1.45}
        color="#ffe8c4"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={22}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.0005}
      />
      <directionalLight
        position={[-6, 3.5, -5]}
        intensity={0.72}
        color="#c7b9f5"
      />
      <directionalLight
        position={[0, -5, 4]}
        intensity={0.35}
        color="#f6c4d2"
      />
    </>
  );
}

function useMemoColor(hex: string): THREE.Color {
  const ref = useRef<THREE.Color | null>(null);
  if (!ref.current) ref.current = new THREE.Color(hex);
  return ref.current;
}

export function SceneManager(props: SceneManagerProps) {
  const {
    scene,
    isMobile,
    isTouch,
    isPortrait,
    reducedMotion,
    dpr,
    envelopeOpen,
    candlesLit,
    wishMade,
    midnightProgress,
    giftOpen,
    arrivalBurstKey,
    onCreatureTap,
    onOpenEnvelope,
    onBlowCandles,
    onFireworkBurst,
    onOpenGift,
    onWebGLContextLost,
  } = props;

  const islandGlowBoost =
    scene === 'newyear'
      ? 0.2 + midnightProgress * 0.9
      : scene === 'gift'
      ? 0.75
      : wishMade && scene === 'wish'
      ? 0.45
      : 0.1;

  return (
    <div className="fixed inset-0 h-full w-full touch-none">
      <Canvas
        shadows={isMobile ? false : 'percentage'}
        dpr={dpr}
        camera={{
          position: [0, isPortrait ? 2.4 : 2.35, isPortrait ? 18.6 : 16.4],
          fov: isPortrait ? 48 : 40,
          near: 0.1,
          far: 120,
        }}
        gl={{
          antialias: true,
          alpha: false,
          preserveDrawingBuffer: false,
          powerPreference: 'default',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          const handleLost = (e: Event) => {
            e.preventDefault();
            onWebGLContextLost();
          };
          canvas.addEventListener('webglcontextlost', handleLost, false);
        }}
      >
        <color attach="background" args={['#0b1026']} />
        <fog attach="fog" args={['#1d2148', 18, 56]} />

        <Suspense fallback={null}>
          <DynamicLighting
            scene={scene}
            candlesLit={candlesLit}
            wishMade={wishMade}
            midnightProgress={midnightProgress}
          />

          <SkyAndAtmosphere
            scene={scene}
            midnightProgress={midnightProgress}
            wishMade={wishMade}
            reducedMotion={reducedMotion}
            isMobile={isMobile}
          />

          <ParticleSystem
            scene={scene}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            wishMade={wishMade}
            midnightProgress={midnightProgress}
            arrivalBurstKey={arrivalBurstKey}
          />

          <ResponsiveCamera
            scene={scene}
            envelopeOpen={envelopeOpen}
            giftOpen={giftOpen}
            isPortrait={isPortrait}
            isTouch={isTouch}
            reducedMotion={reducedMotion}
          />

          <BirthdayIsland
            glowBoost={islandGlowBoost}
            reducedMotion={reducedMotion}
            isMobile={isMobile}
            onCreatureTap={onCreatureTap}
          >
            <BirthdayCake
              visible={scene !== 'gift'}
              candlesLit={candlesLit}
              isInteractive={scene === 'wish'}
              reducedMotion={reducedMotion}
              onBlowCandles={onBlowCandles}
            />
          </BirthdayIsland>

          <FloatingEnvelope
            visible={scene === 'message'}
            isOpen={envelopeOpen}
            reducedMotion={reducedMotion}
            onOpen={onOpenEnvelope}
          />

          <NewYearScene
            visible={scene === 'newyear'}
            midnightProgress={midnightProgress}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            onFireworkBurst={onFireworkBurst}
          />

          <GiftReveal
            visible={scene === 'gift'}
            isOpen={giftOpen}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            onOpen={onOpenGift}
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
