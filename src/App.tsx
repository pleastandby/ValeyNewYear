import {
  Component,
  ReactNode,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { audioController } from './audio/AudioController';
import { CursorSparkle } from './components/ui/CursorSparkle';
import { UIOverlay } from './components/ui/UIOverlay';
import { WebGLFallback } from './components/ui/WebGLFallback';
import { useDeviceProfile } from './hooks/useDeviceProfile';
import { SCENE_ORDER, SceneId } from './types/scene';

const SceneManager = lazy(() =>
  import('./components/three/SceneManager').then((m) => ({
    default: m.SceneManager,
  }))
);

class SceneErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export default function App() {
  const device = useDeviceProfile();

  const [scene, setScene] = useState<SceneId>('arrival');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [volume, setVolume] = useState(audioController.getVolume());
  const [webglLost, setWebglLost] = useState(false);

  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [candlesLit, setCandlesLit] = useState(true);
  const [wishMade, setWishMade] = useState(false);
  const [midnightProgress, setMidnightProgress] = useState(0);
  const [newYearLineIndex, setNewYearLineIndex] = useState(0);
  const [giftOpen, setGiftOpen] = useState(false);
  const [arrivalBurstKey, setArrivalBurstKey] = useState(0);

  const midnightTimerRef = useRef<number | null>(null);
  const midnightChimedRef = useRef(false);

  const clearMidnightTimers = useCallback(() => {
    if (midnightTimerRef.current !== null) {
      window.cancelAnimationFrame(midnightTimerRef.current);
      midnightTimerRef.current = null;
    }
  }, []);

  // Simulated midnight progression in Scene 05 (works at any hour she visits!)
  useEffect(() => {
    clearMidnightTimers();
    if (scene !== 'newyear') return;

    setMidnightProgress(0);
    setNewYearLineIndex(0);
    midnightChimedRef.current = false;

    const lineTimer1 = window.setTimeout(() => setNewYearLineIndex(1), 2200);
    const lineTimer2 = window.setTimeout(() => setNewYearLineIndex(2), 4800);

    const start = performance.now();
    const totalMs = device.reducedMotion ? 1600 : 7800;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / totalMs);
      setMidnightProgress(p);
      if (p >= 0.94 && !midnightChimedRef.current) {
        midnightChimedRef.current = true;
        audioController.playMidnightChime();
      }
      if (p < 1) {
        midnightTimerRef.current = window.requestAnimationFrame(tick);
      }
    };
    midnightTimerRef.current = window.requestAnimationFrame(tick);

    return () => {
      window.clearTimeout(lineTimer1);
      window.clearTimeout(lineTimer2);
      clearMidnightTimers();
    };
  }, [scene, device.reducedMotion, clearMidnightTimers]);

  // Keyboard navigation (Enter/ArrowRight advances gently)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      const idx = SCENE_ORDER.findIndex((s) => s.id === scene);
      if (e.key === 'ArrowRight' && idx < SCENE_ORDER.length - 1) {
        setScene(SCENE_ORDER[idx + 1].id);
        audioController.playTransition();
      } else if (e.key === 'ArrowLeft' && idx > 0) {
        setScene(SCENE_ORDER[idx - 1].id);
        audioController.playTransition();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [scene]);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      void audioController.setEnabled(next);
      return next;
    });
  }, []);

  const handleVolumeChange = useCallback((v: number) => {
    setVolume(v);
    audioController.setVolume(v);
  }, []);

  const handleEnterUniverse = useCallback(() => {
    setArrivalBurstKey((k) => k + 1);
    audioController.playTransition();
    setScene('world');
  }, []);

  const handleSelectScene = useCallback((id: SceneId) => {
    audioController.playTransition();
    setScene(id);
  }, []);

  const handlePrevScene = useCallback(() => {
    const idx = SCENE_ORDER.findIndex((s) => s.id === scene);
    if (idx > 0) {
      audioController.playTransition();
      setScene(SCENE_ORDER[idx - 1].id);
    }
  }, [scene]);

  const handleNextScene = useCallback(() => {
    const idx = SCENE_ORDER.findIndex((s) => s.id === scene);
    if (idx < SCENE_ORDER.length - 1) {
      audioController.playTransition();
      setScene(SCENE_ORDER[idx + 1].id);
    }
  }, [scene]);

  const handleOpenEnvelope = useCallback(() => {
    if (!envelopeOpen) {
      setEnvelopeOpen(true);
      audioController.playPaperOpen();
    }
  }, [envelopeOpen]);

  const handleMakeWish = useCallback(() => {
    if (candlesLit) {
      setCandlesLit(false);
      setWishMade(true);
      audioController.playBlowOut();
    }
  }, [candlesLit]);

  const handleTriggerMidnight = useCallback(() => {
    clearMidnightTimers();
    setMidnightProgress(1);
    setNewYearLineIndex(2);
    if (!midnightChimedRef.current) {
      midnightChimedRef.current = true;
      audioController.playMidnightChime();
    }
  }, [clearMidnightTimers]);

  const handleOpenGift = useCallback(() => {
    if (!giftOpen) {
      setGiftOpen(true);
      audioController.playGiftOpen();
    }
  }, [giftOpen]);

  const handleReplay = useCallback(() => {
    clearMidnightTimers();
    setEnvelopeOpen(false);
    setCandlesLit(true);
    setWishMade(false);
    setMidnightProgress(0);
    setNewYearLineIndex(0);
    setGiftOpen(false);
    setArrivalBurstKey((k) => k + 1);
    audioController.playTransition();
    setScene('arrival');
  }, [clearMidnightTimers]);

  const fallbackNode = (
    <WebGLFallback
      scene={scene}
      midnightProgress={midnightProgress}
      giftOpen={giftOpen}
      wishMade={wishMade}
    />
  );

  const canUseWebGL = device.webglSupported && !webglLost;

  return (
    <div className="relative h-full w-full overflow-hidden bg-midnight-deep">
      {canUseWebGL ? (
        <SceneErrorBoundary fallback={fallbackNode}>
          <Suspense fallback={fallbackNode}>
            <SceneManager
              scene={scene}
              isMobile={device.isMobile}
              isTouch={device.isTouch}
              isPortrait={device.isPortrait}
              reducedMotion={device.reducedMotion}
              dpr={device.dpr}
              envelopeOpen={envelopeOpen}
              candlesLit={candlesLit}
              wishMade={wishMade}
              midnightProgress={midnightProgress}
              giftOpen={giftOpen}
              arrivalBurstKey={arrivalBurstKey}
              onCreatureTap={() => audioController.playSparkle()}
              onOpenEnvelope={handleOpenEnvelope}
              onBlowCandles={handleMakeWish}
              onFireworkBurst={() => audioController.playFireworkPop()}
              onOpenGift={handleOpenGift}
              onWebGLContextLost={() => setWebglLost(true)}
            />
          </Suspense>
        </SceneErrorBoundary>
      ) : (
        fallbackNode
      )}

      {/* Subtle desktop-only sparkle cursor trail */}
      <CursorSparkle enabled={!device.isTouch && !device.reducedMotion} />

      <UIOverlay
        scene={scene}
        isTouch={device.isTouch}
        soundEnabled={soundEnabled}
        volume={volume}
        envelopeOpen={envelopeOpen}
        wishMade={wishMade}
        midnightProgress={midnightProgress}
        newYearLineIndex={newYearLineIndex}
        giftOpen={giftOpen}
        onToggleSound={handleToggleSound}
        onVolumeChange={handleVolumeChange}
        onEnterUniverse={handleEnterUniverse}
        onSelectScene={handleSelectScene}
        onPrevScene={handlePrevScene}
        onNextScene={handleNextScene}
        onOpenEnvelope={handleOpenEnvelope}
        onMakeWish={handleMakeWish}
        onTriggerMidnight={handleTriggerMidnight}
        onOpenGift={handleOpenGift}
        onReplay={handleReplay}
      />
    </div>
  );
}
