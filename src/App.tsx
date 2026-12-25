import { useCallback, useEffect, useRef, useState } from 'react';
import { ConfirmHomeModal } from './components/ConfirmHomeModal';
import { ControlBar } from './components/ControlBar';
import { InstructionsScreen } from './components/InstructionsScreen';
import { RaceTrackBar } from './components/RaceTrackBar';
import { Round1Sort } from './components/Round1Sort';
import { Round2Connect } from './components/Round2Connect';
import { Round3Etiquette } from './components/Round3Etiquette';
import { RoundTransition } from './components/RoundTransition';
import { StartScreen } from './components/StartScreen';
import { SummaryScreen } from './components/SummaryScreen';
import {
  createEmptyPlayer,
  POINTS_CORRECT,
  POINTS_WRONG,
  ROUND_DURATION_SECONDS,
  ROUND1_ITEMS,
  ROUND2_QUESTIONS,
  ROUND3_QUESTIONS,
} from './data/gameData';
import type {
  CarFeedbackEvent,
  GameMode,
  PlayerStats,
  RoundKey,
  ScreenName,
} from './types/game';
import { soundEngine } from './utils/audio';
import { clearGameState, saveGameState } from './utils/storage';

const TOTAL_ITEMS_ALL_ROUNDS =
  ROUND1_ITEMS.length + ROUND2_QUESTIONS.length + ROUND3_QUESTIONS.length;

function getRoundKeyFromScreen(screen: ScreenName): RoundKey | null {
  if (screen === 'round1') return 'round1';
  if (screen === 'round2') return 'round2';
  if (screen === 'round3') return 'round3';
  return null;
}

