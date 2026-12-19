import { LOVE_CONFIG } from '../config/loveConfig';

export type IntroPhase = 'opening' | 'spread' | 'assemble' | 'quote' | 'done';

interface IntroOverlayProps {
  phase: IntroPhase;
  onSkip: () => void;
}

const SPREAD_ECHOES = [
  { text: 'मैं तुमसे प्यार करता हूँ, पलक।', top: '28%', left: '22%', delay: '0ms', color: '#ffd58f' },
  { text: "Je t'aime, Palak.", top: '22%', left: '72%', delay: '220ms', color: '#d7a8ff' },
  { text: '愛してる、Palak。', top: '66%', left: '26%', delay: '420ms', color: '#ff9cc4' },
  { text: '사랑해, Palak.', top: '70%', left: '74%', delay: '600ms', color: '#ffb8e0' },
  { text: 'أحبك يا Palak.', top: '42%', left: '18%', delay: '780ms', color: '#ffe0a6' },
  { text: 'त्वां प्रेमामि, पलक।', top: '56%', left: '76%', delay: '960ms', color: '#ffc2d8' },
];

export function IntroOverlay({ phase, onSkip }: IntroOverlayProps) {
  if (phase === 'done') return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col items-center justify-center px-6 text-center">
      {/* Beat 1: Single small glowing sentence */}
      {phase === 'opening' && (
        <div className="phrase-bloom">
          <p
            className="font-display text-[30px] sm:text-[38px] font-medium italic tracking-[0.02em] text-white"
            style={{
              textShadow: '0 0 28px rgba(255, 134, 186, 0.72), 0 0 6px rgba(255,255,255,0.65)',
            }}
          >
            I love you, Palak.
          </p>
        </div>
      )}

      {/* Beat 2: Gradually introduce multiple languages gently floating & spreading */}
      {phase === 'spread' && (
        <div className="absolute inset-0">
          {SPREAD_ECHOES.map((e) => (
            <span
              key={e.text}
              className="phrase-bloom absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-multilang text-[18px] sm:text-[22px] font-medium"
              style={{
                top: e.top,
                left: e.left,
                color: e.color,
                animationDelay: e.delay,
                textShadow: `0 0 18px ${e.color}`,
              }}
            >
              {e.text}
            </span>
          ))}
        </div>
      )}

      {/* Beat 4: Subtle poetic closing quote over the freshly revealed typography portrait */}
      {phase === 'quote' && (
        <div className="fixed inset-x-0 bottom-28 flex justify-center px-7 phrase-bloom">
          <p
            className="max-w-[360px] text-balance font-display text-[21px] sm:text-[24px] italic leading-[1.45] text-white/95"
            style={{
              textShadow: '0 2px 18px rgba(5, 3, 10, 0.95), 0 0 14px rgba(255, 154, 198, 0.45)',
            }}
          >
            “{LOVE_CONFIG.openingQuote}”
          </p>
        </div>
      )}

      {/* Graceful unobtrusive Skip button */}
      <button
        type="button"
        onClick={onSkip}
        className="pointer-events-auto fixed bottom-8 right-5 min-h-[44px] rounded-full px-4 text-[12px] font-medium tracking-[0.04em] text-white/70 transition-colors hover:text-white active:scale-95"
      >
        Skip intro
      </button>
    </div>
  );
}
