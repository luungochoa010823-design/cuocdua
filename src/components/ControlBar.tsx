import React from 'react';
import { Home, Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';

interface ControlBarProps {
  title: string;
  subtitle?: string;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  isPaused: boolean;
  showPauseButton: boolean;
  timeLeft?: number;
  roundProgressLabel?: string;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onTogglePause: () => void;
  onRequestHome: () => void;
}

export const ControlBar: React.FC<ControlBarProps> = ({
  title,
  subtitle,
  musicEnabled,
  sfxEnabled,
  isPaused,
  showPauseButton,
  timeLeft,
  roundProgressLabel,
  onToggleMusic,
  onToggleSfx,
  onTogglePause,
  onRequestHome,
}) => {
  const isLowTime = typeof timeLeft === 'number' && timeLeft <= 10;

  return (
    <header className="w-full max-w-[1280px] mx-auto px-3 sm:px-5 pt-3 pb-2">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white/95 backdrop-blur-sm rounded-2xl px-4 py-2.5 shadow-[0_6px_0_rgba(14,165,233,0.16),0_10px_24px_rgba(15,23,42,0.08)]">
        {/* Left: Home + Round Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onRequestHome}
            className="btn-3d inline-flex items-center gap-1.5 bg-sky-100 hover:bg-sky-200 text-sky-900 font-extrabold text-sm px-3.5 py-2 rounded-xl shadow-[0_3px_0_#7dd3fc] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
            title="Quay về trang chủ"
          >
            <Home className="w-4 h-4" />
            <span className="hidden sm:inline">TRANG CHỦ</span>
          </button>

          <div className="min-w-0">
            <div className="font-display font-extrabold text-slate-900 text-lg sm:text-xl leading-tight truncate">
              {title}
            </div>
            {(subtitle || roundProgressLabel) && (
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-500 leading-none mt-0.5 truncate">
                {subtitle && <span>{subtitle}</span>}
                {subtitle && roundProgressLabel && <span aria-hidden="true">·</span>}
                {roundProgressLabel && <span className="text-sky-700 tabular-nums">{roundProgressLabel}</span>}
              </div>
            )}
          </div>
        </div>

        {/* Right: Timer + Audio + Pause */}
        <div className="flex items-center gap-2 shrink-0">
          {typeof timeLeft === 'number' && (
            <div
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-display font-extrabold text-lg sm:text-xl tabular-nums transition-colors ${
                isLowTime
                  ? 'bg-red-500 text-white shadow-[0_3px_0_#b91c1c] animate-pulse'
                  : 'bg-amber-400 text-slate-900 shadow-[0_3px_0_#ca8a04]'
              }`}
              aria-live="polite"
            >
              <span>⏱</span>
              <span>{timeLeft}s</span>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleMusic}
            className={`btn-3d inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-extrabold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
              musicEnabled
                ? 'bg-emerald-100 text-emerald-900 shadow-[0_3px_0_#6ee7b7]'
                : 'bg-slate-200 text-slate-600 shadow-[0_3px_0_#cbd5e1]'
            }`}
            title={musicEnabled ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
          >
            <Music className="w-4 h-4" />
            <span className="hidden md:inline">{musicEnabled ? 'NHẠC: BẬT' : 'NHẠC: TẮT'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSfx}
            className={`btn-3d inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-extrabold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
              sfxEnabled
                ? 'bg-sky-100 text-sky-900 shadow-[0_3px_0_#7dd3fc]'
                : 'bg-slate-200 text-slate-600 shadow-[0_3px_0_#cbd5e1]'
            }`}
            title={sfxEnabled ? 'Tắt hiệu ứng âm thanh' : 'Bật hiệu ứng âm thanh'}
          >
            {sfxEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden md:inline">{sfxEnabled ? 'ÂM THANH' : 'TẮT TIẾNG'}</span>
          </button>

          {showPauseButton && (
            <button
              type="button"
              onClick={onTogglePause}
              className={`btn-3d inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-extrabold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
                isPaused
                  ? 'bg-emerald-500 text-white shadow-[0_3px_0_#15803d]'
                  : 'bg-orange-500 text-white shadow-[0_3px_0_#c2410c]'
              }`}
            >
              {isPaused ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4 fill-current" />}
              <span className="hidden sm:inline">{isPaused ? 'TIẾP TỤC' : 'TẠM DỪNG'}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
