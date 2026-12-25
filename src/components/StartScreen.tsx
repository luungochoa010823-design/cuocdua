import React, { useState } from 'react';
import { Flag, Music, Users, User, Volume2, VolumeX } from 'lucide-react';
import { ASSETS } from '../data/gameData';
import type { GameMode } from '../types/game';
import { TransparentCar } from './TransparentCar';

interface StartScreenProps {
  initialMode: GameMode;
  initialSoloName: string;
  initialTeam1Name: string;
  initialTeam2Name: string;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  onStart: (mode: GameMode, names: [string, string]) => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({
  initialMode,
  initialSoloName,
  initialTeam1Name,
  initialTeam2Name,
  musicEnabled,
  sfxEnabled,
  onToggleMusic,
  onToggleSfx,
  onStart,
}) => {
  const [mode, setMode] = useState<GameMode>(initialMode);
  const [soloName, setSoloName] = useState(initialSoloName);
  const [team1Name, setTeam1Name] = useState(initialTeam1Name);
  const [team2Name, setTeam2Name] = useState(initialTeam2Name);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'solo') {
      const cleaned = soloName.trim();
      if (!cleaned) {
        setErrorMsg('Em hãy nhập tên học sinh trước khi bắt đầu cuộc đua nhé!');
        return;
      }
      setErrorMsg('');
      onStart('solo', [cleaned, '']);
    } else {
      const t1 = team1Name.trim();
      const t2 = team2Name.trim();
      if (!t1 || !t2) {
        setErrorMsg('Hãy nhập đầy đủ tên của cả Đội 1 và Đội 2 trước khi xuất phát nhé!');
        return;
      }
      setErrorMsg('');
      onStart('team', [t1, t2]);
    }
  };

  return (
    <div className="min-h-screen sky-backdrop flex flex-col justify-between">
      {/* Subtle Top Audio Controls */}
      <div className="w-full max-w-[1280px] mx-auto px-4 pt-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm font-extrabold text-sky-900">
          <span>Tin học lớp 4</span>
          <span aria-hidden="true">·</span>
          <span className="text-sky-700">Bài 1: Phần cứng và phần mềm máy tính</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleMusic}
            className={`btn-3d inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap ${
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
            className={`btn-3d inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap ${
              sfxEnabled
                ? 'bg-white text-sky-700 shadow-[0_3px_0_#bae6fd]'
                : 'bg-slate-200 text-slate-600 shadow-[0_3px_0_#cbd5e1]'
            }`}
          >
            {sfxEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span>{sfxEnabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt'}</span>
          </button>
        </div>
      </div>

      {/* Main Hero & Registration Split */}
      <main className="w-full max-w-[1280px] mx-auto px-4 py-5 flex-1 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Showcase: Vibrant 3D Racetrack Hero */}
          <div className="lg:col-span-7 flex flex-col justify-between bg-white rounded-3xl p-4 sm:p-5 shadow-[0_8px_0_rgba(14,165,233,0.2),0_18px_36px_rgba(15,23,42,0.1)]">
            <div className="relative rounded-2xl overflow-hidden aspect-[16/10] bg-sky-200">
              <img
                src={ASSETS.heroTrack}
                alt="Đường đua xe hoạt hình đầy màu sắc"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              {/* Bottom gradient scrim with title */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent flex flex-col justify-end p-5 sm:p-6">
                <div className="flex items-center gap-3 mb-1">
                  <div className="w-11 h-11 rounded-2xl bg-amber-400 flex items-center justify-center shadow-[0_3px_0_#ca8a04] shrink-0">
                    <Flag className="w-6 h-6 text-slate-900" />
                  </div>
                  <span className="text-amber-300 font-extrabold text-sm sm:text-base drop-shadow">
                    Bộ sách Kết nối tri thức với cuộc sống
                  </span>
                </div>
                <h1 className="font-display font-extrabold text-3xl sm:text-4xl xl:text-5xl text-white leading-[1.08] drop-shadow-[0_3px_0_rgba(15,23,42,0.65)] text-balance">
                  CUỘC ĐUA PHẦN CỨNG – PHẦN MỀM
                </h1>
                <p className="text-sky-100 font-bold text-base sm:text-lg mt-2 drop-shadow">
                  Sẵn sàng tăng tốc khám phá thế giới máy tính?
                </p>
              </div>
            </div>

            {/* Two Cartoon Cars parked at Starting Line */}
            <div className="mt-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-emerald-500 to-emerald-600 p-2.5 shadow-inner">
              <div className="relative rounded-xl bg-slate-700 border-y-4 border-white px-4 py-3 flex items-center justify-around overflow-hidden">
                <div className="absolute left-4 top-0 bottom-0 w-2 bg-amber-300 opacity-85" />
                <div className="absolute right-0 top-0 bottom-0 w-4 checkered-pattern" />

                <div className="flex flex-col items-center z-10 animate-car-idle">
                  <TransparentCar variant="blue" className="w-28 sm:w-36 h-auto" alt="Xe đua xanh dương" />
                  <span className="text-xs font-extrabold text-sky-200 mt-1">XE XANH DƯƠNG</span>
                </div>

                <div className="hidden sm:flex flex-col items-center z-10 text-amber-300 font-display font-extrabold text-2xl">
                  VS
                </div>

                <div
                  className="flex flex-col items-center z-10 animate-car-idle"
                  style={{ animationDelay: '0.4s' }}
                >
                  <TransparentCar variant="orange" className="w-28 sm:w-36 h-auto" alt="Xe đua cam" />
                  <span className="text-xs font-extrabold text-orange-200 mt-1">XE CAM</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Form Panel: Mode + Player Names */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-7 shadow-[0_8px_0_rgba(249,115,22,0.18),0_18px_36px_rgba(15,23,42,0.1)] flex flex-col justify-between gap-5"
          >
            <div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
                Đăng ký đường đua
              </h2>
              <p className="text-slate-600 font-bold text-sm sm:text-base mt-1">
                Chọn chế độ chơi và nhập tên để xe xuất phát nhé!
              </p>

              {/* Mode Selector */}
              <div className="mt-5">
                <div className="text-sm font-extrabold text-slate-700 mb-2">Chọn chế độ chơi</div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('solo');
                      setErrorMsg('');
                    }}
                    className={`btn-3d flex flex-col items-center justify-center gap-1.5 py-3.5 px-3 rounded-2xl font-extrabold cursor-pointer ${
                      mode === 'solo'
                        ? 'bg-sky-500 text-white shadow-[0_5px_0_#0369a1]'
                        : 'bg-sky-50 text-sky-900 shadow-[0_4px_0_#bae6fd] hover:bg-sky-100'
                    }`}
                  >
                    <User className="w-6 h-6" />
                    <span className="text-sm sm:text-base whitespace-nowrap">1 NGƯỜI</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMode('team');
                      setErrorMsg('');
                    }}
                    className={`btn-3d flex flex-col items-center justify-center gap-1.5 py-3.5 px-3 rounded-2xl font-extrabold cursor-pointer ${
                      mode === 'team'
                        ? 'bg-orange-500 text-white shadow-[0_5px_0_#c2410c]'
                        : 'bg-orange-50 text-orange-900 shadow-[0_4px_0_#fed7aa] hover:bg-orange-100'
                    }`}
                  >
                    <Users className="w-6 h-6" />
                    <span className="text-sm sm:text-base whitespace-nowrap">2 ĐỘI</span>
                  </button>
                </div>
              </div>

              {/* Name Inputs */}
              <div className="mt-5 space-y-4">
                {mode === 'solo' ? (
                  <div>
                    <label
                      htmlFor="solo-name"
                      className="block text-sm font-extrabold text-slate-700 mb-1.5"
                    >
                      Tên học sinh
                    </label>
                    <input
                      id="solo-name"
                      type="text"
                      maxLength={32}
                      value={soloName}
                      onChange={(e) => {
                        setSoloName(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="Ví dụ: Nguyễn Minh Anh"
                      className="w-full px-4 py-3.5 rounded-2xl bg-sky-50 border-2 border-sky-200 focus:border-sky-500 focus:bg-white focus:outline-none text-slate-900 font-extrabold text-lg transition-colors"
                    />
                  </div>
                ) : (
                  <>
                    <div>
                      <label
                        htmlFor="team1-name"
                        className="block text-sm font-extrabold text-sky-800 mb-1.5"
                      >
                        Tên đội 1 (Xe xanh dương)
                      </label>
                      <input
                        id="team1-name"
                        type="text"
                        maxLength={28}
                        value={team1Name}
                        onChange={(e) => {
                          setTeam1Name(e.target.value);
                          if (errorMsg) setErrorMsg('');
                        }}
                        placeholder="Ví dụ: Đội Tia Chớp"
                        className="w-full px-4 py-3 rounded-2xl bg-sky-50 border-2 border-sky-300 focus:border-sky-600 focus:bg-white focus:outline-none text-slate-900 font-extrabold text-lg transition-colors"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="team2-name"
                        className="block text-sm font-extrabold text-orange-800 mb-1.5"
                      >
                        Tên đội 2 (Xe cam)
                      </label>
                      <input
                        id="team2-name"
                        type="text"
                        maxLength={28}
                        value={team2Name}
                        onChange={(e) => {
                          setTeam2Name(e.target.value);
                          if (errorMsg) setErrorMsg('');
                        }}
                        placeholder="Ví dụ: Đội Siêu Tốc"
                        className="w-full px-4 py-3 rounded-2xl bg-orange-50 border-2 border-orange-300 focus:border-orange-600 focus:bg-white focus:outline-none text-slate-900 font-extrabold text-lg transition-colors"
                      />
                    </div>
                  </>
                )}

                {errorMsg && (
                  <p
                    role="alert"
                    className="text-sm font-extrabold text-rose-700 bg-rose-50 border-2 border-rose-200 rounded-xl px-3.5 py-2.5"
                  >
                    {errorMsg}
                  </p>
                )}
              </div>
            </div>

            {/* Start Button */}
            <div className="pt-2">
              <button
                type="submit"
                className="btn-3d w-full py-4 px-6 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 text-white font-display font-extrabold text-2xl shadow-[0_6px_0_#15803d,0_12px_20px_rgba(22,163,74,0.28)] cursor-pointer flex items-center justify-center gap-2.5"
              >
                <span>🏁</span>
                <span>BẮT ĐẦU CUỘC ĐUA</span>
              </button>
              <p className="text-center text-xs font-bold text-slate-400 mt-3">
                Không cần đăng nhập · Lưu tiến trình tự động trên trình duyệt
              </p>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};
