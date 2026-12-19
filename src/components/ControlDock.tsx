import {
  ChevronDown,
  ChevronUp,
  Hand,
  Orbit,
  Pin,
  Play,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PALETTES, PaletteTheme } from '../lib/phrases';
import { InteractionMode } from './LovePortraitScene';

interface ControlDockProps {
  mode: InteractionMode;
  onModeChange: (mode: InteractionMode) => void;
  palette: PaletteTheme;
  onPaletteChange: (p: PaletteTheme) => void;
  audioOn: boolean;
  onToggleAudio: () => void;
  onReplay: () => void;
  onBurst: () => void;
  onClearPhrases: () => void;
  phraseCount: number;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function ControlDock({
  mode,
  onModeChange,
  palette,
  onPaletteChange,
  audioOn,
  onToggleAudio,
  onReplay,
  onBurst,
  onClearPhrases,
  phraseCount,
  collapsed,
  onToggleCollapse,
}: ControlDockProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 flex flex-col items-center px-3 pb-safe pointer-events-none">
      {/* Collapse / Expand tab */}
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-expanded={!collapsed}
        aria-label={collapsed ? 'Show controls' : 'Hide controls'}
        className="pointer-events-auto mb-1.5 flex items-center gap-1.5 rounded-t-xl rounded-b-md border border-white/15 bg-[#0a0810]/88 px-3.5 py-1.5 text-[11px] font-medium tracking-[0.04em] text-white/80 transition-colors hover:text-white active:scale-[0.98]"
      >
        {collapsed ? (
          <>
            <ChevronUp className="h-3.5 w-3.5" />
            <span className="whitespace-nowrap">Controls</span>
          </>
        ) : (
          <>
            <ChevronDown className="h-3.5 w-3.5" />
            <span className="whitespace-nowrap">Hide</span>
          </>
        )}
      </button>

      {/* Main unified bottom dock — solid translucent surface (no backdrop-filter over WebGL) */}
      <div
        className={`pointer-events-auto w-full max-w-[560px] rounded-2xl border border-white/12 bg-[#0a0810]/90 px-2.5 py-2 shadow-2xl shadow-black/70 transition-all duration-200 ${
          collapsed ? 'translate-y-[120%] opacity-0 pointer-events-none h-0 overflow-hidden py-0 border-0' : 'translate-y-0 opacity-100'
        }`}
      >
        {/* Row 1: Primary modes + action controls */}
        <div className="flex items-center justify-between gap-1">
          {/* Mode segmented group */}
          <div className="flex items-center gap-0.5 rounded-xl bg-white/[0.05] p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => onModeChange('bloom')}
              className={`flex min-h-[38px] sm:min-h-[40px] items-center gap-1 rounded-[10px] px-2 sm:px-2.5 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${
                mode === 'bloom'
                  ? 'bg-white/15 text-white'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              <Hand className="h-3.5 w-3.5 shrink-0" />
              <span>Bloom</span>
            </button>
            <button
              type="button"
              onClick={() => onModeChange('pin')}
              className={`flex min-h-[38px] sm:min-h-[40px] items-center gap-1 rounded-[10px] px-2 sm:px-2.5 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${
                mode === 'pin'
                  ? 'bg-white/15 text-white'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              <Pin className="h-3.5 w-3.5 shrink-0" />
              <span>Pin</span>
            </button>
            <button
              type="button"
              onClick={() => onModeChange('orbit')}
              className={`flex min-h-[38px] sm:min-h-[40px] items-center gap-1 rounded-[10px] px-2 sm:px-2.5 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${
                mode === 'orbit'
                  ? 'bg-white/15 text-white'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              <Orbit className="h-3.5 w-3.5 shrink-0" />
              <span>Tilt</span>
            </button>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onBurst}
              aria-label="Glitter burst"
              title="Bloom glitter burst"
              className="flex h-[38px] min-w-[36px] sm:h-[40px] sm:min-w-[40px] items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/[0.06] px-2 sm:px-2.5 text-xs font-medium text-white/90 whitespace-nowrap transition-transform active:scale-95 hover:bg-white/[0.12]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Burst</span>
            </button>
            <button
              type="button"
              onClick={onReplay}
              aria-label="Replay intro animation"
              title="Replay intro"
              className="flex h-[38px] w-[36px] sm:h-[40px] sm:w-[40px] items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white/80 transition-transform active:scale-95 hover:bg-white/[0.1] hover:text-white"
            >
              <Play className="h-3.5 w-3.5" />
            </button>
            {phraseCount > 0 && (
              <button
                type="button"
                onClick={onClearPhrases}
                aria-label="Clear floating phrases"
                title="Clear phrases"
                className="flex h-[38px] w-[36px] sm:h-[40px] sm:w-[40px] items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-white/75 transition-transform active:scale-95 hover:bg-white/[0.1] hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onToggleAudio}
              aria-label={audioOn ? 'Mute chimes' : 'Enable chimes'}
              title={audioOn ? 'Mute chimes' : 'Enable chimes'}
              className={`flex h-[38px] w-[36px] sm:h-[40px] sm:w-[40px] items-center justify-center rounded-xl border transition-transform active:scale-95 ${
                audioOn
                  ? 'border-white/25 bg-white/15 text-white'
                  : 'border-white/10 bg-white/[0.04] text-white/70 hover:text-white'
              }`}
            >
              {audioOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {/* Row 2: Compact prism color palette swatches */}
        <div className="mt-2 flex items-center justify-between border-t border-white/[0.07] pt-2 px-1">
          <span className="text-[11px] font-medium text-white/55 tracking-[0.02em] whitespace-nowrap">
            {palette.name}
          </span>
          <div className="flex items-center gap-2.5" role="group" aria-label="Color palette">
            {PALETTES.map((p) => {
              const active = p.id === palette.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-label={`${p.name} palette`}
                  aria-pressed={active}
                  onClick={() => onPaletteChange(p)}
                  className={`h-6 w-6 rounded-full transition-transform active:scale-90 ${
                    active ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0a0810] scale-110' : 'opacity-75 hover:opacity-100'
                  }`}
                  style={{ background: p.swatch }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
