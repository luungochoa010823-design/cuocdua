import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Lock, Sparkles, XCircle } from 'lucide-react';
import { POINTS_CORRECT, POINTS_WRONG, ROUND1_ITEMS, shuffleArray } from '../data/gameData';
import type { CategoryType, GameMode, SortItem } from '../types/game';
import { ItemIllustration } from './ItemIllustrations';

interface Round1SortProps {
  mode: GameMode;
  teamNames: [string, string];
  isPaused: boolean;
  onAttempt: (isCorrect: boolean, teamIndex: 0 | 1) => void;
  onComplete: () => void;
  onProgressChange: (solvedCount: number, totalCount: number) => void;
}

interface FeedbackBanner {
  type: 'correct' | 'wrong';
  title: string;
  detail: string;
}

interface ClaimRecord {
  team: 0 | 1;
  isCorrect: boolean;
}

export const Round1Sort: React.FC<Round1SortProps> = ({
  mode,
  teamNames,
  isPaused,
  onAttempt,
  onComplete,
  onProgressChange,
}) => {
  const initialDeck = useMemo(() => shuffleArray(ROUND1_ITEMS), []);
  const itemMap = useMemo(() => {
    const map = new Map<string, SortItem>();
    ROUND1_ITEMS.forEach((item) => map.set(item.id, item));
    return map;
  }, []);

  // --- Solo state ---
  const [remainingIds, setRemainingIds] = useState<string[]>(() => initialDeck.map((i) => i.id));
  const [hardwarePlaced, setHardwarePlaced] = useState<SortItem[]>([]);
  const [softwarePlaced, setSoftwarePlaced] = useState<SortItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [hoverGarage, setHoverGarage] = useState<CategoryType | null>(null);
  const [wrongCardId, setWrongCardId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackBanner | null>(null);
  const [finished, setFinished] = useState(false);

  // --- Competitive 2-team head-to-head state ---
  const [duelIndex, setDuelIndex] = useState(0);
  const [duelResolved, setDuelResolved] = useState(false);
  const [duelClaims, setDuelClaims] = useState<Partial<Record<CategoryType, ClaimRecord>>>({});
  const [duelAttemptedTeams, setDuelAttemptedTeams] = useState<Record<0 | 1, boolean>>({
    0: false,
    1: false,
  });
  const [teamWins, setTeamWins] = useState<[number, number]>([0, 0]);
  const advanceTimerRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTimer();
  }, []);

  // ---------------- SOLO LOGIC ----------------
  const remainingItems = remainingIds
    .map((id) => itemMap.get(id))
    .filter((i): i is SortItem => Boolean(i));

  const classifyItemSolo = (itemId: string, targetGarage: CategoryType) => {
    if (isPaused || finished) return;
    if (!remainingIds.includes(itemId)) return;

    const item = itemMap.get(itemId);
    if (!item) return;

    const isCorrect = item.category === targetGarage;
    onAttempt(isCorrect, 0);
    setSelectedId(null);
    setDraggedId(null);
    setHoverGarage(null);

    if (isCorrect) {
      setFeedback({
        type: 'correct',
        title: `Chính xác! +${POINTS_CORRECT} điểm (${item.name})`,
        detail:
          targetGarage === 'hardware'
            ? 'Đúng rồi! Đây là thiết bị PHẦN CỨNG.'
            : 'Đúng rồi! Đây là chương trình PHẦN MỀM.',
      });

      const nextRemaining = remainingIds.filter((id) => id !== itemId);
      setRemainingIds(nextRemaining);
      if (targetGarage === 'hardware') {
        setHardwarePlaced((prev) => [...prev, item]);
      } else {
        setSoftwarePlaced((prev) => [...prev, item]);
      }

      const solvedCount = ROUND1_ITEMS.length - nextRemaining.length;
      onProgressChange(solvedCount, ROUND1_ITEMS.length);

      if (nextRemaining.length === 0) {
        setFinished(true);
        advanceTimerRef.current = window.setTimeout(() => {
          onComplete();
        }, 900);
      }
    } else {
      setWrongCardId(itemId);
      setFeedback({
        type: 'wrong',
        title: `Chưa đúng rồi! -${POINTS_WRONG} điểm (${item.name})`,
        detail: item.explanationWrong,
      });
      window.setTimeout(() => {
        setWrongCardId((prev) => (prev === itemId ? null : prev));
      }, 550);
    }
  };

  // ---------------- HEAD-TO-HEAD 2-TEAM LOGIC ----------------
  const duelItem = initialDeck[duelIndex];

  const advanceDuel = () => {
    clearTimer();
    const nextIdx = duelIndex + 1;
    if (nextIdx >= initialDeck.length) {
      setFinished(true);
      onComplete();
    } else {
      setDuelIndex(nextIdx);
      setDuelResolved(false);
      setDuelClaims({});
      setDuelAttemptedTeams({ 0: false, 1: false });
      setFeedback(null);
    }
  };

  const handleDuelChoose = (team: 0 | 1, category: CategoryType) => {
    if (mode !== 'team' || isPaused || finished || duelResolved || !duelItem) return;
    if (duelAttemptedTeams[team]) return; // Team already tried this item
    if (duelClaims[category]) return; // Option already chosen by the other team

    const isCorrect = duelItem.category === category;
    onAttempt(isCorrect, team);

    const nextClaims: Partial<Record<CategoryType, ClaimRecord>> = {
      ...duelClaims,
      [category]: { team, isCorrect },
    };
    const nextAttempted = {
      ...duelAttemptedTeams,
      [team]: true,
    };

    setDuelClaims(nextClaims);
    setDuelAttemptedTeams(nextAttempted);

    if (isCorrect) {
      setDuelResolved(true);
      setTeamWins((prev) => (team === 0 ? [prev[0] + 1, prev[1]] : [prev[0], prev[1] + 1]));
      onProgressChange(duelIndex + 1, initialDeck.length);
      setFeedback({
        type: 'correct',
        title: `${teamNames[team]} nhanh tay và chính xác! +${POINTS_CORRECT} điểm`,
        detail:
          category === 'hardware'
            ? `${duelItem.name} là thiết bị PHẦN CỨNG.`
            : `${duelItem.name} là chương trình PHẦN MỀM.`,
      });
      clearTimer();
      advanceTimerRef.current = window.setTimeout(() => {
        if (!isPaused) advanceDuel();
      }, 1500);
    } else {
      const bothTried = nextAttempted[0] && nextAttempted[1];
      if (bothTried) {
        setDuelResolved(true);
        onProgressChange(duelIndex + 1, initialDeck.length);
        setFeedback({
          type: 'wrong',
          title: `Cả 2 đội đều chưa đúng! (-${POINTS_WRONG} điểm)`,
          detail: duelItem.explanationWrong,
        });
        clearTimer();
        advanceTimerRef.current = window.setTimeout(() => {
          if (!isPaused) advanceDuel();
        }, 2000);
      } else {
        const otherTeam: 0 | 1 = team === 0 ? 1 : 0;
        setFeedback({
          type: 'wrong',
          title: `${teamNames[team]} chọn sai! (-${POINTS_WRONG} điểm)`,
          detail: `Đáp án này đã khóa. Mời ${teamNames[otherTeam]} chọn đáp án còn lại!`,
        });
      }
    }
  };

  // Pause auto-advance cleanly in team mode
  useEffect(() => {
    if (mode !== 'team') return;
    if (isPaused) {
      clearTimer();
    } else if (duelResolved && !finished) {
      clearTimer();
      advanceTimerRef.current = window.setTimeout(() => {
        advanceDuel();
      }, 1100);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPaused]);

  // Keyboard shortcuts for simultaneous 2-team play (A/S vs Left/Right arrows)
  useEffect(() => {
    if (mode !== 'team') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat || isPaused || finished || duelResolved) return;
      const key = e.key.toLowerCase();
      if (key === 'a') handleDuelChoose(0, 'hardware');
      else if (key === 's') handleDuelChoose(0, 'software');
      else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleDuelChoose(1, 'hardware');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleDuelChoose(1, 'software');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // ============== RENDER: 2-TEAM HEAD-TO-HEAD ==============
  if (mode === 'team') {
    const renderDuelButton = (
      team: 0 | 1,
      category: CategoryType,
      label: string,
      keyHint: string,
    ) => {
      const claim = duelClaims[category];
      const claimedByMe = claim?.team === team;
      const claimedByOther = claim && claim.team !== team;
      const isCorrectReveal = duelResolved && duelItem?.category === category;
      const disabled =
        isPaused ||
        finished ||
        duelResolved ||
        duelAttemptedTeams[team] ||
        Boolean(claim);

      let btnClass =
        category === 'hardware'
          ? 'bg-gradient-to-b from-sky-400 to-sky-600 text-white shadow-[0_6px_0_#0369a1]'
          : 'bg-gradient-to-b from-orange-400 to-amber-500 text-white shadow-[0_6px_0_#c2410c]';

      if (claim) {
        if (claim.isCorrect) {
          btnClass =
            'bg-emerald-500 text-white shadow-[0_6px_0_#15803d] ring-4 ring-emerald-200';
        } else {
          btnClass = 'bg-rose-100 text-rose-800 border-2 border-rose-300 opacity-85';
        }
      } else if (isCorrectReveal) {
        btnClass =
          'bg-emerald-500 text-white shadow-[0_6px_0_#15803d] ring-4 ring-emerald-200';
      } else if (disabled) {
        btnClass = 'bg-slate-100 text-slate-400 border-2 border-slate-200 opacity-70';
      }

      return (
        <button
          type="button"
          disabled={disabled}
          onClick={() => handleDuelChoose(team, category)}
          className={`btn-3d relative w-full py-5 px-4 rounded-2xl flex flex-col items-center justify-center gap-1.5 text-center transition-all cursor-pointer disabled:cursor-not-allowed min-h-[118px] ${btnClass}`}
        >
          <div className="flex items-center gap-2 font-display font-extrabold text-xl sm:text-2xl">
            {claim?.isCorrect || isCorrectReveal ? (
              <CheckCircle2 className="w-6 h-6 shrink-0" />
            ) : claim && !claim.isCorrect ? (
              <XCircle className="w-6 h-6 shrink-0" />
            ) : claimedByOther ? (
              <Lock className="w-5 h-5 shrink-0" />
            ) : null}
            <span>{label}</span>
          </div>

          {claim ? (
            <span className="text-xs sm:text-sm font-extrabold">
              {claimedByMe
                ? claim.isCorrect
                  ? `Đúng! +${POINTS_CORRECT} điểm`
                  : `Bạn đã chọn · Sai (-${POINTS_WRONG})`
                : `${teamNames[claim.team]} đã chọn`}
            </span>
          ) : (
            <span className="text-xs font-extrabold opacity-85">
              Phím [{keyHint}]
            </span>
          )}
        </button>
      );
    };

    return (
      <main className="w-full max-w-[1280px] mx-auto px-3 sm:px-5 pb-6 flex-1 flex flex-col gap-3">
        {/* Progress & Rule Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl px-4 py-2.5 shadow-[0_4px_0_rgba(15,23,42,0.06)]">
          <div className="text-sm sm:text-base font-extrabold text-slate-800">
            Cả 2 đội cùng bấm chọn! Đáp án đội này đã chọn sẽ bị khóa với đội kia.
          </div>
          <div className="font-display font-extrabold text-lg text-sky-700 tabular-nums">
            Thẻ {Math.min(duelIndex + 1, initialDeck.length)} / {initialDeck.length}
          </div>
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            role="status"
            className={`animate-card-pop flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl font-bold text-sm sm:text-base ${
              feedback.type === 'correct'
                ? 'bg-emerald-500 text-white shadow-[0_4px_0_#15803d]'
                : 'bg-rose-500 text-white shadow-[0_4px_0_#be123c]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {feedback.type === 'correct' ? (
                <CheckCircle2 className="w-6 h-6 shrink-0" />
              ) : (
                <XCircle className="w-6 h-6 shrink-0" />
              )}
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-display font-extrabold text-lg">{feedback.title}</span>
                <span className="opacity-95">{feedback.detail}</span>
              </div>
            </div>

            {duelResolved && !finished && (
              <button
                type="button"
                onClick={advanceDuel}
                className="btn-3d inline-flex items-center gap-1 bg-white text-slate-900 font-display font-extrabold text-sm px-3.5 py-1.5 rounded-xl cursor-pointer whitespace-nowrap"
              >
                <span>Thẻ tiếp</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* Head-to-Head Arena: Team 1 Left | Shared 3D Card Center | Team 2 Right */}
        {!duelItem ? (
          <div className="bg-white rounded-3xl p-10 text-center flex flex-col items-center gap-2 shadow-md">
            <Sparkles className="w-12 h-12 text-amber-400 animate-bounce-soft" />
            <div className="font-display font-extrabold text-3xl text-emerald-700">
              Hoàn thành Vòng 1!
            </div>
          </div>
        ) : (
          <div
            key={duelItem.id}
            className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch flex-1 animate-card-pop"
          >
            {/* TEAM 1 PANEL (BLUE) */}
            <div className="lg:col-span-4 bg-white rounded-3xl p-4 sm:p-5 border-2 border-sky-200 shadow-[0_6px_0_#7dd3fc] flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between bg-sky-500 text-white rounded-2xl px-4 py-2.5 shadow-[0_3px_0_#0369a1]">
                <div className="min-w-0">
                  <div className="text-[11px] font-extrabold text-sky-100 leading-none">
                    ĐỘI 1 · BÊN TRÁI
                  </div>
                  <div className="font-display font-extrabold text-xl truncate">
                    {teamNames[0]}
                  </div>
                </div>
                <div className="bg-white text-sky-700 font-display font-extrabold text-base px-2.5 py-0.5 rounded-xl tabular-nums shrink-0">
                  {teamWins[0]} đúng
                </div>
              </div>

              <div className="flex-1 flex flex-col justify-center gap-3.5">
                {renderDuelButton(0, 'hardware', 'PHẦN CỨNG', 'A')}
                {renderDuelButton(0, 'software', 'PHẦN MỀM', 'S')}
              </div>

              <div className="text-center text-xs font-extrabold text-sky-700">
                {duelAttemptedTeams[0] && !duelResolved
                  ? 'Đã dùng lượt ở thẻ này'
                  : 'Chọn nhanh để giành +10 điểm!'}
              </div>
            </div>

            {/* SHARED CENTER 3D CARD */}
            <div className="lg:col-span-4 bg-white rounded-3xl p-5 sm:p-6 border-2 border-amber-200 shadow-[0_6px_0_#fde047] flex flex-col items-center justify-center text-center gap-4">
              <div className="text-xs sm:text-sm font-extrabold text-amber-700">
                Đây là PHẦN CỨNG hay PHẦN MỀM?
              </div>

              <div className="w-40 h-36 sm:w-48 sm:h-44 flex items-center justify-center animate-float-slow">
                <ItemIllustration itemId={duelItem.id} alt={duelItem.name} />
              </div>

              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 leading-tight">
                {duelItem.name}
              </h2>

              <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-500">
                <span>Đúng +{POINTS_CORRECT}</span>
                <span aria-hidden="true">·</span>
                <span>Sai -{POINTS_WRONG}</span>
              </div>
            </div>

            {/* TEAM 2 PANEL (ORANGE) */}
            <div className="lg:col-span-4 bg-white rounded-3xl p-4 sm:p-5 border-2 border-orange-200 shadow-[0_6px_0_#fdba74] flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between bg-orange-500 text-white rounded-2xl px-4 py-2.5 shadow-[0_3px_0_#c2410c]">
                <div className="min-w-0">
                  <div className="text-[11px] font-extrabold text-orange-100 leading-none">
                    ĐỘI 2 · BÊN PHẢI
                  </div>
                  <div className="font-display font-extrabold text-xl truncate">
                    {teamNames[1]}
                  </div>
                </div>
                <div className="bg-white text-orange-600 font-display font-extrabold text-base px-2.5 py-0.5 rounded-xl tabular-nums shrink-0">
                  {teamWins[1]} đúng
                </div>
              </div>

              <div className="flex-1 flex flex-col justify-center gap-3.5">
                {renderDuelButton(1, 'hardware', 'PHẦN CỨNG', '←')}
                {renderDuelButton(1, 'software', 'PHẦN MỀM', '→')}
              </div>

              <div className="text-center text-xs font-extrabold text-orange-700">
                {duelAttemptedTeams[1] && !duelResolved
                  ? 'Đã dùng lượt ở thẻ này'
                  : 'Chọn nhanh để giành +10 điểm!'}
              </div>
            </div>
          </div>
        )}
      </main>
    );
  }

  // ============== RENDER: SOLO DRAG & DROP MODE ==============
  const handleDragStart = (e: React.DragEvent, id: string) => {
    if (isPaused || finished) {
      e.preventDefault();
      return;
    }
    setDraggedId(id);
    setSelectedId(id);
    e.dataTransfer.setData('text/plain', id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDropOnGarage = (e: React.DragEvent, garage: CategoryType) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain') || draggedId;
    if (id) {
      classifyItemSolo(id, garage);
    }
  };

  const handleGarageClick = (garage: CategoryType) => {
    if (selectedId) {
      classifyItemSolo(selectedId, garage);
    }
  };

  const solvedCount = ROUND1_ITEMS.length - remainingIds.length;

  return (
    <main className="w-full max-w-[1280px] mx-auto px-3 sm:px-5 pb-6 flex-1 flex flex-col gap-3">
      {/* Instruction Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl px-4 py-2.5 shadow-[0_4px_0_rgba(15,23,42,0.06)]">
        <div className="text-sm sm:text-base font-extrabold text-slate-800">
          Kéo thả thẻ (hoặc nhấn chọn thẻ rồi nhấn vào nhà xe đúng)!
        </div>
        <div className="font-display font-extrabold text-lg text-sky-700 tabular-nums">
          Đã xếp: {solvedCount} / {ROUND1_ITEMS.length}
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`animate-card-pop flex items-center gap-3 px-4 py-2.5 rounded-2xl font-bold text-sm sm:text-base ${
            feedback.type === 'correct'
              ? 'bg-emerald-500 text-white shadow-[0_4px_0_#15803d]'
              : 'bg-rose-500 text-white shadow-[0_4px_0_#be123c]'
          }`}
        >
          {feedback.type === 'correct' ? (
            <CheckCircle2 className="w-6 h-6 shrink-0" />
          ) : (
            <XCircle className="w-6 h-6 shrink-0" />
          )}
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-display font-extrabold text-lg">{feedback.title}</span>
            <span className="opacity-95">{feedback.detail}</span>
          </div>
        </div>
      )}

      {/* Two Garages Side-by-Side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Garage 1: HARDWARE */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => handleGarageClick('hardware')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') handleGarageClick('hardware');
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setHoverGarage('hardware');
          }}
          onDragLeave={() => setHoverGarage(null)}
          onDrop={(e) => handleDropOnGarage(e, 'hardware')}
          className={`rounded-3xl p-3.5 transition-all cursor-pointer select-none min-h-[170px] flex flex-col ${
            hoverGarage === 'hardware' || selectedId
              ? 'bg-sky-100 ring-4 ring-sky-400 shadow-[0_8px_0_#0284c7]'
              : 'bg-gradient-to-b from-sky-50 to-white shadow-[0_6px_0_#7dd3fc]'
          }`}
        >
          <div className="rounded-2xl bg-gradient-to-r from-sky-500 to-sky-600 text-white px-4 py-2.5 flex items-center justify-between shadow-[0_4px_0_#0369a1]">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white p-1 flex items-center justify-center shadow-sm shrink-0">
                <ItemIllustration itemId="hw_monitor" className="w-full h-full" alt="Minh họa phần cứng" />
              </div>
              <div>
                <div className="text-[11px] font-extrabold text-sky-100 leading-none">NHÀ XE SỐ 1</div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl leading-tight">
                  PHẦN CỨNG
                </h2>
              </div>
            </div>
            <div className="font-display font-extrabold text-lg bg-white text-sky-700 px-3 py-0.5 rounded-xl tabular-nums">
              {hardwarePlaced.length} thẻ
            </div>
          </div>

          <div className="flex-1 mt-3 rounded-2xl border-2 border-dashed border-sky-300 bg-white/80 p-2.5 flex flex-wrap gap-2 content-start min-h-[96px]">
            {hardwarePlaced.length === 0 ? (
              <div className="w-full h-full min-h-[78px] flex items-center justify-center text-sky-600 font-bold text-sm sm:text-base text-center px-2">
                {selectedId
                  ? 'Nhấn vào đây để đưa thẻ vào nhà xe PHẦN CỨNG'
                  : 'Thả các thiết bị vật lý cầm nắm được vào đây'}
              </div>
            ) : (
              hardwarePlaced.map((item) => (
                <div
                  key={item.id}
                  className="animate-card-pop inline-flex items-center gap-1.5 bg-sky-100 text-sky-950 font-extrabold text-xs sm:text-sm px-2.5 py-1.5 rounded-xl shadow-sm"
                >
                  <div className="w-8 h-8 shrink-0">
                    <ItemIllustration itemId={item.id} alt={item.name} />
                  </div>
                  <span>{item.name}</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                </div>
              ))
            )}
          </div>
        </div>

        {/* Garage 2: SOFTWARE */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => handleGarageClick('software')}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') handleGarageClick('software');
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setHoverGarage('software');
          }}
          onDragLeave={() => setHoverGarage(null)}
          onDrop={(e) => handleDropOnGarage(e, 'software')}
          className={`rounded-3xl p-3.5 transition-all cursor-pointer select-none min-h-[170px] flex flex-col ${
            hoverGarage === 'software' || selectedId
              ? 'bg-orange-100 ring-4 ring-orange-400 shadow-[0_8px_0_#ea580c]'
              : 'bg-gradient-to-b from-orange-50 to-white shadow-[0_6px_0_#fdba74]'
          }`}
        >
          <div className="rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 text-white px-4 py-2.5 flex items-center justify-between shadow-[0_4px_0_#c2410c]">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white p-1 flex items-center justify-center shadow-sm shrink-0">
                <ItemIllustration itemId="sw_game" className="w-full h-full" alt="Minh họa phần mềm" />
              </div>
              <div>
                <div className="text-[11px] font-extrabold text-orange-100 leading-none">NHÀ XE SỐ 2</div>
                <h2 className="font-display font-extrabold text-xl sm:text-2xl leading-tight">
                  PHẦN MỀM
                </h2>
              </div>
            </div>
            <div className="font-display font-extrabold text-lg bg-white text-orange-600 px-3 py-0.5 rounded-xl tabular-nums">
              {softwarePlaced.length} thẻ
            </div>
          </div>

          <div className="flex-1 mt-3 rounded-2xl border-2 border-dashed border-orange-300 bg-white/80 p-2.5 flex flex-wrap gap-2 content-start min-h-[96px]">
            {softwarePlaced.length === 0 ? (
              <div className="w-full h-full min-h-[78px] flex items-center justify-center text-orange-600 font-bold text-sm sm:text-base text-center px-2">
                {selectedId
                  ? 'Nhấn vào đây để đưa thẻ vào nhà xe PHẦN MỀM'
                  : 'Thả các chương trình, ứng dụng máy tính vào đây'}
              </div>
            ) : (
              softwarePlaced.map((item) => (
                <div
                  key={item.id}
                  className="animate-card-pop inline-flex items-center gap-1.5 bg-orange-100 text-orange-950 font-extrabold text-xs sm:text-sm px-2.5 py-1.5 rounded-xl shadow-sm"
                >
                  <div className="w-8 h-8 shrink-0">
                    <ItemIllustration itemId={item.id} alt={item.name} />
                  </div>
                  <span>{item.name}</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Unsorted Cards Deck */}
      <div className="bg-white rounded-3xl p-4 shadow-[0_6px_0_rgba(15,23,42,0.08)] flex-1">
        {remainingItems.length === 0 ? (
          <div className="py-8 text-center flex flex-col items-center gap-2">
            <Sparkles className="w-12 h-12 text-amber-400 animate-bounce-soft" />
            <div className="font-display font-extrabold text-2xl sm:text-3xl text-emerald-700">
              Hoàn thành Vòng 1! Đang chuyển sang tổng kết vòng...
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {remainingItems.map((item) => {
              const isSelected = selectedId === item.id;
              const isWrong = wrongCardId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  draggable={!isPaused && !finished}
                  onDragStart={(e) => handleDragStart(e, item.id)}
                  onDragEnd={() => {
                    setDraggedId(null);
                    setHoverGarage(null);
                  }}
                  onClick={() => {
                    if (isPaused || finished) return;
                    setSelectedId((prev) => (prev === item.id ? null : item.id));
                  }}
                  className={`btn-3d group flex flex-col items-center justify-between gap-2 p-3 rounded-2xl border-2 text-center cursor-grab active:cursor-grabbing min-h-[146px] ${
                    isWrong
                      ? 'bg-rose-50 border-rose-400 shadow-[0_4px_0_#f43f5e] animate-car-shake'
                      : isSelected
                        ? 'bg-amber-50 border-amber-400 ring-4 ring-amber-200 shadow-[0_6px_0_#eab308] -translate-y-1'
                        : 'bg-white border-slate-200 hover:bg-sky-50/40 hover:border-sky-300 shadow-[0_4px_0_#cbd5e1]'
                  }`}
                >
                  <div className="w-24 h-20 sm:w-28 sm:h-24 flex items-center justify-center transition-transform duration-200 group-hover:scale-110">
                    <ItemIllustration itemId={item.id} alt={item.name} />
                  </div>
                  <span className="font-extrabold text-slate-900 text-sm sm:text-base leading-tight">
                    {item.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
};
