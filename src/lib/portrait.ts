import * as THREE from 'three';

export interface PortraitTextures {
  portraitTex: THREE.CanvasTexture;
  depthTex: THREE.CanvasTexture;
  aspect: number;
  dispose: () => void;
}

const PHOTO_URL = '/assets/aistudio/1791718730869_02a76471.jpg';

function createFallbackPortraitCanvas(width: number, height: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#08060c';
  ctx.fillRect(0, 0, width, height);
  const g = ctx.createRadialGradient(width * 0.5, height * 0.42, width * 0.04, width * 0.5, height * 0.44, width * 0.52);
  g.addColorStop(0, '#f2f2f2');
  g.addColorStop(0.45, '#8a8a8a');
  g.addColorStop(0.75, '#2b2b2b');
  g.addColorStop(1, '#08060c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);
  return c;
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = url;
  });
}

/**
 * Processes Palak's portrait into:
 * - portraitTex (RGB packed): R = contrast-sculpted luminance, G = fine sketch edges, B = soft vignette mask
 * - depthTex (RGB): smooth 3D relief depth map for real vertex displacement
 * Cleanly crops out the tiny blue chain stickers in the bottom-right margin.
 */
export async function buildPortraitTextures(maxAnisotropy = 4): Promise<PortraitTextures> {
  const W = 720;
  const H = 1040;
  const aspect = W / H;

  let sourceCanvas: HTMLCanvasElement;
  try {
    const img = await loadImage(PHOTO_URL);
    sourceCanvas = document.createElement('canvas');
    sourceCanvas.width = W;
    sourceCanvas.height = H;
    const sctx = sourceCanvas.getContext('2d', { willReadFrequently: true })!;

    // Crop slightly from bottom & right to exclude the tiny blue chain stickers
    // while keeping Palak's face, smile, hand, flowing hair, and circular pendant centered.
    const cropX = img.naturalWidth * 0.0;
    const cropY = img.naturalHeight * 0.015;
    const cropW = img.naturalWidth * 0.90;
    const cropH = img.naturalHeight * 0.875;

    // Fit nicely into W x H (cover)
    const srcAspect = cropW / cropH;
    const dstAspect = W / H;
    let dx = 0;
    let dy = 0;
    let dw = W;
    let dh = H;
    if (srcAspect > dstAspect) {
      dw = H * srcAspect;
      dx = (W - dw) * 0.42;
    } else {
      dh = W / srcAspect;
      dy = (H - dh) * 0.22;
    }
    sctx.fillStyle = '#08060c';
    sctx.fillRect(0, 0, W, H);
    sctx.drawImage(img, cropX, cropY, cropW, cropH, dx, dy, dw, dh);
  } catch {
    sourceCanvas = createFallbackPortraitCanvas(W, H);
  }

  const sctx = sourceCanvas.getContext('2d', { willReadFrequently: true })!;
  const imgData = sctx.getImageData(0, 0, W, H);
  const src = imgData.data;

  // Step 1: Extract grayscale luminance with subtle gamma sculpting
  const lum = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const r = src[i * 4];
    const g = src[i * 4 + 1];
    const b = src[i * 4 + 2];
    lum[i] = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  }

  // Step 2: Fast box-blur pass for unsharp mask + smooth 3D relief depth
  const blur1 = new Float32Array(W * H);
  const rad1 = 4;
  for (let y = 0; y < H; y++) {
    let acc = 0;
    const row = y * W;
    for (let x = -rad1; x <= rad1; x++) {
      acc += lum[row + Math.max(0, Math.min(W - 1, x))];
    }
    for (let x = 0; x < W; x++) {
      blur1[row + x] = acc / (rad1 * 2 + 1);
      const xOut = Math.max(0, x - rad1);
      const xIn = Math.min(W - 1, x + rad1 + 1);
      acc += lum[row + xIn] - lum[row + xOut];
    }
  }
  const blur2 = new Float32Array(W * H);
  for (let x = 0; x < W; x++) {
    let acc = 0;
    for (let y = -rad1; y <= rad1; y++) {
      acc += blur1[Math.max(0, Math.min(H - 1, y)) * W + x];
    }
    for (let y = 0; y < H; y++) {
      blur2[y * W + x] = acc / (rad1 * 2 + 1);
      const yOut = Math.max(0, y - rad1);
      const yIn = Math.min(H - 1, y + rad1 + 1);
      acc += blur1[yIn * W + x] - blur1[yOut * W + x];
    }
  }

  // Wider blur for gentle 3D facial dome depth
  const depthH = new Float32Array(W * H);
  const rad2 = 16;
  for (let y = 0; y < H; y++) {
    let acc = 0;
    const row = y * W;
    for (let x = -rad2; x <= rad2; x++) {
      acc += blur2[row + Math.max(0, Math.min(W - 1, x))];
    }
    for (let x = 0; x < W; x++) {
      depthH[row + x] = acc / (rad2 * 2 + 1);
      const xOut = Math.max(0, x - rad2);
      const xIn = Math.min(W - 1, x + rad2 + 1);
      acc += blur2[row + xIn] - blur2[row + xOut];
    }
  }
  const depthV = new Float32Array(W * H);
  for (let x = 0; x < W; x++) {
    let acc = 0;
    for (let y = -rad2; y <= rad2; y++) {
      acc += depthH[Math.max(0, Math.min(H - 1, y)) * W + x];
    }
    for (let y = 0; y < H; y++) {
      depthV[y * W + x] = acc / (rad2 * 2 + 1);
      const yOut = Math.max(0, y - rad2);
      const yIn = Math.min(H - 1, y + rad2 + 1);
      acc += depthH[yIn * W + x] - depthH[yOut * W + x];
    }
  }

  // Step 3: Build packed portrait texture (R=enhanced luminance, G=Sobel sketch edge, B=vignette)
  const packedCanvas = document.createElement('canvas');
  packedCanvas.width = W;
  packedCanvas.height = H;
  const pctx = packedCanvas.getContext('2d')!;
  const pImg = pctx.createImageData(W, H);
  const pData = pImg.data;

  const depthCanvas = document.createElement('canvas');
  depthCanvas.width = W;
  depthCanvas.height = H;
  const dctx = depthCanvas.getContext('2d')!;
  const dImg = dctx.createImageData(W, H);
  const dData = dImg.data;

  for (let y = 0; y < H; y++) {
    const ny = y / (H - 1);
    for (let x = 0; x < W; x++) {
      const nx = x / (W - 1);
      const i = y * W + x;

      // Local contrast unsharp boost so eyes, teeth, eyelashes, hair strands, & pendant pop clearly
      const detail = lum[i] - blur2[i];
      let enhanced = lum[i] + detail * 1.45;
      // Rich moody S-curve matching the high-contrast monochrome portrait aesthetic of the video
      enhanced = Math.max(0, Math.min(1, enhanced));
      enhanced = Math.pow(enhanced, 1.18);
      // Slight soft lift in mid-shadows so hair strands remain woven with readable faint phrases
      const sCurve = enhanced * enhanced * (3 - 2 * enhanced);
      const finalLum = Math.max(0, Math.min(1, sCurve * 0.94 + enhanced * 0.14));

      // Sobel sketch contour edge extraction
      const xm = Math.max(0, x - 1);
      const xp = Math.min(W - 1, x + 1);
      const ym = Math.max(0, y - 1);
      const yp = Math.min(H - 1, y + 1);
      const tl = lum[ym * W + xm];
      const t = lum[ym * W + x];
      const tr = lum[ym * W + xp];
      const l = lum[y * W + xm];
      const r = lum[y * W + xp];
      const bl = lum[yp * W + xm];
      const b = lum[yp * W + x];
      const br = lum[yp * W + xp];
      const gx = -tl - 2 * l - bl + tr + 2 * r + br;
      const gy = -tl - 2 * t - tr + bl + 2 * b + br;
      const edge = Math.min(1, Math.sqrt(gx * gx + gy * gy) * 1.85);

      // Soft portrait vignette keeping the upper wall/corners moody so Palak glows out of darkness
      const dx = (nx - 0.48) / 0.54;
      const dy = (ny - 0.44) / 0.58;
      const radDist = Math.sqrt(dx * dx + dy * dy);
      const vignette = 1.0 - Math.max(0, Math.min(1, (radDist - 0.58) / 0.56));
      const softVig = vignette * vignette * (3 - 2 * vignette);

      // Gentle dim for ultra-bright upper-right/top-left wall corners so hair & face are unmistakable hero
      const topCornerFade = Math.max(0, Math.min(1, 1.0 - Math.max(0, 0.22 - ny) * 1.8));
      const vigFinal = 0.26 + 0.74 * softVig * (0.45 + 0.55 * topCornerFade);

      // Sculpted 3D dome depth combining smooth luminance + subtle face protrusion
      const dome = Math.max(0, 1.0 - ((nx - 0.48) ** 2 / 0.22 + (ny - 0.40) ** 2 / 0.28));
      const relief = Math.max(0, Math.min(1, depthV[i] * 0.62 + dome * 0.48 + edge * 0.08));

      const pIdx = i * 4;
      pData[pIdx] = Math.round(finalLum * 255);
      pData[pIdx + 1] = Math.round(edge * 255);
      pData[pIdx + 2] = Math.round(vigFinal * 255);
      pData[pIdx + 3] = 255;

      const dVal = Math.round(relief * 255);
      dData[pIdx] = dVal;
      dData[pIdx + 1] = Math.round(Math.min(1, edge * 1.2) * 255);
      dData[pIdx + 2] = dVal;
      dData[pIdx + 3] = 255;
    }
  }

  pctx.putImageData(pImg, 0, 0);
  dctx.putImageData(dImg, 0, 0);

  const portraitTex = new THREE.CanvasTexture(packedCanvas);
  portraitTex.colorSpace = THREE.NoColorSpace;
  portraitTex.minFilter = THREE.LinearMipmapLinearFilter;
  portraitTex.magFilter = THREE.LinearFilter;
  portraitTex.anisotropy = Math.min(8, maxAnisotropy);
  portraitTex.needsUpdate = true;

  const depthTex = new THREE.CanvasTexture(depthCanvas);
  depthTex.colorSpace = THREE.NoColorSpace;
  depthTex.minFilter = THREE.LinearFilter;
  depthTex.magFilter = THREE.LinearFilter;
  depthTex.needsUpdate = true;

  return {
    portraitTex,
    depthTex,
    aspect,
    dispose: () => {
      portraitTex.dispose();
      depthTex.dispose();
    },
  };
}
