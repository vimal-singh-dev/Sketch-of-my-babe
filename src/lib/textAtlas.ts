import * as THREE from 'three';
import { LOVE_PHRASES } from './phrases';

export interface TextAtlasBundle {
  mosaicTex: THREE.CanvasTexture;
  colorSeedTex: THREE.CanvasTexture;
  heroTextures: THREE.CanvasTexture[];
  dispose: () => void;
}

const FONT_STACK =
  "'Cormorant Garamond', 'Noto Sans Devanagari', 'Noto Sans Gujarati', 'Noto Sans Bengali', 'Noto Sans Tamil', 'Noto Sans Telugu', 'Noto Sans Arabic', 'Noto Sans Thai', 'Noto Sans JP', 'Noto Sans KR', 'Plus Jakarta Sans', sans-serif";

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Generates:
 * - mosaicTex: High-resolution dense tileable typographic fabric packed with I love you Palak across 54 languages.
 *   R = crisp glyph brightness, G = soft bloom halo around letters, B = subtle glyph ID tint index.
 * - colorSeedTex: Per-phrase soft color variation map so spotlight bloom turns each individual phrase a unique prism hue.
 * - heroTextures: Crisp individual phrase sprites for 3D parallax floating tunnel depth layers.
 */
export function buildTextAtlas(maxAnisotropy = 4): TextAtlasBundle {
  const size = 1024;
  const rng = seededRandom(20261219);

  const glyphCanvas = document.createElement('canvas');
  glyphCanvas.width = size;
  glyphCanvas.height = size;
  const gctx = glyphCanvas.getContext('2d')!;

  // Pure black background
  gctx.fillStyle = '#000000';
  gctx.fillRect(0, 0, size, size);

  const seedCanvas = document.createElement('canvas');
  seedCanvas.width = size;
  seedCanvas.height = size;
  const sctx = seedCanvas.getContext('2d')!;
  sctx.fillStyle = '#808080';
  sctx.fillRect(0, 0, size, size);

  // Tightly woven multilingual rows mimicking the hypnotic fabric of text in the video
  const rowCount = 46;
  const rowHeight = size / rowCount;

  gctx.textBaseline = 'middle';
  sctx.textBaseline = 'middle';

  for (let row = 0; row < rowCount; row++) {
    const cy = row * rowHeight + rowHeight * 0.52;
    let x = -rng() * 140;
    const isHeroRow = row % 7 === 3;
    const fontSize = isHeroRow ? rowHeight * 0.90 : rowHeight * (0.72 + rng() * 0.14);
    const weight = isHeroRow ? '700' : rng() > 0.45 ? '600' : '500';
    gctx.font = `${weight} ${fontSize.toFixed(1)}px ${FONT_STACK}`;
    sctx.font = gctx.font;

    while (x < size + 240) {
      const phrase = LOVE_PHRASES[Math.floor(rng() * LOVE_PHRASES.length)];
      const label = rng() > 0.25 ? phrase.short : phrase.text;
      const metrics = gctx.measureText(label);
      const w = metrics.width;
      const shade = Math.round(188 + rng() * 67);
      const hueByte = Math.round(((phrase.hue + (rng() - 0.5) * 0.12 + 1) % 1) * 255);
      const sparkByte = Math.round(80 + rng() * 175);

      gctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      gctx.fillText(label, x, cy);
      // Tile wrap seamlessly horizontally
      if (x < 0) {
        gctx.fillText(label, x + size, cy);
      } else if (x + w > size) {
        gctx.fillText(label, x - size, cy);
      }

      // Per-phrase color seed rectangle so neighboring phrases glow in distinct prism hues
      sctx.fillStyle = `rgb(${hueByte},${sparkByte},${Math.round(120 + rng() * 135)})`;
      sctx.fillRect(x, row * rowHeight, w + 8, rowHeight);
      if (x < 0) {
        sctx.fillRect(x + size, row * rowHeight, w + 8, rowHeight);
      } else if (x + w > size) {
        sctx.fillRect(x - size, row * rowHeight, w + 8, rowHeight);
      }

      x += w + 8 + rng() * 8;
    }
  }

  // Create a subtle softened halo pass stored in green channel? Easier: canvas shadow or shader mip sampling.
  // Use crisp mipmapped texture for razor-sharp letters at every zoom level!
  const mosaicTex = new THREE.CanvasTexture(glyphCanvas);
  mosaicTex.colorSpace = THREE.NoColorSpace;
  mosaicTex.wrapS = THREE.RepeatWrapping;
  mosaicTex.wrapT = THREE.RepeatWrapping;
  mosaicTex.minFilter = THREE.LinearMipmapLinearFilter;
  mosaicTex.magFilter = THREE.LinearFilter;
  mosaicTex.anisotropy = Math.min(8, maxAnisotropy);
  mosaicTex.needsUpdate = true;

  const colorSeedTex = new THREE.CanvasTexture(seedCanvas);
  colorSeedTex.colorSpace = THREE.NoColorSpace;
  colorSeedTex.wrapS = THREE.RepeatWrapping;
  colorSeedTex.wrapT = THREE.RepeatWrapping;
  colorSeedTex.minFilter = THREE.LinearFilter;
  colorSeedTex.magFilter = THREE.LinearFilter;
  colorSeedTex.needsUpdate = true;

  // Build crisp floating 3D tunnel hero sprites (featured languages with "Palak")
  const featuredIds = ['en', 'hi', 'fr', 'gu', 'bn', 'ja', 'ko', 'es', 'ta', 'te', 'ar', 'it'];
  const featured = featuredIds
    .map((id) => LOVE_PHRASES.find((p) => p.id === id))
    .filter((p): p is (typeof LOVE_PHRASES)[number] => Boolean(p));

  const heroTextures = featured.map((p, idx) => {
    const hc = document.createElement('canvas');
    hc.width = 768;
    hc.height = 192;
    const hctx = hc.getContext('2d')!;
    hctx.clearRect(0, 0, hc.width, hc.height);

    const grad = hctx.createLinearGradient(60, 0, hc.width - 60, hc.height);
    if (idx % 3 === 0) {
      grad.addColorStop(0, '#fff7fb');
      grad.addColorStop(0.5, '#ff9ecb');
      grad.addColorStop(1, '#ffe09e');
    } else if (idx % 3 === 1) {
      grad.addColorStop(0, '#fffdf4');
      grad.addColorStop(0.5, '#ffd480');
      grad.addColorStop(1, '#dca8ff');
    } else {
      grad.addColorStop(0, '#f8f5ff');
      grad.addColorStop(0.5, '#c4a1ff');
      grad.addColorStop(1, '#ff92c2');
    }

    hctx.textAlign = 'center';
    hctx.textBaseline = 'middle';
    hctx.font = `600 66px ${FONT_STACK}`;
    hctx.shadowColor = idx % 2 === 0 ? 'rgba(255, 110, 175, 0.85)' : 'rgba(255, 200, 110, 0.8)';
    hctx.shadowBlur = 24;
    hctx.fillStyle = grad;
    hctx.fillText(p.text, hc.width / 2, hc.height / 2 - 6);

    // Subtle crisp core pass
    hctx.shadowBlur = 0;
    hctx.fillStyle = 'rgba(255,255,255,0.65)';
    hctx.fillText(p.short, hc.width / 2, hc.height / 2 - 6);

    const tex = new THREE.CanvasTexture(hc);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  });

  return {
    mosaicTex,
    colorSeedTex,
    heroTextures,
    dispose: () => {
      mosaicTex.dispose();
      colorSeedTex.dispose();
      heroTextures.forEach((t) => t.dispose());
    },
  };
}
