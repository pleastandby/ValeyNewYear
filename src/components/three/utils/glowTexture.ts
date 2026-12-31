import * as THREE from 'three';

let cachedGlowTexture: THREE.CanvasTexture | null = null;
let cachedSoftDotTexture: THREE.CanvasTexture | null = null;

/**
 * Generates a soft radial glow texture for additive sprites (fireflies, halos, fireworks).
 */
export function getGlowTexture(): THREE.CanvasTexture {
  if (cachedGlowTexture) return cachedGlowTexture;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.18, 'rgba(255, 248, 224, 0.85)');
    grad.addColorStop(0.45, 'rgba(224, 206, 255, 0.28)');
    grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cachedGlowTexture = tex;
  return tex;
}

/**
 * Generates a crisp soft-edge circular dot for stars and dust.
 */
export function getSoftDotTexture(): THREE.CanvasTexture {
  if (cachedSoftDotTexture) return cachedSoftDotTexture;
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0.0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.4, 'rgba(255,255,255,0.75)');
    grad.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  cachedSoftDotTexture = tex;
  return tex;
}

/**
 * Builds a classic 5-point puffy star ExtrudeGeometry for wax seals, ornaments, and toppers.
 */
export function createStarGeometry(
  outerRadius = 0.22,
  innerRadius = 0.1,
  depth = 0.05
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const points = 5;
  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.45,
    bevelSize: outerRadius * 0.08,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.center();
  return geo;
}

/**
 * Creates a rounded clay-friendly heart-free crescent moon ExtrudeGeometry.
 */
export function createCrescentGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const outerR = 1.05;
  const innerR = 0.84;
  const offset = 0.42;

  shape.absarc(0, 0, outerR, 0.42, Math.PI * 2 - 0.42, false);
  const startInnerY = -Math.sin(0.42) * outerR;
  const startInnerX = Math.cos(0.42) * outerR;
  const angleEnd = Math.atan2(startInnerY, startInnerX - offset);
  const angleStart = Math.atan2(-startInnerY, startInnerX - offset);
  shape.absarc(offset, 0, innerR, angleEnd, angleStart, true);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.08,
    bevelSegments: 4,
    curveSegments: 24,
  });
  geo.center();
  return geo;
}
