import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { SceneId } from '../../types/scene';

interface ResponsiveCameraProps {
  scene: SceneId;
  envelopeOpen: boolean;
  giftOpen: boolean;
  isPortrait: boolean;
  isTouch: boolean;
  reducedMotion: boolean;
}

interface CamPose {
  pos: [number, number, number];
  look: [number, number, number];
}

function getCameraPose(
  scene: SceneId,
  envelopeOpen: boolean,
  giftOpen: boolean,
  isPortrait: boolean
): CamPose {
  // Pull back gracefully on portrait phones so nothing clips horizontally
  const pull = isPortrait ? 1.38 : 1.0;

  switch (scene) {
    case 'arrival':
      return {
        pos: [0, isPortrait ? 2.4 : 2.35, isPortrait ? 13.5 * pull : 16.4],
        look: [0, isPortrait ? 0.4 : 1.15, 0],
      };
    case 'world':
      return {
        pos: [isPortrait ? 0.6 : 1.8, isPortrait ? 3.4 : 2.9, 8.1 * pull],
        look: [0, 0.75, 0],
      };
    case 'message':
      if (envelopeOpen) {
        return {
          pos: [0, isPortrait ? 2.3 : 2.1, isPortrait ? 7.6 : 5.4],
          look: [0, 1.85, 0.9],
        };
      }
      return {
        pos: [0, isPortrait ? 2.25 : 2.15, isPortrait ? 7.4 : 5.6],
        look: [0, 1.7, 0.85],
      };
    case 'wish':
      return {
        pos: [isPortrait ? 0.3 : 1.05, isPortrait ? 2.05 : 1.85, isPortrait ? 5.2 : 3.95],
        look: [0.0, 1.15, 0.65],
      };
    case 'newyear':
      return {
        pos: [0, isPortrait ? 2.9 : 2.5, isPortrait ? 12.6 : 9.4],
        look: [0, 2.35, -1.6],
      };
    case 'gift':
      if (giftOpen) {
        return {
          pos: [0, isPortrait ? 2.9 : 2.35, isPortrait ? 8.6 : 6.1],
          look: [0, 1.5, 0.6],
        };
      }
      return {
        pos: [isPortrait ? 0.25 : 0.6, isPortrait ? 2.55 : 2.25, isPortrait ? 7.2 : 5.1],
        look: [0, 1.35, 0.7],
      };
  }
}

export function ResponsiveCamera({
  scene,
  envelopeOpen,
  giftOpen,
  isPortrait,
  isTouch,
  reducedMotion,
}: ResponsiveCameraProps) {
  const { camera, size, gl } = useThree();
  const initialized = useRef(false);
  const targetPos = useRef(new THREE.Vector3(0, 2.2, 16));
  const targetLook = useRef(new THREE.Vector3(0, 0.4, 0));
  const currentLook = useRef(new THREE.Vector3(0, 0.4, 0));
  const pointerOffset = useRef({ x: 0, y: 0 });
  const dragOffset = useRef({ x: 0, y: 0 });
  const isDragging = useRef(false);
  const lastDrag = useRef({ x: 0, y: 0 });

  // Snap camera immediately on first frame so Arrival always opens cleanly framed
  useEffect(() => {
    if (!initialized.current) {
      const pose = getCameraPose(scene, envelopeOpen, giftOpen, isPortrait);
      camera.position.set(pose.pos[0], pose.pos[1], pose.pos[2]);
      currentLook.current.set(pose.look[0], pose.look[1], pose.look[2]);
      camera.lookAt(currentLook.current);
      initialized.current = true;
    }
  }, [camera, scene, envelopeOpen, giftOpen, isPortrait]);

  useEffect(() => {
    const dom = gl.domElement;

    const onPointerMove = (e: PointerEvent) => {
      if (!isTouch && !isDragging.current) {
        pointerOffset.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
        pointerOffset.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
      }
      if (isDragging.current) {
        const dx = (e.clientX - lastDrag.current.x) / Math.max(window.innerWidth, 320);
        const dy = (e.clientY - lastDrag.current.y) / Math.max(window.innerHeight, 320);
        dragOffset.current.x = THREE.MathUtils.clamp(dragOffset.current.x - dx * 3.8, -1.6, 1.6);
        dragOffset.current.y = THREE.MathUtils.clamp(dragOffset.current.y + dy * 2.2, -0.7, 0.9);
        lastDrag.current = { x: e.clientX, y: e.clientY };
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (scene === 'world' || scene === 'newyear' || scene === 'gift') {
        isDragging.current = true;
        lastDrag.current = { x: e.clientX, y: e.clientY };
      }
    };

    const onPointerUp = () => {
      isDragging.current = false;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    dom.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [gl, isTouch, scene]);

  // Gently reset drag offset when switching scenes
  useEffect(() => {
    dragOffset.current.x = 0;
    dragOffset.current.y = 0;
  }, [scene]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    const pose = getCameraPose(scene, envelopeOpen, giftOpen, isPortrait);

    const swayX = reducedMotion ? 0 : Math.sin(t * 0.3) * 0.14;
    const swayY = reducedMotion ? 0 : Math.cos(t * 0.24) * 0.08;
    const pX = isTouch || reducedMotion ? 0 : pointerOffset.current.x * 0.42;
    const pY = isTouch || reducedMotion ? 0 : -pointerOffset.current.y * 0.22;

    if (!isDragging.current) {
      dragOffset.current.x = THREE.MathUtils.lerp(dragOffset.current.x, 0, dt * 0.9);
      dragOffset.current.y = THREE.MathUtils.lerp(dragOffset.current.y, 0, dt * 0.9);
    }

    targetPos.current.set(
      pose.pos[0] + swayX + pX + dragOffset.current.x,
      pose.pos[1] + swayY + pY + dragOffset.current.y,
      pose.pos[2]
    );
    targetLook.current.set(pose.look[0], pose.look[1], pose.look[2]);

    const speed = reducedMotion ? 1.0 : Math.min(1, dt * 2.25);
    camera.position.lerp(targetPos.current, speed);
    currentLook.current.lerp(targetLook.current, speed);
    camera.lookAt(currentLook.current);

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = size.width < 640 ? 48 : 40;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, dt * 3);
        camera.updateProjectionMatrix();
      }
    }
  });

  return null;
}
