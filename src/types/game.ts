export type GameMode = 'solo' | 'team';

export type ScreenName =
  | 'start'
  | 'instructions'
  | 'round1'
  | 'round1_done'
  | 'round2'
  | 'round2_done'
  | 'round3'
  | 'summary';

export type CategoryType = 'hardware' | 'software';

export type RoundKey = 'round1' | 'round2' | 'round3';

export interface PlayerStats {
  name: string;
  roundScores: {
    round1: number;
    round2: number;
    round3: number;
  };
  totalScore: number;
  correctCount: number;
  wrongCount: number;
  timeUsed: {
    round1: number;
    round2: number;
    round3: number;
  };
}

export interface SortItem {
  id: string;
  name: string;
  category: CategoryType;
  explanationWrong: string;
}

export interface McqOption {
  id: string;
  text: string;
}

export interface McqQuestion {
  id: string;
  question: string;
  options: McqOption[];
  correctOptionId: string;
  explanation: string;
}

export interface TrueFalseQuestion {
  id: string;
  statement: string;
  correctAnswer: boolean;
  explanation: string;
  sceneKey:
    | 'water_keyboard'
    | 'hold_power'
    | 'shutdown_menu'
    | 'wet_cloth'
    | 'install_unknown'
    | 'dry_place';
}

export interface CarFeedbackEvent {
  teamIndex: 0 | 1;
  type: 'correct' | 'wrong';
  delta: number;
  id: number;
}

export interface PersistedGameState {
  screen: ScreenName;
  mode: GameMode;
  players: [PlayerStats, PlayerStats];
  activeTeam: 0 | 1;
  lastCompletedRound: 1 | 2 | 3 | null;
}

export interface AudioPrefs {
  musicEnabled: boolean;
  sfxEnabled: boolean;
}
