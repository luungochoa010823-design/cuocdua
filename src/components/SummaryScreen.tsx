import React, { useEffect, useRef } from 'react';
import { Award, Home, Music, RotateCcw, Trophy, Volume2, VolumeX } from 'lucide-react';
import { ASSETS, formatSeconds, RANK_INFO } from '../data/gameData';
import type { GameMode, PlayerStats } from '../types/game';
import { TransparentCar } from './TransparentCar';

interface SummaryScreenProps {
  mode: GameMode;
  players: [PlayerStats, PlayerStats];
  musicEnabled: boolean;
  sfxEnabled: boolean;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onReplay: () => void;
  onGoHome: () => void;
}

export const SummaryScreen: React.FC<SummaryScreenProps> = ({
  mode,
  players,
  musicEnabled,
  sfxEnabled,
  onToggleMusic,
  onToggleSfx,
  onReplay,
  onGoHome,
}) => {
  const confettiCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Festive lightweight confetti animation
  useEffect(() => {
    const canvas = confettiCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const colors = ['#0ea5e9', '#f97316', '#facc15', '#22c55e', '#f43f5e', '#ffffff'];
    const particles = Array.from({ length: 85 }).map(() => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      w: 8 + Math.random() * 8,
      h: 5 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 2.2,
      vy: 2.2 + Math.random() * 2.8,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.14,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    let rafId = 0;
    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.spin;
        if (p.y > canvas.height + 20) {
          p.y = -20;
          p.x = Math.random() * canvas.width;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const totalTimeP0 =
    players[0].timeUsed.round1 + players[0].timeUsed.round2 + players[0].timeUsed.round3;
  const totalTimeP1 =
    players[1].timeUsed.round1 + players[1].timeUsed.round2 + players[1].timeUsed.round3;

  const rank0 = RANK_INFO(players[0].totalScore);
  const rank1 = RANK_INFO(players[1].totalScore);

  const isDraw = mode === 'team' && players[0].totalScore === players[1].totalScore;
  const winnerIndex =
    mode === 'team' && players[1].totalScore > players[0].totalScore ? 1 : 0;

  return (
    <div className="relative min-h-screen sky-backdrop overflow-x-hidden pb-10">
      <canvas
        ref={confettiCanvasRef}
        className="fixed inset-0 pointer-events-none z-10"
        aria-hidden="true"
      />

      <main className="relative z-20 w-full max-w-[1080px] mx-auto px-4 pt-4">
        <div className="flex items-center justify-end gap-2 mb-3">
          <button
            type="button"
            onClick={onToggleMusic}
            className={`btn-3d inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap ${
              musicEnabled
                ? 'bg-white text-emerald-700 shadow-[0_3px_0_#a7f3d0]'
                : 'bg-slate-200 text-slate-600 shadow-[0_3px_0_#cbd5e1]'
            }`}
          >
            <Music className="w-4 h-4" />
            <span>{musicEnabled ? 'Nhạc: Bật' : 'Nhạc: Tắt'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleSfx}
            className={`btn-3d inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer whitespace-nowrap ${
              sfxEnabled
                ? 'bg-white text-sky-700 shadow-[0_3px_0_#bae6fd]'
                : 'bg-slate-200 text-slate-600 shadow-[0_3px_0_#cbd5e1]'
            }`}
          >
            {sfxEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>{sfxEnabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt'}</span>
          </button>
        </div>

        <div className="bg-white rounded-3xl overflow-hidden shadow-[0_10px_0_rgba(250,204,21,0.35),0_24px_48px_rgba(15,23,42,0.14)] animate-card-pop">
          {/* Finish Line Banner */}
          <div className="relative h-56 sm:h-72 bg-sky-200 overflow-hidden">
            <img
              src={ASSETS.victoryFinish}
              alt="Vạch đích chiến thắng với cúp vàng và pháo giấy"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/85 via-slate-900/35 to-transparent flex flex-col items-center justify-end text-center p-6">
              <div className="inline-flex items-center gap-2 text-amber-300 font-extrabold text-sm sm:text-base mb-1 drop-shadow">
                <Trophy className="w-5 h-5" />
                <span>VỀ ĐÍCH HOÀN TẤT</span>
              </div>
              <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-white drop-shadow-[0_3px_0_rgba(15,23,42,0.7)] text-balance">
                CHÚC MỪNG TAY ĐUA TIN HỌC NHÍ!
              </h1>
            </div>
          </div>

          <div className="p-5 sm:p-8">
            {/* Winner Announcement for Team Mode OR Rank Showcase for Solo Mode */}
            {mode === 'team' ? (
              <div className="rounded-3xl bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 border-2 border-amber-300 p-5 text-center mb-6">
                {isDraw ? (
                  <>
                    <div className="font-display font-extrabold text-2xl sm:text-3xl text-amber-900">
                      HAI ĐỘI HÒA NHAU!
                    </div>
                    <p className="font-bold text-slate-700 mt-1">
                      Cả {players[0].name} và {players[1].name} đều đạt{' '}
                      <strong className="tabular-nums">{players[0].totalScore} điểm</strong>!
                    </p>
                  </>
                ) : (
                  <>
                    <div className="text-sm font-extrabold text-amber-700 mb-1">
                      ĐỘI CHIẾN THẮNG
                    </div>
                    <div className="font-display font-extrabold text-3xl sm:text-4xl text-slate-900">
                      {players[winnerIndex].name} ({players[winnerIndex].totalScore} điểm)
                    </div>
                  </>
                )}

                <div className="flex items-center justify-center gap-8 mt-4">
                  <div className="flex flex-col items-center animate-car-idle">
                    <TransparentCar variant="blue" className="w-24 sm:w-28 h-auto" alt={players[0].name} />
                    <span className="text-xs font-extrabold text-sky-800 mt-1">{players[0].name}</span>
                  </div>
                  <div
                    className="flex flex-col items-center animate-car-idle"
                    style={{ animationDelay: '0.3s' }}
                  >
                    <TransparentCar variant="orange" className="w-24 sm:w-28 h-auto" alt={players[1].name} />
                    <span className="text-xs font-extrabold text-orange-800 mt-1">{players[1].name}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div
                className={`rounded-3xl ${rank0.bg} border-2 ${rank0.border} p-5 flex flex-wrap items-center justify-between gap-4 mb-6`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center shadow-sm shrink-0">
                    <Award className={`w-8 h-8 ${rank0.color}`} />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-slate-600">XẾP LOẠI THÀNH TÍCH</div>
                    <div className={`font-display font-extrabold text-2xl sm:text-3xl ${rank0.color}`}>
                      {rank0.label}
                    </div>
                    <p className="text-sm sm:text-base font-bold text-slate-700 mt-0.5">
                      {rank0.message}
                    </p>
                  </div>
                </div>
                <div className="animate-car-idle">
                  <TransparentCar variant="blue" className="w-28 h-auto" alt={players[0].name} />
                </div>
              </div>
            )}

            {/* Required Summary Table */}
            <div className="overflow-x-auto rounded-2xl border-2 border-slate-200">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-sky-600 text-white font-display text-lg">
                    <th className="py-3.5 px-4 sm:px-5 font-extrabold">Nội dung</th>
                    <th className="py-3.5 px-4 sm:px-5 font-extrabold">
                      {mode === 'team' ? `Đội 1: ${players[0].name}` : 'Kết quả'}
                    </th>
                    {mode === 'team' && (
                      <th className="py-3.5 px-4 sm:px-5 font-extrabold bg-orange-500">
                        Đội 2: {players[1].name}
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-800 font-bold text-base sm:text-lg">
                  <tr className="bg-white">
                    <td className="py-3 px-4 sm:px-5 text-slate-600">Tên học sinh/đội</td>
                    <td className="py-3 px-4 sm:px-5 font-extrabold text-sky-900">{players[0].name}</td>
                    {mode === 'team' && (
                      <td className="py-3 px-4 sm:px-5 font-extrabold text-orange-900">
                        {players[1].name}
                      </td>
                    )}
                  </tr>
                  <tr className="bg-slate-50/70">
                    <td className="py-3 px-4 sm:px-5 text-slate-600">Điểm vòng 1</td>
                    <td className="py-3 px-4 sm:px-5 tabular-nums">{players[0].roundScores.round1} điểm</td>
                    {mode === 'team' && (
                      <td className="py-3 px-4 sm:px-5 tabular-nums">{players[1].roundScores.round1} điểm</td>
                    )}
                  </tr>
                  <tr className="bg-white">
                    <td className="py-3 px-4 sm:px-5 text-slate-600">Điểm vòng 2</td>
                    <td className="py-3 px-4 sm:px-5 tabular-nums">{players[0].roundScores.round2} điểm</td>
                    {mode === 'team' && (
                      <td className="py-3 px-4 sm:px-5 tabular-nums">{players[1].roundScores.round2} điểm</td>
                    )}
                  </tr>
                  <tr className="bg-slate-50/70">
                    <td className="py-3 px-4 sm:px-5 text-slate-600">Điểm vòng 3</td>
                    <td className="py-3 px-4 sm:px-5 tabular-nums">{players[0].roundScores.round3} điểm</td>
                    {mode === 'team' && (
                      <td className="py-3 px-4 sm:px-5 tabular-nums">{players[1].roundScores.round3} điểm</td>
                    )}
                  </tr>
                  <tr className="bg-amber-50">
                    <td className="py-3.5 px-4 sm:px-5 font-extrabold text-amber-950">Tổng điểm</td>
                    <td className="py-3.5 px-4 sm:px-5 font-display font-extrabold text-2xl text-sky-700 tabular-nums">
                      {players[0].totalScore} điểm
                    </td>
                    {mode === 'team' && (
                      <td className="py-3.5 px-4 sm:px-5 font-display font-extrabold text-2xl text-orange-600 tabular-nums">
                        {players[1].totalScore} điểm
                      </td>
                    )}
                  </tr>
                  <tr className="bg-white">
                    <td className="py-3 px-4 sm:px-5 text-slate-600">Thời gian hoàn thành</td>
                    <td className="py-3 px-4 sm:px-5 tabular-nums">{formatSeconds(totalTimeP0)}</td>
                    {mode === 'team' && (
                      <td className="py-3 px-4 sm:px-5 tabular-nums">{formatSeconds(totalTimeP1)}</td>
                    )}
                  </tr>
                  <tr className="bg-slate-50/70">
                    <td className="py-3 px-4 sm:px-5 text-slate-600">Số câu đúng</td>
                    <td className="py-3 px-4 sm:px-5 text-emerald-700 font-extrabold tabular-nums">
                      {players[0].correctCount} câu
                    </td>
                    {mode === 'team' && (
                      <td className="py-3 px-4 sm:px-5 text-emerald-700 font-extrabold tabular-nums">
                        {players[1].correctCount} câu
                      </td>
                    )}
                  </tr>
                  <tr className="bg-white">
                    <td className="py-3 px-4 sm:px-5 text-slate-600">Số câu sai</td>
                    <td className="py-3 px-4 sm:px-5 text-rose-600 font-extrabold tabular-nums">
                      {players[0].wrongCount} câu
                    </td>
                    {mode === 'team' && (
                      <td className="py-3 px-4 sm:px-5 text-rose-600 font-extrabold tabular-nums">
                        {players[1].wrongCount} câu
                      </td>
                    )}
                  </tr>
                  {mode === 'team' && (
                    <tr className="bg-slate-50/70">
                      <td className="py-3 px-4 sm:px-5 text-slate-600">Xếp loại</td>
                      <td className={`py-3 px-4 sm:px-5 font-extrabold ${rank0.color}`}>
                        {rank0.label}
                      </td>
                      <td className={`py-3 px-4 sm:px-5 font-extrabold ${rank1.color}`}>
                        {rank1.label}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
              <button
                type="button"
                onClick={onReplay}
                className="btn-3d inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 text-white font-display font-extrabold text-2xl shadow-[0_6px_0_#15803d] cursor-pointer"
              >
                <RotateCcw className="w-6 h-6" />
                <span>CHƠI LẠI</span>
              </button>

              <button
                type="button"
                onClick={onGoHome}
                className="btn-3d inline-flex items-center gap-2 px-7 py-4 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-display font-extrabold text-2xl shadow-[0_6px_0_#7dd3fc] cursor-pointer"
              >
                <Home className="w-6 h-6" />
                <span>VỀ TRANG CHỦ</span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
