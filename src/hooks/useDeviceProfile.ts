import { useEffect, useState } from 'react';

export interface DeviceProfile {
  isMobile: boolean;
  isTouch: boolean;
  isPortrait: boolean;
  reducedMotion: boolean;
  webglSupported: boolean;
  dpr: [number, number];
}

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function useDeviceProfile(): DeviceProfile {
  const [profile, setProfile] = useState<DeviceProfile>(() => {
    if (typeof window === 'undefined') {
      return {
        isMobile: false,
        isTouch: false,
        isPortrait: false,
        reducedMotion: false,
        webglSupported: true,
        dpr: [1, 2],
      };
    }
    const w = window.innerWidth;
    const h = window.innerHeight;
    const isMobile = w < 768;
    const isTouch =
      window.matchMedia?.('(pointer: coarse)').matches ||
      'ontouchstart' in window;
    const reducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    return {
      isMobile,
      isTouch,
      isPortrait: h > w,
      reducedMotion,
      webglSupported: detectWebGL(),
      dpr: isMobile ? [1, 1.5] : [1, 2],
    };
  });

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const isMobile = w < 768;
      const isTouch =
        window.matchMedia?.('(pointer: coarse)').matches ||
        'ontouchstart' in window;
      const reducedMotion =
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      setProfile((prev) => ({
        ...prev,
        isMobile,
        isTouch,
        isPortrait: h > w,
        reducedMotion,
        dpr: isMobile ? [1, 1.5] : [1, 2],
      }));
    };

    const motionMq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    window.addEventListener('resize', update, { passive: true });
    motionMq?.addEventListener?.('change', update);
    return () => {
      window.removeEventListener('resize', update);
      motionMq?.removeEventListener?.('change', update);
    };
  }, []);

  return profile;
}
