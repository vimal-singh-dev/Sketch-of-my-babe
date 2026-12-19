import React, { useRef, useState } from 'react';
import { X } from 'lucide-react';
import { LovePhrase, PaletteTheme } from '../lib/phrases';

export interface FloatingPhraseItem {
  uid: number;
  phrase: LovePhrase;
  x: number; // viewport px
  y: number; // viewport px
  rotation: number; // deg
  scale: number;
  pinned: boolean;
  fading?: boolean;
  createdAt: number;
}

interface FloatingPhrasesLayerProps {
  items: FloatingPhraseItem[];
  palette: PaletteTheme;
  onMoveItem: (uid: number, x: number, y: number) => void;
  onPinItem: (uid: number) => void;
  onRemoveItem: (uid: number) => void;
  onDragPulse: (clientX: number, clientY: number) => void;
}

const GLITTER_STARS = [
  { left: '8%', top: '12%', size: 11, delay: '0s', dur: '1.7s' },
  { left: '92%', top: '18%', size: 13, delay: '0.45s', dur: '2.0s' },
  { left: '16%', top: '86%', size: 9, delay: '0.8s', dur: '1.5s' },
  { left: '86%', top: '82%', size: 10, delay: '0.25s', dur: '1.9s' },
  { left: '52%', top: '-12%', size: 12, delay: '0.6s', dur: '2.1s' },
];

function GlitterStar({
  left,
  top,
  size,
  delay,
  dur,
}: {
  left: string;
  top: string;
  size: number;
  delay: string;
  dur: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      className="phrase-glitter-star pointer-events-none absolute"
      style={
        {
          left,
          top,
          '--twinkle-delay': delay,
          '--twinkle-dur': dur,
          filter: 'drop-shadow(0 0 6px rgba(255, 244, 214, 0.95))',
        } as React.CSSProperties
      }
    >
      <path
        d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z"
        fill="#fffaf0"
      />
    </svg>
  );
}

export function FloatingPhrasesLayer({
  items,
  palette,
  onMoveItem,
  onPinItem,
  onRemoveItem,
  onDragPulse,
}: FloatingPhrasesLayerProps) {
  const [draggingId, setDraggingId] = useState<number | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const dragOffsetRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const lastTapRef = useRef<{ uid: number; t: number }>({ uid: -1, t: 0 });

  const clampPos = (x: number, y: number) => {
    const padX = 76;
    const padTop = 64;
    const padBottom = 104;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 400;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    return {
      x: Math.max(padX, Math.min(vw - padX, x)),
      y: Math.max(padTop, Math.min(vh - padBottom, y)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>, item: FloatingPhraseItem) => {
    e.stopPropagation();
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);

    // Double-tap a pinned phrase to gently dismiss it
    const now = performance.now();
    if (item.pinned && lastTapRef.current.uid === item.uid && now - lastTapRef.current.t < 290) {
      onRemoveItem(item.uid);
      return;
    }
    lastTapRef.current = { uid: item.uid, t: now };

    setDraggingId(item.uid);
    setSelectedId(item.uid);
    onPinItem(item.uid);
    dragOffsetRef.current = {
      dx: e.clientX - item.x,
      dy: e.clientY - item.y,
    };
    onDragPulse(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>, item: FloatingPhraseItem) => {
    if (draggingId !== item.uid) return;
    e.stopPropagation();
    const next = clampPos(
      e.clientX - dragOffsetRef.current.dx,
      e.clientY - dragOffsetRef.current.dy
    );
    onMoveItem(item.uid, next.x, next.y);
    onDragPulse(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>, item: FloatingPhraseItem) => {
    if (draggingId === item.uid) {
      e.stopPropagation();
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer already released
      }
      setDraggingId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-20 pointer-events-none overflow-hidden"
      aria-live="polite"
    >
      {items.map((item) => {
        const isDragging = draggingId === item.uid;
        const isSelected = selectedId === item.uid || isDragging;
        const rot = isDragging ? 0 : item.rotation;
        const scale = isDragging ? item.scale * 1.14 : item.scale;

        return (
          <div
            key={item.uid}
            role="button"
            tabIndex={0}
            aria-label={`${item.phrase.lang}: ${item.phrase.text}. Drag to move across screen.`}
            onPointerDown={(e) => handlePointerDown(e, item)}
            onPointerMove={(e) => handlePointerMove(e, item)}
            onPointerUp={(e) => handlePointerUp(e, item)}
            onPointerCancel={(e) => handlePointerUp(e, item)}
            onKeyDown={(e) => {
              if (e.key === 'Delete' || e.key === 'Backspace') {
                onRemoveItem(item.uid);
              }
            }}
            className={`pointer-events-auto absolute touch-none cursor-grab active:cursor-grabbing select-none ${
              item.fading && !isDragging && !item.pinned ? 'phrase-fading' : ''
            }`}
            style={{
              left: `${item.x}px`,
              top: `${item.y}px`,
              transform: `translate(-50%, -50%) scale(${scale}) rotate(${rot}deg)`,
              zIndex: isDragging ? 45 : item.pinned ? 28 : 22,
              transition: isDragging ? 'none' : 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1)',
              willChange: 'transform, opacity',
            }}
          >
            <div className="phrase-bloom">
              <div className={isDragging ? '' : 'phrase-float'}>
              <div
                className="relative px-3 py-1.5 text-center"
                style={{
                  filter: isDragging
                    ? `drop-shadow(0 0 18px ${palette.glowRgba}) drop-shadow(0 2px 14px rgba(0,0,0,0.85))`
                    : `drop-shadow(0 0 12px ${palette.glowRgba}) drop-shadow(0 2px 10px rgba(0,0,0,0.8))`,
                }}
              >
                {/* Delicate radial aura behind glowing script */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[-10px] rounded-full opacity-55"
                  style={{
                    background: `radial-gradient(ellipse at center, ${palette.glowRgba} 0%, rgba(7,5,11,0) 70%)`,
                  }}
                />

                {/* Twinkling 4-point glitter stars framing each blooming phrase */}
                {GLITTER_STARS.slice(0, item.pinned ? 5 : 3).map((s, idx) => (
                  <GlitterStar key={idx} {...s} />
                ))}

                {/* Glowing shimmering native script */}
                <span
                  dir={item.phrase.rtl ? 'rtl' : 'ltr'}
                  className="relative block whitespace-nowrap font-multilang text-[19px] sm:text-[22px] font-semibold tracking-[0.01em] phrase-shimmer-text leading-tight"
                  style={{
                    backgroundImage: palette.gradientCss,
                  }}
                >
                  {item.phrase.text}
                </span>

                {/* Subtle unboxed language caption */}
                <span className="relative mt-0.5 block text-[10px] font-medium tracking-[0.08em] text-white/75 whitespace-nowrap">
                  {item.phrase.lang}
                  {item.phrase.roman ? ` · ${item.phrase.roman}` : ''}
                </span>

                {/* Subtle dismiss button when pinned & selected */}
                {item.pinned && isSelected && (
                  <button
                    type="button"
                    aria-label={`Remove ${item.phrase.lang} phrase`}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveItem(item.uid);
                    }}
                    className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-[#120d19]/90 text-white/85 transition-transform active:scale-90 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
