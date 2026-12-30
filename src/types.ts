export type SoundId =
  | 'zen-bell'
  | 'marimba-chime'
  | 'crystal-bowl'
  | 'digital-soft'
  | 'harp-arpeggio'
  | 'vitality-pulse'
  | 'clock-chime'
  | 'nature-chirp';

export interface SoundOption {
  id: SoundId;
  name: string;
  description: string;
  category: 'Calm' | 'Energetic' | 'Classic' | 'Digital';
}

export type TimerMode = 'work' | 'break';

export interface UserSettings {
  workIntervalMinutes: number; // e.g. 50 or 60 for hourly
  breakIntervalMinutes: number; // e.g. 5
  hourlyMode: boolean; // Align alerts to the top of the hour or custom fixed interval
  selectedSound: SoundId;
  soundVolume: number; // 0 to 100
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  autoStartBreak: boolean;
  autoStartWork: boolean;
  dailyGoalBreaks: number; // e.g. 8 breaks a day
}

export interface DayStats {
  date: string; // YYYY-MM-DD
  completedBreaks: number;
  totalBreakMinutes: number;
}

export interface StretchTip {
  id: string;
  title: string;
  durationSec: number;
  category: 'Spine & Back' | 'Legs & Hips' | 'Neck & Shoulders' | 'Full Body';
  instruction: string;
  benefit: string;
}
