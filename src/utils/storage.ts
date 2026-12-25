import type { PersistedGameState } from '../types/game';

const STATE_KEY = 'race_hw_sw_state_v1';

export function saveGameState(state: PersistedGameState) {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private mode issues
  }
}

export function loadGameState(): PersistedGameState | null {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedGameState;
    if (!parsed || !parsed.players || parsed.players.length !== 2) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearGameState() {
  try {
    localStorage.removeItem(STATE_KEY);
  } catch {
    // Ignore
  }
}
