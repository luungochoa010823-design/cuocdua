import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Link2, Lock, XCircle } from 'lucide-react';
import { ASSETS, POINTS_CORRECT, POINTS_WRONG, ROUND2_QUESTIONS, shuffleArray } from '../data/gameData';
import type { GameMode, McqOption } from '../types/game';
import { ItemIllustration, ROUND2_MASCOT_3D } from './ItemIllustrations';

interface Round2ConnectProps {
  mode: GameMode;
  teamNames: [string, string];
  isPaused: boolean;
  onAnswer: (isCorrect: boolean, teamIndex: 0 | 1) => void;
  onComplete: () => void;
  onProgressChange: (answeredCount: number, totalCount: number) => void;
}

const OPTION_LABELS = ['A', 'B', 'C'] as const;
const TEAM1_KEYS = ['1', '2', '3'] as const;
const TEAM2_KEYS = ['7', '8', '9'] as const;

interface ClaimRecord {
  team: 0 | 1;
  isCorrect: boolean;
}

export const Round2Connect: React.FC<Round2ConnectProps> = ({
  mode,
  teamNames,
  isPaused,
  onAnswer,
  onComplete,
  onProgressChange,
}) => {
  const preparedQuestions = useMemo(
    () =>
      ROUND2_QUESTIONS.map((q) => ({
        ...q,
        shuffledOptions: shuffleArray(q.options) as McqOption[],
      })),
    [],
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [resolved, setResolved] = useState(false);
  const [claims, setClaims] = useState<Record<string, ClaimRecord>>({});
  const [attemptedTeams, setAttemptedTeams] = useState<Record<0 | 1, boolean>>({
    0: false,
    1: false,
  });
  const [winnerTeam, setWinnerTeam] = useState<0 | 1 | null>(null);
  const [feedbackNote, setFeedbackNote] = useState<string>('');
  const advanceTimerRef = useRef<number | null>(null);

  const question = preparedQuestions[currentIndex];
  const correctOptionIndex = question.shuffledOptions.findIndex(
    (o) => o.id === question.correctOptionId,
  );
  const correctDisplayLetter = OPTION_LABELS[correctOptionIndex] || 'A';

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
    if (nextIdx >= preparedQuestions.length) {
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

  const handleChoose = (team: 0 | 1, optionId: string) => {
    if (resolved || isPaused) return;
    if (mode === 'team' && attemptedTeams[team]) return; // 1 try per team per question
    if (claims[optionId]) return; // Option already chosen by the other team

    const isCorrect = optionId === question.correctOptionId;
    onAnswer(isCorrect, team);

    const nextClaims: Record<string, ClaimRecord> = {
      ...claims,
      [optionId]: { team, isCorrect },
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
      onProgressChange(currentIndex + 1, preparedQuestions.length);
      setFeedbackNote('');
      clearTimer();
      advanceTimerRef.current = window.setTimeout(() => {
        if (!isPaused) goNext();
      }, 2400);
    } else if (mode === 'solo' || (nextAttempted[0] && nextAttempted[1])) {
      setResolved(true);
      setWinnerTeam(null);
      onProgressChange(currentIndex + 1, preparedQuestions.length);
      setFeedbackNote('');
      clearTimer();
      advanceTimerRef.current = window.setTimeout(() => {
        if (!isPaused) goNext();
      }, 2500);
    } else {
      const otherTeam: 0 | 1 = team === 0 ? 1 : 0;
      const optIdx = question.shuffledOptions.findIndex((o) => o.id === optionId);
      const letter = OPTION_LABELS[optIdx] || '';
      setFeedbackNote(
        `${teamNames[team]} chọn ${letter} chưa đúng (-${POINTS_WRONG} điểm). Đáp án ${letter} đã khóa — mời ${teamNames[otherTeam]} chọn đáp án còn lại!`,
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

  // Keyboard shortcuts for simultaneous 2-team mode (1/2/3 vs 7/8/9)
  useEffect(() => {
    if (mode !== 'team') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || isPaused || resolved) return;
      const t1Idx = TEAM1_KEYS.indexOf(e.key as (typeof TEAM1_KEYS)[number]);
      if (t1Idx !== -1 && question.shuffledOptions[t1Idx]) {
        handleChoose(0, question.shuffledOptions[t1Idx].id);
        return;
      }
      const t2Idx = TEAM2_KEYS.indexOf(e.key as (typeof TEAM2_KEYS)[number]);
      if (t2Idx !== -1 && question.shuffledOptions[t2Idx]) {
        handleChoose(1, question.shuffledOptions[t2Idx].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const renderQuestionVisual = () => {
    if (question.id === 'r2_q1') {
      return (
        <>
          <div className="w-14 h-14 sm:w-16 sm:h-16 animate-float-slow">
            <ItemIllustration itemId="sw_game" alt="Phần mềm" />
          </div>
          <Link2 className="w-6 h-6 text-sky-500 shrink-0" />
          <div className="w-14 h-14 sm:w-16 sm:h-16 animate-float-slow" style={{ animationDelay: '0.4s' }}>
            <ItemIllustration itemId="hw_drive" alt="Ổ đĩa phần cứng" />
          </div>
        </>
      );
    }
    if (question.id === 'r2_q3') {
      return (
        <>
          <div className="w-14 h-14 sm:w-16 sm:h-16 animate-float-slow">
            <ItemIllustration itemId="hw_monitor" alt="Màn hình" />
          </div>
          <span className="font-display font-extrabold text-2xl text-emerald-500">+</span>
          <div className="w-14 h-14 sm:w-16 sm:h-16 animate-float-slow" style={{ animationDelay: '0.25s' }}>
            <ItemIllustration itemId="hw_case" alt="Thân máy" />
          </div>
          <span className="font-display font-extrabold text-2xl text-emerald-500">+</span>
          <div className="w-14 h-14 sm:w-16 sm:h-16 animate-float-slow" style={{ animationDelay: '0.5s' }}>
            <ItemIllustration itemId="sw_slides" alt="Phần mềm" />
          </div>
        </>
      );
    }
    if (question.id === 'r2_q4') {
      return (
        <>
          <div className="w-14 h-14 sm:w-16 sm:h-16 animate-float-slow">
            <ItemIllustration itemId="hw_monitor" alt="Phần cứng" />
          </div>
          <Link2 className="w-6 h-6 text-orange-400 shrink-0" />
          <div className="w-14 h-14 sm:w-16 sm:h-16 animate-float-slow" style={{ animationDelay: '0.35s' }}>
            <ItemIllustration itemId="hw_keyboard" alt="Bàn phím" />
          </div>
        </>
      );
    }
    return (
      <div className="w-20 h-16 sm:w-24 sm:h-20 animate-float-slow">
        <img
          src={ROUND2_MASCOT_3D}
          alt="Phần cứng và phần mềm phối hợp chặt chẽ"
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain drop-shadow-[0_6px_12px_rgba(15,23,42,0.18)]"
        />
      </div>
    );
  };

  const renderTeamOptionList = (team: 0 | 1) => {
    const isBlue = team === 0;
    const keys = isBlue ? TEAM1_KEYS : TEAM2_KEYS;
    const panelBorder = isBlue ? 'border-sky-200 shadow-[0_6px_0_#7dd3fc]' : 'border-orange-200 shadow-[0_6px_0_#fdba74]';
    const headerBg = isBlue ? 'bg-sky-500 shadow-[0_3px_0_#0369a1]' : 'bg-orange-500 shadow-[0_3px_0_#c2410c]';

    return (
      <div className={`rounded-3xl bg-white border-2 ${panelBorder} p-4 flex flex-col gap-3`}>
        <div className={`flex items-center justify-between text-white rounded-2xl px-4 py-2 ${headerBg}`}>
          <div className="min-w-0">
            <div className="text-[11px] font-extrabold opacity-90 leading-none">
              {isBlue ? 'ĐỘI 1 · PHÍM 1 / 2 / 3' : 'ĐỘI 2 · PHÍM 7 / 8 / 9'}
            </div>
            <div className="font-display font-extrabold text-xl truncate">
              {teamNames[team]}
            </div>
          </div>
          <span className="text-xs font-extrabold bg-white/20 px-2.5 py-1 rounded-xl shrink-0">
            {attemptedTeams[team] && !resolved ? 'Đã chọn' : 'Sẵn sàng'}
          </span>
        </div>

        <div className="flex flex-col gap-2.5">
          {question.shuffledOptions.map((opt, idx) => {
            const displayLetter = OPTION_LABELS[idx];
            const claim = claims[opt.id];
            const claimedByMe = claim?.team === team;
            const claimedByOther = claim && claim.team !== team;
            const isCorrect = opt.id === question.correctOptionId;
            const disabled = isPaused || resolved || attemptedTeams[team] || Boolean(claim);

            let btnStyle = isBlue
              ? 'bg-sky-50 hover:bg-sky-100 border-sky-200 text-slate-900 shadow-[0_4px_0_#bae6fd]'
              : 'bg-orange-50 hover:bg-orange-100 border-orange-200 text-slate-900 shadow-[0_4px_0_#fed7aa]';
            let badgeStyle = isBlue ? 'bg-sky-500 text-white' : 'bg-orange-500 text-white';

            if (claim) {
              if (claim.isCorrect) {
                btnStyle = 'bg-emerald-500 border-emerald-600 text-white shadow-[0_4px_0_#15803d]';
                badgeStyle = 'bg-white text-emerald-700';
              } else {
                btnStyle = 'bg-rose-50 border-rose-300 text-rose-800 opacity-85';
                badgeStyle = 'bg-rose-500 text-white';
              }
            } else if (resolved && isCorrect) {
              btnStyle = 'bg-emerald-500 border-emerald-600 text-white shadow-[0_4px_0_#15803d]';
              badgeStyle = 'bg-white text-emerald-700';
            } else if (disabled) {
              btnStyle = 'bg-slate-100 border-slate-200 text-slate-400 opacity-70';
              badgeStyle = 'bg-slate-300 text-slate-600';
            }

            return (
              <button
                key={`${team}-${opt.id}`}
                type="button"
                disabled={disabled}
                onClick={() => handleChoose(team, opt.id)}
                className={`btn-3d w-full flex items-center gap-3 px-3.5 py-3 rounded-2xl border-2 text-left transition-all cursor-pointer disabled:cursor-not-allowed ${btnStyle}`}
              >
                <span
                  className={`w-10 h-10 rounded-xl font-display font-extrabold text-xl flex items-center justify-center shrink-0 ${badgeStyle}`}
                >
                  {displayLetter}
                </span>

                <div className="flex-1 min-w-0">
                  <div className="font-extrabold text-base sm:text-lg leading-snug">
                    {opt.text}
                  </div>
                  {claim && (
                    <div className="text-xs font-extrabold mt-0.5 flex items-center gap-1">
                      {claimedByOther && <Lock className="w-3.5 h-3.5" />}
                      <span>
                        {claimedByMe
                          ? claim.isCorrect
                            ? `Đúng! +${POINTS_CORRECT} điểm`
                            : `Bạn đã chọn · Sai (-${POINTS_WRONG})`
                          : `${teamNames[claim.team]} đã chọn`}
                      </span>
                    </div>
                  )}
                </div>

                {!claim && !resolved && (
                  <span className="text-[11px] font-extrabold opacity-65 shrink-0 hidden sm:inline">
                    [{keys[idx]}]
                  </span>
                )}
                {(claim?.isCorrect || (resolved && isCorrect)) && (
                  <CheckCircle2 className="w-6 h-6 shrink-0 text-white" />
                )}
                {claim && !claim.isCorrect && (
                  <XCircle className="w-6 h-6 shrink-0 text-rose-500" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <main className="w-full max-w-[1280px] mx-auto px-3 sm:px-5 pb-6 flex-1 flex flex-col justify-center">
      <div className="bg-white rounded-3xl overflow-hidden shadow-[0_8px_0_rgba(14,165,233,0.2),0_18px_36px_rgba(15,23,42,0.09)]">
        {/* Tech Track Banner */}
        <div className="relative h-28 sm:h-36 bg-sky-200 overflow-hidden">
          <img
            src={ASSETS.round2Track}
            alt="Đường đua công nghệ"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/20 to-transparent flex items-end justify-between p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex w-14 h-14 rounded-2xl bg-white/95 p-1.5 shadow-lg animate-float-slow shrink-0">
                <img
                  src={ROUND2_MASCOT_3D}
                  alt="Biểu tượng kết nối phần cứng và phần mềm"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <div className="text-amber-300 font-extrabold text-sm">
                  Câu {currentIndex + 1} / {preparedQuestions.length}
                </div>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white drop-shadow">
                  Vòng 2: Bí mật kết nối
                </h2>
              </div>
            </div>

            {mode === 'team' && (
              <div className="hidden sm:block text-white font-extrabold text-sm bg-slate-900/45 px-3.5 py-1.5 rounded-xl backdrop-blur-xs">
                Đúng +{POINTS_CORRECT} · Sai -{POINTS_WRONG}
              </div>
            )}
          </div>
        </div>

        {/* Question Body */}
        <div key={question.id} className="p-4 sm:p-6 animate-card-pop">
          <div className="flex items-center justify-center gap-3 sm:gap-5 mb-2.5">
            {renderQuestionVisual()}
          </div>

          <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 leading-snug text-center max-w-4xl mx-auto">
            {question.question}
          </h3>

          {/* In-progress partial feedback (when 1 team picked wrong in head-to-head) */}
          {mode === 'team' && !resolved && feedbackNote && (
            <div
              role="status"
              className="animate-card-pop max-w-4xl mx-auto mt-4 flex items-center gap-2.5 rounded-2xl bg-rose-500 text-white px-4 py-2.5 font-bold text-sm sm:text-base shadow-[0_4px_0_#be123c]"
            >
              <XCircle className="w-5 h-5 shrink-0" />
              <span>{feedbackNote}</span>
            </div>
          )}

          {/* Answer Panels */}
          {mode === 'team' ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-5">
              {renderTeamOptionList(0)}
              {renderTeamOptionList(1)}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 mt-6 max-w-3xl mx-auto">
              {question.shuffledOptions.map((opt, idx) => {
                const displayLetter = OPTION_LABELS[idx];
                const claim = claims[opt.id];
                const isCorrect = opt.id === question.correctOptionId;

                let buttonStyle =
                  'bg-sky-50 hover:bg-sky-100 border-sky-200 text-slate-900 shadow-[0_5px_0_#bae6fd]';
                let badgeStyle = 'bg-sky-500 text-white';

                if (resolved) {
                  if (isCorrect) {
                    buttonStyle =
                      'bg-emerald-500 border-emerald-600 text-white shadow-[0_5px_0_#15803d]';
                    badgeStyle = 'bg-white text-emerald-700';
                  } else if (claim && !claim.isCorrect) {
                    buttonStyle =
                      'bg-rose-500 border-rose-600 text-white shadow-[0_5px_0_#be123c] animate-car-shake';
                    badgeStyle = 'bg-white text-rose-700';
                  } else {
                    buttonStyle = 'bg-slate-100 border-slate-200 text-slate-400 opacity-75';
                    badgeStyle = 'bg-slate-300 text-slate-600';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={resolved || isPaused}
                    onClick={() => handleChoose(0, opt.id)}
                    className={`btn-3d w-full flex items-center gap-4 px-5 py-4 rounded-2xl border-2 text-left transition-all cursor-pointer disabled:cursor-default ${buttonStyle}`}
                  >
                    <span
                      className={`w-11 h-11 rounded-xl font-display font-extrabold text-2xl flex items-center justify-center shrink-0 ${badgeStyle}`}
                    >
                      {displayLetter}
                    </span>
                    <span className="font-extrabold text-lg sm:text-xl leading-snug flex-1">
                      {opt.text}
                    </span>
                    {resolved && isCorrect && <CheckCircle2 className="w-7 h-7 shrink-0 text-white" />}
                    {resolved && claim && !claim.isCorrect && (
                      <XCircle className="w-7 h-7 shrink-0 text-white" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Final Explanation Banner */}
          {resolved && (
            <div
              className={`animate-card-pop max-w-4xl mx-auto mt-5 rounded-2xl px-5 py-4 flex flex-wrap items-center justify-between gap-4 ${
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
                      : `Chính xác! Xe đang tăng tốc! (+${POINTS_CORRECT} điểm)`
                    : mode === 'team'
                      ? `Chưa đội nào đúng! Đáp án đúng là ${correctDisplayLetter}.`
                      : `Chưa chính xác! Đáp án đúng là ${correctDisplayLetter}. (-${POINTS_WRONG} điểm)`}
                </div>
                <p className="font-bold text-base mt-1">{question.explanation}</p>
              </div>

              <button
                type="button"
                onClick={goNext}
                className="btn-3d inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-sky-600 text-white font-display font-extrabold text-lg shadow-[0_4px_0_#0369a1] cursor-pointer whitespace-nowrap"
              >
                <span>
                  {currentIndex + 1 >= preparedQuestions.length ? 'Xong vòng 2' : 'Câu tiếp'}
                </span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};