export default function App() {
  const initialPrefs = soundEngine.getPrefs();

  const [screen, setScreen] = useState<ScreenName>('start');
  const [mode, setMode] = useState<GameMode>('solo');
  const [players, setPlayers] = useState<[PlayerStats, PlayerStats]>([
    createEmptyPlayer(''),
    createEmptyPlayer(''),
  ]);
  const [activeTeam, setActiveTeam] = useState<0 | 1>(0);
  const [roundSessionId, setRoundSessionId] = useState(0);

  // Audio state
  const [musicEnabled, setMusicEnabled] = useState<boolean>(initialPrefs.musicEnabled);
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(initialPrefs.sfxEnabled);

  // Pause & Modal state
  const [isPaused, setIsPaused] = useState(false);
  const [confirmHomeOpen, setConfirmHomeOpen] = useState(false);

  // Round timer & progress
  const [timeLeft, setTimeLeft] = useState<number>(ROUND_DURATION_SECONDS);
  const [roundTimedOut, setRoundTimedOut] = useState<boolean>(false);
  const [roundSolvedLabel, setRoundSolvedLabel] = useState<string>('');
  const [lastFeedback, setLastFeedback] = useState<CarFeedbackEvent | null>(null);
  const feedbackSeqRef = useRef(0);
  const roundStartElapsedRef = useRef(0);

  const activeRoundKey = getRoundKeyFromScreen(screen);
  const isPlayingRound = activeRoundKey !== null;

  // Keep sound engine pause status in sync
  useEffect(() => {
    soundEngine.setPaused(isPaused || confirmHomeOpen);
  }, [isPaused, confirmHomeOpen]);

  // Persist lightweight state snapshot
  useEffect(() => {
    if (screen === 'start') return;
    saveGameState({
      screen,
      mode,
      players,
      activeTeam,
      lastCompletedRound:
        screen === 'round1_done'
          ? 1
          : screen === 'round2_done'
            ? 2
            : screen === 'summary'
              ? 3
              : null,
    });
  }, [screen, mode, players, activeTeam]);

  // Guard so finishing a round never fires twice
  const roundEndingRef = useRef(false);

  // Finish current round helper
  const finishCurrentRound = useCallback(
    (timedOut: boolean) => {
      if (roundEndingRef.current) return;
      const roundKey = getRoundKeyFromScreen(screen);
      if (!roundKey) return;
      roundEndingRef.current = true;

      const elapsed = Math.min(ROUND_DURATION_SECONDS, Math.max(0, roundStartElapsedRef.current));
      setPlayers((prev) => {
        const next: [PlayerStats, PlayerStats] = [
          { ...prev[0], timeUsed: { ...prev[0].timeUsed } },
          { ...prev[1], timeUsed: { ...prev[1].timeUsed } },
        ];
        next[0].timeUsed[roundKey] = elapsed;
        next[1].timeUsed[roundKey] = elapsed;
        return next;
      });

      setRoundTimedOut(timedOut);
      setIsPaused(false);

      if (roundKey === 'round1') {
        soundEngine.playRoundComplete();
        setScreen('round1_done');
      } else if (roundKey === 'round2') {
        soundEngine.playRoundComplete();
        setScreen('round2_done');
      } else {
        soundEngine.playVictory();
        setScreen('summary');
      }
    },
    [screen],
  );

  // Reset finish guard whenever a new round session begins
  useEffect(() => {
    if (isPlayingRound) {
      roundEndingRef.current = false;
    }
  }, [isPlayingRound, roundSessionId]);

  // Accurate 60s countdown timer that pauses cleanly
  useEffect(() => {
    if (!isPlayingRound || isPaused || confirmHomeOpen) return;

    const timerId = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0) return 0;
        const nextVal = prev - 1;
        roundStartElapsedRef.current = ROUND_DURATION_SECONDS - Math.max(0, nextVal);
        if (nextVal <= 10 && nextVal > 0) {
          soundEngine.playTickWarning();
        }
        return nextVal;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [isPlayingRound, isPaused, confirmHomeOpen]);

  // Trigger round completion cleanly when timer hits 0
  useEffect(() => {
    if (isPlayingRound && timeLeft === 0 && !isPaused && !confirmHomeOpen) {
      finishCurrentRound(true);
    }
  }, [isPlayingRound, timeLeft, isPaused, confirmHomeOpen, finishCurrentRound]);

  // Toggle Music
  const handleToggleMusic = () => {
    const next = !musicEnabled;
    setMusicEnabled(next);
    soundEngine.setMusicEnabled(next);
  };

  // Toggle SFX
  const handleToggleSfx = () => {
    const next = !sfxEnabled;
    setSfxEnabled(next);
    soundEngine.setSfxEnabled(next);
  };

  // Launch a specific round fresh
  const beginRound = (targetRound: 1 | 2 | 3) => {
    soundEngine.playEngineStart();
    soundEngine.unlockAndStartMusic();
    setTimeLeft(ROUND_DURATION_SECONDS);
    roundStartElapsedRef.current = 0;
    setRoundTimedOut(false);
    setIsPaused(false);
    setActiveTeam(0);
    setLastFeedback(null);
    setRoundSessionId((id) => id + 1);

    if (targetRound === 1) {
      setRoundSolvedLabel(`0 / ${ROUND1_ITEMS.length} thẻ`);
      setScreen('round1');
    } else if (targetRound === 2) {
      setRoundSolvedLabel(`0 / ${ROUND2_QUESTIONS.length} câu`);
      setScreen('round2');
    } else {
      setRoundSolvedLabel(`0 / ${ROUND3_QUESTIONS.length} tình huống`);
      setScreen('round3');
    }
  };

  // From StartScreen -> Instructions
  const handleStartFromWelcome = (selectedMode: GameMode, names: [string, string]) => {
    soundEngine.unlockAndStartMusic();
    soundEngine.playClick();
    setMode(selectedMode);
    setPlayers([
      createEmptyPlayer(names[0]),
      createEmptyPlayer(selectedMode === 'team' ? names[1] : ''),
    ]);
    setActiveTeam(0);
    setIsPaused(false);
    setConfirmHomeOpen(false);
    setScreen('instructions');
  };

  // Unified scoring handler (applies +10 / -5, clamped at min 0)
  const handleScoringAction = (roundKey: RoundKey, isCorrect: boolean, teamIndex: 0 | 1) => {
    const idx = mode === 'team' ? teamIndex : 0;

    setPlayers((prev) => {
      const next: [PlayerStats, PlayerStats] = [
        {
          ...prev[0],
          roundScores: { ...prev[0].roundScores },
          timeUsed: { ...prev[0].timeUsed },
        },
        {
          ...prev[1],
          roundScores: { ...prev[1].roundScores },
          timeUsed: { ...prev[1].timeUsed },
        },
      ];
      const target = next[idx];
      if (isCorrect) {
        target.roundScores[roundKey] += POINTS_CORRECT;
        target.totalScore += POINTS_CORRECT;
        target.correctCount += 1;
      } else {
        target.roundScores[roundKey] = Math.max(0, target.roundScores[roundKey] - POINTS_WRONG);
        target.totalScore = Math.max(0, target.totalScore - POINTS_WRONG);
        target.wrongCount += 1;
      }
      return next;
    });

    feedbackSeqRef.current += 1;
    setLastFeedback({
      teamIndex: idx,
      type: isCorrect ? 'correct' : 'wrong',
      delta: isCorrect ? POINTS_CORRECT : -POINTS_WRONG,
      id: feedbackSeqRef.current,
    });

    if (isCorrect) {
      if (roundKey === 'round1') {
        soundEngine.playDropOk();
      } else {
        soundEngine.playBoost();
      }
    } else {
      soundEngine.playWrong();
    }

    // Both teams race head-to-head simultaneously in 2-team mode
  };

  // Request Home (confirmation needed during active rounds or transitions)
  const handleRequestHome = () => {
    if (screen === 'instructions' || screen === 'summary' || screen === 'start') {
      handleResetToHome();
    } else {
      setConfirmHomeOpen(true);
    }
  };

  const handleResetToHome = () => {
    soundEngine.playClick();
    clearGameState();
    setConfirmHomeOpen(false);
    setIsPaused(false);
    setPlayers([createEmptyPlayer(''), createEmptyPlayer('')]);
    setActiveTeam(0);
    setLastFeedback(null);
    setScreen('start');
  };

  // Replay resets all scores cleanly and lets students enter new names
  const handleReplay = () => {
    soundEngine.playClick();
    clearGameState();
    setConfirmHomeOpen(false);
    setIsPaused(false);
    setPlayers([createEmptyPlayer(''), createEmptyPlayer('')]);
    setActiveTeam(0);
    setLastFeedback(null);
    setScreen('start');
  };

  // Calculate car progress along the track (0 -> 100%)
  const maxPossibleSoloScore = TOTAL_ITEMS_ALL_ROUNDS * POINTS_CORRECT;
  const maxPossibleTeamScore = Math.max(
    100,
    Math.round(TOTAL_ITEMS_ALL_ROUNDS * POINTS_CORRECT * 0.7),
  );
  const carProgress: [number, number] =
    mode === 'team'
      ? [
          Math.min(100, Math.round((players[0].totalScore / maxPossibleTeamScore) * 100)),
          Math.min(100, Math.round((players[1].totalScore / maxPossibleTeamScore) * 100)),
        ]
      : [
          Math.min(100, Math.round((players[0].totalScore / maxPossibleSoloScore) * 100)),
          0,
        ];

  // START SCREEN
  if (screen === 'start') {
    return (
      <StartScreen
        initialMode={mode}
        initialSoloName={mode === 'solo' ? players[0].name : ''}
        initialTeam1Name={mode === 'team' ? players[0].name : ''}
        initialTeam2Name={mode === 'team' ? players[1].name : ''}
        musicEnabled={musicEnabled}
        sfxEnabled={sfxEnabled}
        onToggleMusic={handleToggleMusic}
        onToggleSfx={handleToggleSfx}
        onStart={handleStartFromWelcome}
      />
    );
  }

  // SUMMARY SCREEN
  if (screen === 'summary') {
    return (
      <SummaryScreen
        mode={mode}
        players={players}
        musicEnabled={musicEnabled}
        sfxEnabled={sfxEnabled}
        onToggleMusic={handleToggleMusic}
        onToggleSfx={handleToggleSfx}
        onReplay={handleReplay}
        onGoHome={handleResetToHome}
      />
    );
  }

  // Header metadata
  const headerTitle =
    screen === 'instructions'
      ? 'Hướng dẫn cuộc đua'
      : screen === 'round1'
        ? 'Vòng 1: Phân loại thần tốc'
        : screen === 'round1_done'
          ? 'Hoàn thành Vòng 1'
          : screen === 'round2'
            ? 'Vòng 2: Bí mật kết nối'
            : screen === 'round2_done'
              ? 'Hoàn thành Vòng 2'
              : 'Vòng 3: Tay đua văn minh';

  const currentRoundNumber: 1 | 2 | 3 =
    screen === 'round2' || screen === 'round2_done'
      ? 2
      : screen === 'round3'
        ? 3
        : 1;

  return (
    <div className="min-h-screen sky-backdrop flex flex-col">
      <ControlBar
        title={headerTitle}
        subtitle={mode === 'team' ? 'Chế độ 2 đội' : 'Chế độ 1 người'}
        musicEnabled={musicEnabled}
        sfxEnabled={sfxEnabled}
        isPaused={isPaused}
        showPauseButton={isPlayingRound}
        timeLeft={isPlayingRound ? timeLeft : undefined}
        roundProgressLabel={isPlayingRound ? roundSolvedLabel : undefined}
        onToggleMusic={handleToggleMusic}
        onToggleSfx={handleToggleSfx}
        onTogglePause={() => {
          soundEngine.playClick();
          setIsPaused((p) => !p);
        }}
        onRequestHome={handleRequestHome}
      />

      {/* Persistent live racetrack during the 3 rounds */}
      {isPlayingRound && (
        <RaceTrackBar
          mode={mode}
          players={players}
          progress={carProgress}
          isPaused={isPaused || confirmHomeOpen}
          lastFeedback={lastFeedback}
          currentRound={currentRoundNumber}
        />
      )}

      {/* Paused overlay for active round */}
      {isPlayingRound && isPaused && !confirmHomeOpen && (
        <div className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-7 max-w-sm w-full text-center shadow-[0_8px_0_rgba(14,165,233,0.25),0_20px_40px_rgba(15,23,42,0.22)] animate-card-pop">
            <h2 className="font-display font-extrabold text-3xl text-slate-900">
              Trò chơi tạm dừng
            </h2>
            <p className="text-slate-600 font-bold text-base mt-2">
              Đồng hồ đang tạm dừng. Nhấn nút bên dưới để tiếp tục đua nhé!
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setIsPaused(false);
              }}
              className="btn-3d mt-6 w-full py-3.5 px-6 rounded-2xl bg-gradient-to-b from-emerald-400 to-emerald-600 text-white font-display font-extrabold text-2xl shadow-[0_5px_0_#15803d] cursor-pointer"
            >
              ▶ TIẾP TỤC
            </button>
          </div>
        </div>
      )}

      {/* Main Active Screen */}
      {screen === 'instructions' && (
        <InstructionsScreen
          mode={mode}
          playerNames={[players[0].name, players[1].name]}
          onBack={() => {
            soundEngine.playClick();
            setScreen('start');
          }}
          onStartRound1={() => beginRound(1)}
        />
      )}

      {screen === 'round1' && (
        <Round1Sort
          key={`r1-${roundSessionId}`}
          mode={mode}
          teamNames={[players[0].name, players[1].name]}
          isPaused={isPaused || confirmHomeOpen}
          onAttempt={(ok, teamIdx) => handleScoringAction('round1', ok, teamIdx)}
          onComplete={() => finishCurrentRound(false)}
          onProgressChange={(solved, total) => setRoundSolvedLabel(`${solved} / ${total} thẻ`)}
        />
      )}

      {screen === 'round1_done' && (
        <RoundTransition
          completedRound={1}
          timedOut={roundTimedOut}
          mode={mode}
          players={players}
          onNextRound={() => beginRound(2)}
        />
      )}

      {screen === 'round2' && (
        <Round2Connect
          key={`r2-${roundSessionId}`}
          mode={mode}
          teamNames={[players[0].name, players[1].name]}
          isPaused={isPaused || confirmHomeOpen}
          onAnswer={(ok, teamIdx) => handleScoringAction('round2', ok, teamIdx)}
          onComplete={() => finishCurrentRound(false)}
          onProgressChange={(solved, total) => setRoundSolvedLabel(`${solved} / ${total} câu`)}
        />
      )}

      {screen === 'round2_done' && (
        <RoundTransition
          completedRound={2}
          timedOut={roundTimedOut}
          mode={mode}
          players={players}
          onNextRound={() => beginRound(3)}
        />
      )}

      {screen === 'round3' && (
        <Round3Etiquette
          key={`r3-${roundSessionId}`}
          mode={mode}
          teamNames={[players[0].name, players[1].name]}
          isPaused={isPaused || confirmHomeOpen}
          onAnswer={(ok, teamIdx) => handleScoringAction('round3', ok, teamIdx)}
          onComplete={() => finishCurrentRound(false)}
          onProgressChange={(solved, total) =>
            setRoundSolvedLabel(`${solved} / ${total} tình huống`)
          }
        />
      )}

      <ConfirmHomeModal
        open={confirmHomeOpen}
        onStay={() => {
          soundEngine.playClick();
          setConfirmHomeOpen(false);
        }}
        onConfirmHome={handleResetToHome}
      />
    </div>
  );
}
