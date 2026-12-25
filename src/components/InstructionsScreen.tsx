import React from 'react';
import { ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react';
import { ASSETS, POINTS_CORRECT, POINTS_WRONG } from '../data/gameData';
import type { GameMode } from '../types/game';
import { ItemIllustration, ROUND2_MASCOT_3D } from './ItemIllustrations';

interface InstructionsScreenProps {
  mode: GameMode;
  playerNames: [string, string];
  onBack: () => void;
  onStartRound1: () => void;
}

export const InstructionsScreen: React.FC<InstructionsScreenProps> = ({
  mode,
  playerNames,
  onBack,
  onStartRound1,
}) => {
  return (
    <main className="w-full max-w-[1080px] mx-auto px-4 py-4 flex-1 flex flex-col justify-center">
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-[0_8px_0_rgba(14,165,233,0.18),0_18px_36px_rgba(15,23,42,0.08)]">
        <div className="text-center max-w-2xl mx-auto">
          <div className="text-sm font-extrabold text-sky-700 mb-1">
            {mode === 'team'
              ? `Đội 1: ${playerNames[0]} · Đội 2: ${playerNames[1]}`
              : `Tay đua: ${playerNames[0]}`}
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-900">
            Luật chơi cuộc đua
          </h1>
          <p className="text-slate-600 font-bold text-base sm:text-lg mt-1">
            Hoàn thành cả 3 vòng thử thách để đưa xe vượt qua vạch đích!
          </p>
        </div>

        {/* Core Rules Strip with 3D Cartoon Icons */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mt-7">
          <div className="rounded-2xl bg-sky-50 border border-sky-200/80 p-4 text-center flex flex-col items-center">
            <div className="w-20 h-20 flex items-center justify-center mb-2 animate-float-slow">
              <img
                src="/src/assets/images/3d/rule_3rounds_3d.png"
                alt="3 vòng thi"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain drop-shadow-[0_6px_10px_rgba(14,165,233,0.28)]"
              />
            </div>
            <div className="font-display font-extrabold text-xl text-sky-950">3 vòng thi</div>
            <div className="text-sm font-bold text-sky-800/80 mt-0.5">Kéo thả · Trắc nghiệm · Đúng/Sai</div>
          </div>

          <div className="rounded-2xl bg-amber-50 border border-amber-200/80 p-4 text-center flex flex-col items-center">
            <div className="w-20 h-20 flex items-center justify-center mb-2 animate-float-slow" style={{ animationDelay: '0.2s' }}>
              <img
                src="/src/assets/images/3d/rule_timer_3d.png"
                alt="60 giây mỗi vòng"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain drop-shadow-[0_6px_10px_rgba(234,179,8,0.28)]"
              />
            </div>
            <div className="font-display font-extrabold text-xl text-amber-950 tabular-nums">60 giây / vòng</div>
            <div className="text-sm font-bold text-amber-800/80 mt-0.5">Hết giờ tự động qua vòng</div>
          </div>

          <div className="rounded-2xl bg-emerald-50 border border-emerald-200/80 p-4 text-center flex flex-col items-center">
            <div className="w-20 h-20 flex items-center justify-center mb-2 animate-float-slow" style={{ animationDelay: '0.4s' }}>
              <img
                src="/src/assets/images/3d/rule_plus_3d.png"
                alt={`Đúng cộng ${POINTS_CORRECT} điểm`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain drop-shadow-[0_6px_10px_rgba(16,185,129,0.28)]"
              />
            </div>
            <div className="font-display font-extrabold text-xl text-emerald-950 tabular-nums">
              Đúng: +{POINTS_CORRECT} điểm
            </div>
            <div className="text-sm font-bold text-emerald-800/80 mt-0.5">Xe tăng tốc về phía trước</div>
          </div>

          <div className="rounded-2xl bg-orange-50 border border-orange-200/80 p-4 text-center flex flex-col items-center">
            <div className="w-20 h-20 flex items-center justify-center mb-2 animate-float-slow" style={{ animationDelay: '0.6s' }}>
              <img
                src="/src/assets/images/3d/rule_minus_3d.png"
                alt={`Sai trừ ${POINTS_WRONG} điểm`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain drop-shadow-[0_6px_10px_rgba(249,115,22,0.28)]"
              />
            </div>
            <div className="font-display font-extrabold text-xl text-orange-950 tabular-nums">
              Sai: -{POINTS_WRONG} điểm
            </div>
            <div className="text-sm font-bold text-orange-800/80 mt-0.5">Điểm tối thiểu là 0</div>
          </div>
        </div>

        {/* 3 Rounds Preview with 3D Cartoon Artwork */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="rounded-2xl bg-sky-50/70 p-4 border border-sky-200/80 flex items-center gap-3.5">
            <div className="w-16 h-16 shrink-0 flex items-center justify-center">
              <ItemIllustration itemId="hw_keyboard" alt="Vòng 1" />
            </div>
            <div>
              <div className="font-display font-extrabold text-lg text-sky-700 leading-tight">Vòng 1: Phân loại thần tốc</div>
              <p className="text-sm font-bold text-slate-600 mt-1">
                Kéo thả hoặc nhấn chọn 15 thẻ vào đúng nhà xe PHẦN CỨNG hoặc PHẦN MỀM.
              </p>
            </div>
          </div>
          <div className="rounded-2xl bg-orange-50/70 p-4 border border-orange-200/80 flex items-center gap-3.5">
            <div className="w-16 h-16 shrink-0 flex items-center justify-center">
              <img
                src={ROUND2_MASCOT_3D}
                alt="Vòng 2"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain drop-shadow-sm"
              />
            </div>
            <div>
              <div className="font-display font-extrabold text-lg text-orange-600 leading-tight">Vòng 2: Bí mật kết nối</div>
              <p className="text-sm font-bold text-slate-600 mt-1">
                Trả lời 5 câu hỏi trắc nghiệm về mối quan hệ giữa phần cứng và phần mềm.
              </p>
            </div>
          </div>
          <div className="rounded-2xl bg-emerald-50/70 p-4 border border-emerald-200/80 flex items-center gap-3.5">
            <img
              src={ASSETS.round3Kid}
              alt="Vòng 3"
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-2xl object-cover shadow-sm shrink-0"
            />
            <div>
              <div className="font-display font-extrabold text-lg text-emerald-700 leading-tight">Vòng 3: Tay đua văn minh</div>
              <p className="text-sm font-bold text-slate-600 mt-1">
                Chọn ĐÚNG hoặc SAI cho 6 tình huống sử dụng máy tính an toàn.
              </p>
            </div>
          </div>
        </div>

        {mode === 'team' && (
          <div className="mt-5 flex items-center gap-3 rounded-2xl bg-sky-50 px-4 py-3 text-sky-900 font-bold text-sm sm:text-base">
            <ShieldCheck className="w-6 h-6 text-sky-600 shrink-0" />
            <span>
              Chế độ 2 đội đối kháng: Cả 2 đội hiển thị song song để cùng chọn 1 lần. Đáp án đội này đã chọn sẽ bị khóa với đội kia. Có thể bấm chuột trực tiếp hoặc dùng phím tắt trên bàn phím (Đội 1 bên trái · Đội 2 bên phải).
            </span>
          </div>
        )}

        {/* Notice */}
        <div className="mt-4 flex items-center justify-center gap-2 text-sm font-bold text-slate-500">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span>Điểm tối thiểu luôn là 0, không bao giờ bị điểm âm.</span>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 mt-7">
          <button
            type="button"
            onClick={onBack}
            className="btn-3d inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-display font-extrabold text-xl shadow-[0_5px_0_#cbd5e1] cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>QUAY LẠI</span>
          </button>

          <button
            type="button"
            onClick={onStartRound1}
            className="btn-3d inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 text-white font-display font-extrabold text-2xl shadow-[0_6px_0_#15803d] cursor-pointer"
          >
            <span>🏁</span>
            <span>BẮT ĐẦU VÒNG 1</span>
          </button>
        </div>
      </div>
    </main>
  );
};
