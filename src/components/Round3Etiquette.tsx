import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Lock, XCircle } from 'lucide-react';
import { ASSETS, POINTS_CORRECT, POINTS_WRONG, ROUND3_QUESTIONS } from '../data/gameData';
import type { GameMode } from '../types/game';
import { ScenarioIllustration } from './ItemIllustrations';

interface Round3EtiquetteProps {
  mode: GameMode;
  teamNames: [string, string];
  isPaused: boolean;
  onAnswer: (isCorrect: boolean, teamIndex: 0 | 1) => void;
  onComplete: () => void;
  onProgressChange: (answeredCount: number, totalCount: number) => void;
}

interface ClaimRecord {
  team: 0 | 1;
  isCorrect: boolean;
}

export const Round3Etiquette: React.FC<Round3EtiquetteProps> = ({
  mode,
  teamNames,
  isPaused,
  onAnswer,
  onComplete,
  onProgressChange,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [resolved, setResolved] = useState(false);
  const [claims, setClaims] = useState<Partial<Record<'true' | 'false', ClaimRecord>>>({});
  const [attemptedTeams, setAttemptedTeams] = useState<Record<0 | 1, boolean>>({
    0: false,
    1: false,
  });
  const [winnerTeam, setWinnerTeam] = useState<0 | 1 | null>(null);
  const [feedbackNote, setFeedbackNote] = useState('');
  const advanceTimerRef = useRef<number | null>(null);

  const situation = ROUND3_QUESTIONS[currentIndex];

  const clearTimer = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTimer();
  }, []);

  const goNext = () => {
    clearTimer();
    const nextIdx = currentIndex + 1;
    if (nextIdx >= ROUND3_QUESTIONS.length) {
      onComplete();
    } else {
      setCurrentIndex(nextIdx);
      setResolved(false);
      setClaims({});
      setAttemptedTeams({ 0: false, 1: false });
      setWinnerTeam(null);
      setFeedbackNote('');
    }
  };

  const handleChoose = (team: 0 | 1, answer: boolean) => {
    if (resolved || isPaused) return;
    if (mode === 'team' && attemptedTeams[team]) return;
    const key = answer ? 'true' : 'false';
    if (claims[key]) return; // Locked by rival team

    const isCorrect = answer === situation.correctAnswer;
    onAnswer(isCorrect, team);

    const nextClaims: Partial<Record<'true' | 'false', ClaimRecord>> = {
      ...claims,
      [key]: { team, isCorrect },
    };
    const nextAttempted = {
      ...attemptedTeams,
      [team]: true,
    };

    setClaims(nextClaims);
    setAttemptedTeams(nextAttempted);

    if (isCorrect) {
      setResolved(true);
      setWinnerTeam(team);
      onProgressChange(currentIndex + 1, ROUND3_QUESTIONS.length);
      setFeedbackNote('');
      clearTimer();
      advanceTimerRef.current = window.setTimeout(() => {
        if (!isPaused) goNext();
      }, 2400);
    } else if (mode === 'solo' || (nextAttempted[0] && nextAttempted[1])) {
      setResolved(true);
      setWinnerTeam(null);
      onProgressChange(currentIndex + 1, ROUND3_QUESTIONS.length);
      setFeedbackNote('');
      clearTimer();
      advanceTimerRef.current = window.setTimeout(() => {
        if (!isPaused) goNext();
      }, 2500);
    } else {
      const otherTeam: 0 | 1 = team === 0 ? 1 : 0;
      setFeedbackNote(
        `${teamNames[team]} chọn ${answer ? 'ĐÚNG' : 'SAI'} chưa đúng (-${POINTS_WRONG} điểm). Đáp án đã khóa — mời ${teamNames[otherTeam]} chọn đáp án còn lại!`,
      );
    }
  };

  useEffect(() => {
    if (isPaused) {
      clearTimer();
    } else if (resolved) {
      clearTimer();
      advanceTimerRef.current = window.setTimeout(() => {
        goNext();
      }, 1500);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPaused]);

  // Keyboard shortcuts for simultaneous 2-team play (A/S vs Left/Right)
  useEffect(() => {
    if (mode !== 'team') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || isPaused || resolved) return;
      const key = e.key.toLowerCase();
      if (key === 'a') handleChoose(0, true);
      else if (key === 's') handleChoose(0, false);
      else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleChoose(1, true);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleChoose(1, false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const renderDuelPanel = (team: 0 | 1) => {
    const isBlue = team === 0;
    const panelBorder = isBlue ? 'border-sky-200 shadow-[0_6px_0_#7dd3fc]' : 'border-orange-200 shadow-[0_6px_0_#fdba74]';
    const headerBg = isBlue ? 'bg-sky-500 shadow-[0_3px_0_#0369a1]' : 'bg-orange-500 shadow-[0_3px_0_#c2410c]';

    const renderBtn = (value: boolean, label: string, keyHint: string) => {
      const claimKey = value ? 'true' : 'false';
      const claim = claims[claimKey];
      const claimedByMe = claim?.team === team;
      const claimedByOther = claim && claim.team !== team;
      const isCorrectReveal = resolved && situation.correctAnswer === value;
      const disabled = isPaused || resolved || attemptedTeams[team] || Boolean(claim);

      let style = value
        ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 text-white shadow-[0_6px_0_#15803d]'
        : 'bg-gradient-to-b from-orange-400 to-rose-500 text-white shadow-[0_6px_0_#be123c]';

      if (claim) {
        style = claim.isCorrect
          ? 'bg-emerald-500 text-white shadow-[0_6px_0_#15803d] ring-4 ring-emerald-200'
          : 'bg-rose-50 text-rose-800 border-2 border-rose-300 opacity-85';
      } else if (isCorrectReveal) {
        style = 'bg-emerald-500 text-white shadow-[0_6px_0_#15803d] ring-4 ring-emerald-200';
      } else if (disabled) {
        style = 'bg-slate-100 text-slate-400 border-2 border-slate-200 opacity-70';
      }

      return (
        <button
          type="button"
          disabled={disabled}
          onClick={() => handleChoose(team, value)}
          className={`btn-3d py-4 px-3 rounded-2xl flex flex-col items-center justify-center gap-1 cursor-pointer disabled:cursor-not-allowed transition-all min-h-[96px] ${style}`}
        >
          <div className="flex items-center gap-2 font-display font-extrabold text-2xl sm:text-3xl">
            {claim?.isCorrect || isCorrectReveal ? (
              <CheckCircle2 className="w-7 h-7" />
            ) : claim && !claim.isCorrect ? (
              <XCircle className="w-7 h-7" />
            ) : claimedByOther ? (
              <Lock className="w-5 h-5" />
            ) : value ? (
              <CheckCircle2 className="w-7 h-7" />
            ) : (
              <XCircle className="w-7 h-7" />
            )}
            <span>{label}</span>
          </div>

          {claim ? (
            <span className="text-xs font-extrabold">
              {claimedByMe
                ? claim.isCorrect
                  ? `Đúng! +${POINTS_CORRECT} điểm`
                  : `Bạn đã chọn · Sai (-${POINTS_WRONG})`
                : `${teamNames[claim.team]} đã chọn`}
            </span>
          ) : (
            <span className="text-xs font-extrabold opacity-85">Phím [{keyHint}]</span>
          )}
        </button>
      );
    };

    return (
      <div className={`rounded-3xl bg-white border-2 ${panelBorder} p-4 flex flex-col gap-3`}>
        <div className={`flex items-center justify-between text-white rounded-2xl px-4 py-2 ${headerBg}`}>
          <div className="min-w-0">
            <div className="text-[11px] font-extrabold opacity-90 leading-none">
              {isBlue ? 'ĐỘI 1 · BÊN TRÁI' : 'ĐỘI 2 · BÊN PHẢI'}
            </div>
            <div className="font-display font-extrabold text-xl truncate">{teamNames[team]}</div>
          </div>
          <span className="text-xs font-extrabold bg-white/20 px-2.5 py-1 rounded-xl shrink-0">
            {attemptedTeams[team] && !resolved ? 'Đã chọn' : 'Sẵn sàng'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {renderBtn(true, 'ĐÚNG', isBlue ? 'A' : '←')}
          {renderBtn(false, 'SAI', isBlue ? 'S' : '→')}
        </div>
      </div>
    );
  };

  return (
    <main className="w-full max-w-[1280px] mx-auto px-3 sm:px-5 pb-6 flex-1 flex flex-col justify-center">
      <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-[0_8px_0_rgba(22,163,74,0.2),0_18px_36px_rgba(15,23,42,0.09)]">
        {/* Top Row: Round Info & Kid Mascot */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <img
              src={ASSETS.round3Kid}
              alt="Bạn nhỏ sử dụng máy tính đúng cách"
              referrerPolicy="no-referrer"
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover shadow-sm shrink-0"
            />
            <div>
              <div className="text-emerald-700 font-extrabold text-sm">
                Tình huống {currentIndex + 1} / {ROUND3_QUESTIONS.length}
              </div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 leading-tight">
                Vòng 3: Tay đua văn minh
              </h2>
            </div>
          </div>

          {mode === 'team' && (
            <div className="text-sm font-extrabold text-slate-600">
              Cả 2 đội cùng chọn · Đúng +{POINTS_CORRECT} · Sai -{POINTS_WRONG}
            </div>
          )}
        </div>

        {/* Scenario Body */}
        <div key={situation.id} className="mt-5 animate-card-pop">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            {/* Illustrated 3D Scenario Card */}
            <div className="md:col-span-4 flex justify-center">
              <div className="w-full max-w-[290px] aspect-square rounded-3xl overflow-hidden shadow-[0_10px_24px_rgba(15,23,42,0.16)] bg-white border-4 border-white ring-2 ring-sky-100">
                <ScenarioIllustration
                  sceneKey={situation.sceneKey}
                  alt={situation.statement}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Statement + Controls */}
            <div className="md:col-span-8 flex flex-col gap-4">
              <p className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 leading-snug">
                “{situation.statement}”
              </p>

              {/* In-progress partial feedback (team mode) */}
              {mode === 'team' && !resolved && feedbackNote && (
                <div
                  role="status"
                  className="animate-card-pop flex items-center gap-2.5 rounded-2xl bg-rose-500 text-white px-4 py-2.5 font-bold text-sm sm:text-base shadow-[0_4px_0_#be123c]"
                >
                  <XCircle className="w-5 h-5 shrink-0" />
                  <span>{feedbackNote}</span>
                </div>
              )}

              {mode === 'solo' && (
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    disabled={resolved || isPaused}
                    onClick={() => handleChoose(0, true)}
                    className={`btn-3d py-5 px-4 rounded-2xl font-display font-extrabold text-2xl sm:text-3xl flex items-center justify-center gap-2.5 cursor-pointer disabled:cursor-default transition-all ${
                      resolved
                        ? situation.correctAnswer === true
                          ? 'bg-emerald-500 text-white shadow-[0_6px_0_#15803d] ring-4 ring-emerald-200'
                          : claims.true
                            ? 'bg-rose-500 text-white shadow-[0_6px_0_#be123c] animate-car-shake'
                            : 'bg-slate-100 text-slate-400 opacity-65'
                        : 'bg-gradient-to-b from-emerald-400 to-emerald-600 text-white shadow-[0_6px_0_#15803d]'
                    }`}
                  >
                    <CheckCircle2 className="w-8 h-8" />
                    <span>ĐÚNG</span>
                  </button>

                  <button
                    type="button"
                    disabled={resolved || isPaused}
                    onClick={() => handleChoose(0, false)}
                    className={`btn-3d py-5 px-4 rounded-2xl font-display font-extrabold text-2xl sm:text-3xl flex items-center justify-center gap-2.5 cursor-pointer disabled:cursor-default transition-all ${
                      resolved
                        ? situation.correctAnswer === false
                          ? 'bg-emerald-500 text-white shadow-[0_6px_0_#15803d] ring-4 ring-emerald-200'
                          : claims.false
                            ? 'bg-rose-500 text-white shadow-[0_6px_0_#be123c] animate-car-shake'
                            : 'bg-slate-100 text-slate-400 opacity-65'
                        : 'bg-gradient-to-b from-orange-400 to-rose-500 text-white shadow-[0_6px_0_#be123c]'
                    }`}
                  >
                    <XCircle className="w-8 h-8" />
                    <span>SAI</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* 2-Team Simultaneous Split Panel */}
          {mode === 'team' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
              {renderDuelPanel(0)}
              {renderDuelPanel(1)}
            </div>
          )}
        </div>

        {/* Final Feedback Banner */}
        {resolved && (
          <div
            className={`animate-card-pop mt-5 rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-4 ${
              winnerTeam !== null
                ? 'bg-emerald-50 border-2 border-emerald-300 text-emerald-950'
                : 'bg-rose-50 border-2 border-rose-300 text-rose-950'
            }`}
          >
            <div className="flex-1 min-w-[220px]">
              <div className="font-display font-extrabold text-xl">
                {winnerTeam !== null
                  ? mode === 'team'
                    ? `${teamNames[winnerTeam]} trả lời chính xác! (+${POINTS_CORRECT} điểm)`
                    : `Tuyệt vời! Tay đua văn minh! (+${POINTS_CORRECT} điểm)`
                  : mode === 'team'
                    ? `Chưa đúng rồi! Đáp án đúng là ${situation.correctAnswer ? 'ĐÚNG' : 'SAI'}.`
                    : `Chưa đúng rồi! Đáp án đúng là ${situation.correctAnswer ? 'ĐÚNG' : 'SAI'}. (-${POINTS_WRONG} điểm)`}
              </div>
              <p className="font-bold text-base mt-1">{situation.explanation}</p>
            </div>

            <button
              type="button"
              onClick={goNext}
              className="btn-3d inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-display font-extrabold text-lg shadow-[0_4px_0_#15803d] cursor-pointer whitespace-nowrap"
            >
              <span>
                {currentIndex + 1 >= ROUND3_QUESTIONS.length ? 'Về đích!' : 'Tình huống tiếp'}
              </span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </main>
  );
};
