import { GameSnapshot } from '../types/models';

const SAVE_KEY = 'silicon_street_save_v1';

export function saveGameSnapshot(snapshot: GameSnapshot): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore storage quota failures
  }
}

export function loadGameSnapshot(): GameSnapshot | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameSnapshot;
    if (!parsed || typeof parsed.day !== 'number' || !parsed.player) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearGameSnapshot(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem('silicon_street_guide_seen_v1');
    localStorage.removeItem('silicon_street_tip_workbench');
    localStorage.removeItem('silicon_street_tip_pcbuilder');
    localStorage.removeItem('silicon_street_tip_erp');
  } catch {
    // ignore
  }
}
