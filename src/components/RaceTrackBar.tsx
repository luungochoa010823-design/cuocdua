import React from 'react';
import { POINTS_CORRECT, POINTS_WRONG } from '../data/gameData';
import type { CarFeedbackEvent, GameMode, PlayerStats } from '../types/game';
import { TransparentCar } from './TransparentCar';

interface RaceTrackBarProps {
  mode: GameMode;
  players: [PlayerStats, PlayerStats];
  progress: [number, number]; // 0 to 100
  isPaused: boolean;
  lastFeedback: CarFeedbackEvent | null;
  currentRound: 1 | 2 | 3;
}

export const RaceTrackBar: React.FC<RaceTrackBarProps> = ({
  mode,
  players,
  progress,
  isPaused,
  lastFeedback,
  currentRound,
}) => {
  const clampPct = (val: number) => Math.max(0, Math.min(100, val));
  const p0 = clampPct(progress[0]);
  const p1 = clampPct(progress[1]);

  return (
    <section
      className="w-full max-w-[1280px] mx-auto px-3 sm:px-5 mb-3"
      aria-label="Đường đua trực tiếp"
    >
      <div className="bg-white rounded-2xl shadow-[0_6px_0_rgba(22,163,74,0.2),0_10px_22px_rgba(15,23,42,0.08)] overflow-hidden">
        {/* Top scoreboard strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-gradient-to-r from-sky-50 via-white to-orange-50 border-b border-slate-100">
          {/* Team 1 / Solo Player */}
          <div
            className={`flex items-center gap-3 px-3.5 py-1.5 rounded-xl transition-all ${
              mode === 'team'
                ? 'bg-sky-500 text-white shadow-[0_3px_0_#0369a1]'
                : 'bg-sky-100/80 text-sky-950'
            }`}
          >
            <div className="flex flex-col leading-tight">
              <span className="text-xs font-extrabold opacity-90">
                {mode === 'team' ? 'ĐỘI 1 · XE XANH' : 'TAY ĐUA'}
              </span>
              <span className="font-display font-extrabold text-base sm:text-lg truncate max-w-[180px]">
                {players[0].name}
              </span>
            </div>
            <div
              className={`font-display font-extrabold text-xl sm:text-2xl tabular-nums px-2.5 py-0.5 rounded-lg ${
                mode === 'team' ? 'bg-white text-sky-700' : 'bg-sky-600 text-white'
              }`}
            >
              {players[0].totalScore} điểm
            </div>
          </div>

          {/* Center round indicator */}
          <div className="hidden md:flex items-center gap-2 text-sm font-extrabold text-slate-600">
            {mode === 'team' && (
              <span className="font-display font-extrabold text-base text-slate-800 mr-1">
                ĐỐI KHÁNG
              </span>
            )}
            {[1, 2, 3].map((r) => (
              <div
                key={r}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-xl ${
                  currentRound === r
                    ? 'bg-amber-400 text-slate-900 shadow-[0_2px_0_#ca8a04]'
                    : currentRound > r
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-400'
                }`}
              >
                <span>{currentRound > r ? '✓' : `V${r}`}</span>
                <span className="hidden lg:inline">Vòng {r}</span>
              </div>
            ))}
          </div>

          {/* Team 2 (only in 2-team mode) or Solo accuracy */}
          {mode === 'team' ? (
            <div className="flex items-center gap-3 px-3.5 py-1.5 rounded-xl bg-orange-500 text-white shadow-[0_3px_0_#c2410c] transition-all">
              <div className="flex flex-col leading-tight text-right">
                <span className="text-xs font-extrabold opacity-90">
                  ĐỘI 2 · XE CAM
                </span>
                <span className="font-display font-extrabold text-base sm:text-lg truncate max-w-[180px]">
                  {players[1].name}
                </span>
              </div>
              <div className="font-display font-extrabold text-xl sm:text-2xl tabular-nums px-2.5 py-0.5 rounded-lg bg-white text-orange-600">
                {players[1].totalScore} điểm
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4 text-sm font-extrabold">
              <div className="text-emerald-700 tabular-nums">
                Đúng: <span className="text-lg">{players[0].correctCount}</span>
              </div>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <div className="text-rose-600 tabular-nums">
                Sai: <span className="text-lg">{players[0].wrongCount}</span>
              </div>
            </div>
          )}
        </div>

        {/* Animated Track */}
        <div className="relative bg-gradient-to-b from-emerald-500 via-emerald-500 to-emerald-600 pt-2.5 pb-2 px-3 select-none">
          {/* Decorative roadside trees & pennants */}
          <div className="absolute top-0.5 left-6 right-6 flex justify-between pointer-events-none opacity-85">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="flex items-center gap-1">
                <span
                  className="inline-block w-3 h-3 rounded-full shadow-sm"
                  style={{
                    backgroundColor: ['#0ea5e9', '#facc15', '#f97316', '#ffffff'][i % 4],
                    transform: `rotate(${i % 2 === 0 ? 12 : -12}deg)`,
                  }}
                />
              </div>
            ))}
          </div>

          {/* Asphalt Road */}
          <div
            className={`relative rounded-xl bg-slate-700 border-y-4 border-white overflow-hidden shadow-inner ${
              mode === 'team' ? 'h-[108px]' : 'h-[66px]'
            }`}
          >
            {/* Start Line */}
            <div className="absolute left-3 top-0 bottom-0 w-2 bg-amber-300 opacity-90 z-10 flex items-center justify-center" />
            <div className="absolute left-6 top-1 text-[10px] font-black tracking-wide text-amber-200 z-10">
              XUẤT PHÁT
            </div>

            {/* Finish Line */}
            <div className="absolute right-0 top-0 bottom-0 w-5 checkered-pattern z-10" />
            <div className="absolute right-7 top-1 text-[10px] font-black tracking-wide text-amber-200 z-10">
              ĐÍCH
            </div>

            {/* Moving Lane Dashes */}
            {mode === 'team' ? (
              <div
                className={`absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1.5 road-dashes ${
                  isPaused ? 'road-dashes-paused' : ''
                }`}
              />
            ) : (
              <div
                className={`absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1.5 road-dashes opacity-70 ${
                  isPaused ? 'road-dashes-paused' : ''
                }`}
              />
            )}

            {/* Lane 1: Blue Car */}
            <div
              className={`absolute z-20 transition-[left] duration-500 ease-out ${
                mode === 'team' ? 'top-[10px]' : 'top-1/2 -translate-y-1/2'
              }`}
              style={{
                left: `calc(${p0 * 0.8}% + 10px)`,
              }}
            >
              <div
                key={`car0-${lastFeedback?.teamIndex === 0 ? lastFeedback.id : 'idle'}`}
                className={`relative flex items-center ${
                  lastFeedback?.teamIndex === 0
                    ? lastFeedback.type === 'correct'
                      ? 'animate-car-boost'
                      : 'animate-car-shake'
                    : isPaused
                      ? ''
                      : 'animate-car-idle'
                }`}
              >
                {/* Turbo Flame on correct */}
                {lastFeedback?.teamIndex === 0 && lastFeedback.type === 'correct' && (
                  <div className="absolute -left-7 top-1/2 -translate-y-1/2 flex items-center animate-flame">
                    <div className="w-8 h-4 rounded-l-full bg-gradient-to-l from-amber-300 via-orange-500 to-transparent" />
                  </div>
                )}

                <TransparentCar
                  variant="blue"
                  className={mode === 'team' ? 'w-16 sm:w-20 h-auto' : 'w-20 sm:w-24 h-auto'}
                  alt={`Xe ${players[0].name}`}
                />

                {/* Score float bubble */}
                {lastFeedback?.teamIndex === 0 && (
                  <span
                    className={`absolute -top-4 left-1/2 -translate-x-1/2 font-display font-extrabold text-sm sm:text-base whitespace-nowrap px-2 py-0.5 rounded-lg shadow-md animate-score-float ${
                      lastFeedback.type === 'correct'
                        ? 'bg-emerald-500 text-white'
                        : 'bg-rose-500 text-white'
                    }`}
                  >
                    {lastFeedback.type === 'correct' ? `+${POINTS_CORRECT}` : `-${POINTS_WRONG}`}
                  </span>
                )}
              </div>
            </div>

            {/* Lane 2: Orange Car (Team Mode only) */}
            {mode === 'team' && (
              <div
                className="absolute bottom-[6px] z-20 transition-[left] duration-500 ease-out"
                style={{
                  left: `calc(${p1 * 0.8}% + 10px)`,
                }}
              >
                <div
                  key={`car1-${lastFeedback?.teamIndex === 1 ? lastFeedback.id : 'idle'}`}
                  className={`relative flex items-center ${
                    lastFeedback?.teamIndex === 1
                      ? lastFeedback.type === 'correct'
                        ? 'animate-car-boost'
                        : 'animate-car-shake'
                      : isPaused
                        ? ''
                        : 'animate-car-idle'
                  }`}
                >
                  {lastFeedback?.teamIndex === 1 && lastFeedback.type === 'correct' && (
                    <div className="absolute -left-7 top-1/2 -translate-y-1/2 flex items-center animate-flame">
                      <div className="w-8 h-4 rounded-l-full bg-gradient-to-l from-yellow-300 via-sky-400 to-transparent" />
                    </div>
                  )}

                  <TransparentCar
                    variant="orange"
                    className="w-16 sm:w-20 h-auto"
                    alt={`Xe ${players[1].name}`}
                  />

                  {lastFeedback?.teamIndex === 1 && (
                    <span
                      className={`absolute -top-4 left-1/2 -translate-x-1/2 font-display font-extrabold text-sm sm:text-base whitespace-nowrap px-2 py-0.5 rounded-lg shadow-md animate-score-float ${
                        lastFeedback.type === 'correct'
                          ? 'bg-emerald-500 text-white'
                          : 'bg-rose-500 text-white'
                      }`}
                    >
                      {lastFeedback.type === 'correct' ? `+${POINTS_CORRECT}` : `-${POINTS_WRONG}`}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
