import React from 'react';
import { ArrowRight, Flag, Trophy } from 'lucide-react';
import type { GameMode, PlayerStats } from '../types/game';
import { TransparentCar } from './TransparentCar';

interface RoundTransitionProps {
  completedRound: 1 | 2;
  timedOut: boolean;
  mode: GameMode;
  players: [PlayerStats, PlayerStats];
  onNextRound: () => void;
}

export const RoundTransition: React.FC<RoundTransitionProps> = ({
  completedRound,
  timedOut,
  mode,
  players,
  onNextRound,
}) => {
  const roundKey = completedRound === 1 ? 'round1' : 'round2';
  const nextRoundNumber = completedRound + 1;

  return (
    <main className="w-full max-w-[920px] mx-auto px-4 py-4 flex-1 flex items-center justify-center">
      <div className="w-full bg-white rounded-3xl p-6 sm:p-9 shadow-[0_8px_0_rgba(250,204,21,0.35),0_18px_36px_rgba(15,23,42,0.1)] text-center animate-card-pop">
        <div className="w-16 h-16 rounded-2xl bg-amber-400 text-slate-900 flex items-center justify-center mx-auto mb-3 shadow-[0_5px_0_#ca8a04] animate-bounce-soft">
          {timedOut ? <Flag className="w-8 h-8" /> : <Trophy className="w-8 h-8" />}
        </div>

        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-900">
          {timedOut
            ? `Hết giờ Vòng ${completedRound}!`
            : `Hoàn thành Vòng ${completedRound}!`}
        </h1>
        <p className="text-slate-600 font-bold text-base sm:text-lg mt-1">
          {timedOut
            ? 'Xe đã giữ vững tốc độ! Cùng bước vào chặng đua tiếp theo nào!'
            : 'Xuất sắc! Xe của em vừa tăng tốc thêm một chặng nữa!'}
        </p>

        {/* Animated Car Boost Strip */}
        <div className="mt-6 rounded-2xl bg-slate-700 border-y-4 border-white px-6 py-4 flex items-center justify-center gap-8 relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-4 checkered-pattern" />
          <div className="flex flex-col items-center animate-car-boost">
            <TransparentCar variant="blue" className="w-24 sm:w-28 h-auto" alt={players[0].name} />
            <span className="text-xs font-extrabold text-sky-200 mt-1">{players[0].name}</span>
          </div>
          {mode === 'team' && (
            <div className="flex flex-col items-center animate-car-boost">
              <TransparentCar variant="orange" className="w-24 sm:w-28 h-auto" alt={players[1].name} />
              <span className="text-xs font-extrabold text-orange-200 mt-1">{players[1].name}</span>
            </div>
          )}
        </div>

        {/* Round Scores */}
        <div className={`grid gap-4 mt-6 ${mode === 'team' ? 'grid-cols-1 sm:grid-cols-2' : 'max-w-sm mx-auto'}`}>
          <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-4">
            <div className="text-sm font-extrabold text-sky-700">{players[0].name}</div>
            <div className="font-display font-extrabold text-3xl text-sky-900 tabular-nums mt-1">
              +{players[0].roundScores[roundKey]} điểm vòng {completedRound}
            </div>
            <div className="text-sm font-bold text-slate-600 tabular-nums mt-1">
              Tổng điểm hiện tại: <strong className="text-slate-900">{players[0].totalScore} điểm</strong>
            </div>
          </div>

          {mode === 'team' && (
            <div className="rounded-2xl bg-orange-50 border-2 border-orange-200 p-4">
              <div className="text-sm font-extrabold text-orange-700">{players[1].name}</div>
              <div className="font-display font-extrabold text-3xl text-orange-900 tabular-nums mt-1">
                +{players[1].roundScores[roundKey]} điểm vòng {completedRound}
              </div>
              <div className="text-sm font-bold text-slate-600 tabular-nums mt-1">
                Tổng điểm hiện tại: <strong className="text-slate-900">{players[1].totalScore} điểm</strong>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onNextRound}
          className="btn-3d mt-7 inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 text-white font-display font-extrabold text-2xl shadow-[0_6px_0_#15803d] cursor-pointer"
        >
          <span>BẮT ĐẦU VÒNG {nextRoundNumber}</span>
          <ArrowRight className="w-6 h-6" />
        </button>
      </div>
    </main>
  );
};
