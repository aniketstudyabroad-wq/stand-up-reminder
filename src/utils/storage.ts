import { UserSettings, DayStats } from '../types';

const SETTINGS_KEY = 'standup_reminder_settings_v1';
const STATS_KEY = 'standup_reminder_stats_v1';

export const DEFAULT_SETTINGS: UserSettings = {
  workIntervalMinutes: 50,
  breakIntervalMinutes: 5,
  hourlyMode: false,
  selectedSound: 'zen-bell',
  soundVolume: 80,
  soundEnabled: true,
  notificationsEnabled: true,
  autoStartBreak: true,
  autoStartWork: false,
  dailyGoalBreaks: 8,
};

export function loadSettings(): UserSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (err) {
    console.warn('Failed to save settings to localStorage:', err);
  }
}

export function getTodayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function loadTodayStats(): DayStats {
  const today = getTodayKey();
  if (typeof window === 'undefined') {
    return { date: today, completedBreaks: 0, totalBreakMinutes: 0 };
  }
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { date: today, completedBreaks: 0, totalBreakMinutes: 0 };
    const allStats: Record<string, DayStats> = JSON.parse(raw);
    return allStats[today] || { date: today, completedBreaks: 0, totalBreakMinutes: 0 };
  } catch {
    return { date: today, completedBreaks: 0, totalBreakMinutes: 0 };
  }
}

export function recordCompletedBreak(breakMinutes: number): DayStats {
  const today = getTodayKey();
  const current = loadTodayStats();
  const updated: DayStats = {
    date: today,
    completedBreaks: current.completedBreaks + 1,
    totalBreakMinutes: current.totalBreakMinutes + breakMinutes,
  };

  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(STATS_KEY);
      const allStats: Record<string, DayStats> = raw ? JSON.parse(raw) : {};
      allStats[today] = updated;
      localStorage.setItem(STATS_KEY, JSON.stringify(allStats));
    } catch (e) {
      console.warn('Error saving stats:', e);
    }
  }

  return updated;
}
