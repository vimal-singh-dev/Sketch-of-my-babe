/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  InteractionMode,
  LovePortraitScene,
  LovePortraitSceneHandle,
  SpotEventPayload,
} from './components/LovePortraitScene';
import {
  FloatingPhraseItem,
  FloatingPhrasesLayer,
} from './components/FloatingPhrasesLayer';
import { ControlDock } from './components/ControlDock';
import { LOVE_PHRASES, LovePhrase, PALETTES, PaletteTheme } from './lib/phrases';
import { sparkleAudio } from './lib/audio';

const MAX_TRAIL_PHRASES = 10;
const MAX_PINNED_PHRASES = 12;

export default function App() {
  const sceneRef = useRef<LovePortraitSceneHandle | null>(null);
  const phraseIdxRef = useRef(0);
  const uidCounterRef = useRef(1);
  const fadeTimersRef = useRef<Map<number, number[]>>(new Map());

  const [mode, setMode] = useState<InteractionMode>('bloom');
  const [palette, setPalette] = useState<PaletteTheme>(PALETTES[0]);
  const [audioOn, setAudioOn] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const [floatingPhrases, setFloatingPhrases] = useState<FloatingPhraseItem[]>([]);
  const [activeWhisper, setActiveWhisper] = useState<{
    phrase: LovePhrase;
    x: number;
    y: number;
  } | null>(null);

  const clearItemTimers = useCallback((uid: number) => {
    const timers = fadeTimersRef.current.get(uid);
    if (timers) {
      timers.forEach((id) => window.clearTimeout(id));
      fadeTimersRef.current.delete(uid);
    }
  }, []);

  useEffect(() => {
    const timersMap = fadeTimersRef.current;
    return () => {
      timersMap.forEach((ids) => ids.forEach((id) => window.clearTimeout(id)));
      timersMap.clear();
    };
  }, []);

  const pickNextPhrase = useCallback((): LovePhrase => {
    const p = LOVE_PHRASES[phraseIdxRef.current % LOVE_PHRASES.length];
    phraseIdxRef.current += 1;
    return p;
  }, []);

  const spawnPhraseAt = useCallback(
    (clientX: number, clientY: number, pinned: boolean, customPhrase?: LovePhrase) => {
      const phrase = customPhrase ?? pickNextPhrase();
      const uid = uidCounterRef.current++;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const x = Math.max(76, Math.min(vw - 76, clientX));
      const y = Math.max(66, Math.min(vh - 118, clientY));
      const rotation = (Math.random() - 0.5) * 14;
      const scale = pinned ? 1.02 + Math.random() * 0.14 : 0.88 + Math.random() * 0.22;

      const newItem: FloatingPhraseItem = {
        uid,
        phrase,
        x,
        y,
        rotation,
        scale,
        pinned,
        fading: false,
        createdAt: Date.now(),
      };

      setFloatingPhrases((prev) => {
        const pinnedItems = prev.filter((it) => it.pinned);
        const trailItems = prev.filter((it) => !it.pinned);

        if (pinned) {
          const trimmedPinned =
            pinnedItems.length >= MAX_PINNED_PHRASES
              ? pinnedItems.slice(pinnedItems.length - MAX_PINNED_PHRASES + 1)
              : pinnedItems;
          return [...trailItems, ...trimmedPinned, newItem];
        }

        const trimmedTrail =
          trailItems.length >= MAX_TRAIL_PHRASES
            ? trailItems.slice(trailItems.length - MAX_TRAIL_PHRASES + 1)
            : trailItems;
        return [...pinnedItems, ...trimmedTrail, newItem];
      });

      if (!pinned) {
        const fadeTimer = window.setTimeout(() => {
          setFloatingPhrases((prev) =>
            prev.map((it) => (it.uid === uid && !it.pinned ? { ...it, fading: true } : it))
          );
        }, 4600);
        const removeTimer = window.setTimeout(() => {
          setFloatingPhrases((prev) => prev.filter((it) => !(it.uid === uid && !it.pinned)));
          fadeTimersRef.current.delete(uid);
        }, 5800);
        fadeTimersRef.current.set(uid, [fadeTimer, removeTimer]);
      }

      sparkleAudio.playSparkle(pinned ? 0.85 : 0.45, phrase.hue);
      return phrase;
    },
    [pickNextPhrase]
  );

  const handleSpotMove = useCallback(
    (payload: SpotEventPayload) => {
      const { clientX, clientY, isDown, spawnPhrase, forcePin } = payload;

      if (spawnPhrase) {
        const spawned = spawnPhraseAt(clientX, clientY, Boolean(forcePin));
        setActiveWhisper({ phrase: spawned, x: clientX, y: clientY });
      } else if (isDown) {
        setActiveWhisper((prev) =>
          prev
            ? { ...prev, x: clientX, y: clientY }
            : { phrase: LOVE_PHRASES[phraseIdxRef.current % LOVE_PHRASES.length], x: clientX, y: clientY }
        );
      }
    },
    [spawnPhraseAt]
  );

  const handleSpotEnd = useCallback(() => {
    setActiveWhisper(null);
  }, []);

  const handleMovePhrase = useCallback((uid: number, x: number, y: number) => {
    setFloatingPhrases((prev) =>
      prev.map((it) => (it.uid === uid ? { ...it, x, y, fading: false } : it))
    );
  }, []);

  const handlePinPhrase = useCallback(
    (uid: number) => {
      clearItemTimers(uid);
      setFloatingPhrases((prev) =>
        prev.map((it) => (it.uid === uid ? { ...it, pinned: true, fading: false } : it))
      );
      sparkleAudio.playSparkle(0.7, Math.random());
    },
    [clearItemTimers]
  );

  const handleRemovePhrase = useCallback(
    (uid: number) => {
      clearItemTimers(uid);
      setFloatingPhrases((prev) => prev.filter((it) => it.uid !== uid));
    },
    [clearItemTimers]
  );

  const handleDragPulse = useCallback((clientX: number, clientY: number) => {
    sceneRef.current?.pulseAtClient(clientX, clientY, 6);
  }, []);

  const handleBurst = useCallback(() => {
    setHasInteracted(true);
    sceneRef.current?.triggerBurst();
    sparkleAudio.playBloomChord();

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const points: Array<[number, number]> = [
      [vw * 0.28, vh * 0.26],
      [vw * 0.72, vh * 0.30],
      [vw * 0.50, vh * 0.44],
      [vw * 0.26, vh * 0.62],
      [vw * 0.74, vh * 0.60],
    ];
    points.forEach(([px, py], i) => {
      window.setTimeout(() => {
        spawnPhraseAt(px, py, false);
      }, i * 110);
    });
  }, [spawnPhraseAt]);

  const handleReplay = useCallback(() => {
    setFloatingPhrases([]);
    fadeTimersRef.current.forEach((ids) => ids.forEach((id) => window.clearTimeout(id)));
    fadeTimersRef.current.clear();
    sceneRef.current?.replayFilm();
    sparkleAudio.playBloomChord();
  }, []);

  const handleClearPhrases = useCallback(() => {
    fadeTimersRef.current.forEach((ids) => ids.forEach((id) => window.clearTimeout(id)));
    fadeTimersRef.current.clear();
    setFloatingPhrases([]);
  }, []);

  const handleToggleAudio = useCallback(() => {
    setAudioOn((prev) => {
      const next = !prev;
      sparkleAudio.setEnabled(next);
      if (next) sparkleAudio.playBloomChord();
      return next;
    });
  }, []);

  // Keyboard shortcut 'H' to toggle cinema/zen mode on desktop
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Clamp floating whisper safely inside screen bounds
  const whisperLeft = activeWhisper
    ? Math.max(92, Math.min(window.innerWidth - 92, activeWhisper.x))
    : 0;
  const whisperTop = activeWhisper
    ? Math.max(76, activeWhisper.y - 54)
    : 0;

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#07050b] text-white">
      {/* Full-viewport interactive 3D sculpted portrait scene */}
      <LovePortraitScene
        ref={sceneRef}
        mode={mode}
        palette={palette}
        onSpotMove={handleSpotMove}
        onSpotEnd={handleSpotEnd}
        onFirstInteract={() => setHasInteracted(true)}
      />

      {/* Soft top contrast scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 right-0 z-10 h-20 bg-gradient-to-b from-[#07050b]/85 via-[#07050b]/35 to-transparent"
      />

      {/* Minimal single-line editorial header */}
      <header className="pointer-events-none fixed top-0 left-0 right-0 z-30 flex items-baseline justify-between px-5 pt-safe">
        <h1 className="font-display text-[26px] sm:text-[30px] font-medium italic tracking-[0.01em] text-white/95 whitespace-nowrap shrink-0">
          For Palak
        </h1>
        <p className="text-[11px] font-medium tracking-[0.06em] text-white/60 whitespace-nowrap shrink-0 tabular-nums">
          {LOVE_PHRASES.length} languages
        </p>
      </header>

      {/* Draggable, blooming, glittering multilingual phrases */}
      <FloatingPhrasesLayer
        items={floatingPhrases}
        palette={palette}
        onMoveItem={handleMovePhrase}
        onPinItem={handlePinPhrase}
        onRemoveItem={handleRemovePhrase}
        onDragPulse={handleDragPulse}
      />

      {/* Live finger-following whisper showing current blooming language */}
      {activeWhisper && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-30 -translate-x-1/2 -translate-y-full px-3 py-1 text-center transition-opacity duration-150"
          style={{
            left: `${whisperLeft}px`,
            top: `${Math.max(82, whisperTop - 16)}px`,
            filter: `drop-shadow(0 0 12px ${palette.glowRgba}) drop-shadow(0 2px 10px rgba(0,0,0,0.9))`,
          }}
        >
          <span className="block whitespace-nowrap text-[11px] font-medium tracking-[0.04em] text-white/85">
            {activeWhisper.phrase.lang}
          </span>
        </div>
      )}

      {/* Subtle one-line interaction hint that fades quietly after first touch */}
      {!hasInteracted && (
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed left-0 right-0 z-20 flex justify-center px-6 transition-opacity duration-500 ${
            dockCollapsed ? 'bottom-16' : 'bottom-[138px]'
          }`}
        >
          <p className="text-center text-[12px] font-medium tracking-[0.02em] text-white/72">
            Drag anywhere to bloom · Drag any phrase to move
          </p>
        </div>
      )}

      {/* Unified collapsible bottom dock */}
      <ControlDock
        mode={mode}
        onModeChange={setMode}
        palette={palette}
        onPaletteChange={setPalette}
        audioOn={audioOn}
        onToggleAudio={handleToggleAudio}
        onReplay={handleReplay}
        onBurst={handleBurst}
        onClearPhrases={handleClearPhrases}
        phraseCount={floatingPhrases.length}
        collapsed={dockCollapsed}
        onToggleCollapse={() => setDockCollapsed((prev) => !prev)}
      />
    </main>
  );
}
