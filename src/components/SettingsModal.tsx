import React, { useState } from 'react';
import {
  X,
  Volume2,
  Bell,
  Clock,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Sliders,
  Flame,
  Info
} from 'lucide-react';
import { UserSettings, SoundId } from '../types';
import { SOUND_OPTIONS, playSound } from '../utils/audio';
import {
  NotificationStatus,
  requestNotificationPermission,
  sendDesktopNotification,
} from '../utils/notifications';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  onSaveSettings: (newSettings: UserSettings) => void;
  notificationStatus: NotificationStatus;
  onNotificationStatusChange: (status: NotificationStatus) => void;
  onResetTimerToSettings: (newWorkMins: number) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  notificationStatus,
  onNotificationStatusChange,
  onResetTimerToSettings,
}) => {
  const [localSettings, setLocalSettings] = useState<UserSettings>(settings);
  const [previewingSound, setPreviewingSound] = useState<SoundId | null>(null);
  const [testNotificationSent, setTestNotificationSent] = useState(false);
  const [activeTab, setActiveTab] = useState<'timer' | 'sound' | 'notifications' | 'goals'>('timer');

  if (!isOpen) return null;

  const handleSoundPreview = (soundId: SoundId) => {
    setPreviewingSound(soundId);
    playSound(soundId, localSettings.soundVolume);
    setTimeout(() => setPreviewingSound(null), 1500);
  };

  const handleRequestPermission = async () => {
    const status = await requestNotificationPermission();
    onNotificationStatusChange(status);
  };

  const handleTestNotification = () => {
    if (localSettings.soundEnabled) {
      playSound(localSettings.selectedSound, localSettings.soundVolume);
    }
    const notif = sendDesktopNotification(
      '🧍 Test Alert: Stand Up Reminder',
      'System notifications and sound alerts are working properly! Time to stand up & stretch.',
      {
        tag: 'test-notification',
      }
    );
    setTestNotificationSent(true);
    setTimeout(() => setTestNotificationSent(false), 3000);
  };

  const handleSaveAndApply = () => {
    onSaveSettings(localSettings);
    if (localSettings.workIntervalMinutes !== settings.workIntervalMinutes) {
      onResetTimerToSettings(localSettings.workIntervalMinutes);
    }
    onClose();
  };

  const workPresets = [20, 30, 45, 50, 60, 90];
  const breakPresets = [2, 3, 5, 8, 10];

  return (
    <div
      id="settings-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="settings-modal-card"
        className="w-full max-w-2xl bg-white rounded-2xl border border-stone-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 bg-stone-50/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-stone-900 text-white">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-stone-900 leading-tight">Preferences & Timer Settings</h2>
              <p className="text-xs text-stone-500">Configure intervals, custom sound alerts, and system notifications</p>
            </div>
          </div>
          <button
            id="btn-close-settings-modal"
            onClick={onClose}
            className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-stone-200 px-6 gap-2 bg-white">
          <button
            id="tab-btn-timer"
            onClick={() => setActiveTab('timer')}
            className={`flex items-center gap-2 py-3 px-3 border-b-2 text-xs font-semibold transition-colors ${
              activeTab === 'timer'
                ? 'border-amber-600 text-amber-900'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Intervals & Mode</span>
          </button>

          <button
            id="tab-btn-sound"
            onClick={() => setActiveTab('sound')}
            className={`flex items-center gap-2 py-3 px-3 border-b-2 text-xs font-semibold transition-colors ${
              activeTab === 'sound'
                ? 'border-amber-600 text-amber-900'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>Sound Alerts</span>
          </button>

          <button
            id="tab-btn-notifications"
            onClick={() => setActiveTab('notifications')}
            className={`flex items-center gap-2 py-3 px-3 border-b-2 text-xs font-semibold transition-colors ${
              activeTab === 'notifications'
                ? 'border-amber-600 text-amber-900'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Desktop System Alerts</span>
          </button>

          <button
            id="tab-btn-goals"
            onClick={() => setActiveTab('goals')}
            className={`flex items-center gap-2 py-3 px-3 border-b-2 text-xs font-semibold transition-colors ${
              activeTab === 'goals'
                ? 'border-amber-600 text-amber-900'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Daily Goals</span>
          </button>
        </div>

        {/* Tab Contents */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-stone-800">
          {/* TAB 1: TIMER INTERVALS */}
          {activeTab === 'timer' && (
            <div className="space-y-6 animate-in fade-in duration-100">
              {/* Work Interval */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="input-work-interval" className="text-sm font-medium text-stone-900">
                    Sitting / Work Duration
                  </label>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-100/70 text-amber-900">
                    {localSettings.workIntervalMinutes} minutes
                  </span>
                </div>
                <div className="grid grid-cols-6 gap-2 mb-3">
                  {workPresets.map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setLocalSettings((prev) => ({ ...prev, workIntervalMinutes: mins }))}
                      className={`py-2 px-2 rounded-lg text-xs font-medium border transition-all ${
                        localSettings.workIntervalMinutes === mins
                          ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                          : 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-700'
                      }`}
                    >
                      {mins === 60 ? '1 Hour' : `${mins}m`}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <input
                    id="input-work-interval"
                    type="range"
                    min="5"
                    max="120"
                    step="5"
                    value={localSettings.workIntervalMinutes}
                    onChange={(e) =>
                      setLocalSettings((prev) => ({
                        ...prev,
                        workIntervalMinutes: parseInt(e.target.value, 10),
                      }))
                    }
                    className="w-full accent-amber-600 h-2 bg-stone-200 rounded-lg cursor-pointer"
                  />
                  <div className="flex items-center gap-1 min-w-[80px]">
                    <input
                      type="number"
                      min="1"
                      max="180"
                      value={localSettings.workIntervalMinutes}
                      onChange={(e) =>
                        setLocalSettings((prev) => ({
                          ...prev,
                          workIntervalMinutes: Math.max(1, Math.min(180, parseInt(e.target.value, 10) || 1)),
                        }))
                      }
                      className="w-14 px-2 py-1 text-xs border border-stone-300 rounded text-center font-medium"
                    />
                    <span className="text-xs text-stone-500">min</span>
                  </div>
                </div>
              </div>

              {/* Break Interval */}
              <div className="pt-4 border-t border-stone-200/80">
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="input-break-interval" className="text-sm font-medium text-stone-900">
                    Stand Up & Stretch Duration
                  </label>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-100/70 text-emerald-900">
                    {localSettings.breakIntervalMinutes} minutes
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-2 mb-3">
                  {breakPresets.map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setLocalSettings((prev) => ({ ...prev, breakIntervalMinutes: mins }))}
                      className={`py-2 px-2 rounded-lg text-xs font-medium border transition-all ${
                        localSettings.breakIntervalMinutes === mins
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                          : 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-700'
                      }`}
                    >
                      {mins} min
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <input
                    id="input-break-interval"
                    type="range"
                    min="1"
                    max="15"
                    step="1"
                    value={localSettings.breakIntervalMinutes}
                    onChange={(e) =>
                      setLocalSettings((prev) => ({
                        ...prev,
                        breakIntervalMinutes: parseInt(e.target.value, 10),
                      }))
                    }
                    className="w-full accent-emerald-600 h-2 bg-stone-200 rounded-lg cursor-pointer"
                  />
                  <div className="flex items-center gap-1 min-w-[80px]">
                    <input
                      type="number"
                      min="1"
                      max="30"
                      value={localSettings.breakIntervalMinutes}
                      onChange={(e) =>
                        setLocalSettings((prev) => ({
                          ...prev,
                          breakIntervalMinutes: Math.max(1, Math.min(30, parseInt(e.target.value, 10) || 1)),
                        }))
                      }
                      className="w-14 px-2 py-1 text-xs border border-stone-300 rounded text-center font-medium"
                    />
                    <span className="text-xs text-stone-500">min</span>
                  </div>
                </div>
              </div>

              {/* Hourly Mode Toggle */}
              <div className="pt-4 border-t border-stone-200/80 flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-sm font-semibold text-stone-900">Hourly Break Preset Mode</h3>
                  <p className="text-xs text-stone-500 mt-0.5 leading-relaxed">
                    Automatically schedules a 5-minute break towards the end of every hour (e.g. 55m sit, 5m stand).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setLocalSettings((prev) => ({
                      ...prev,
                      hourlyMode: !prev.hourlyMode,
                      workIntervalMinutes: !prev.hourlyMode ? 55 : prev.workIntervalMinutes,
                      breakIntervalMinutes: !prev.hourlyMode ? 5 : prev.breakIntervalMinutes,
                    }))
                  }
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden ${
                    localSettings.hourlyMode ? 'bg-amber-600' : 'bg-stone-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                      localSettings.hourlyMode ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Auto Start Options */}
              <div className="pt-4 border-t border-stone-200/80 space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localSettings.autoStartBreak}
                    onChange={(e) =>
                      setLocalSettings((prev) => ({ ...prev, autoStartBreak: e.target.checked }))
                    }
                    className="w-4 h-4 rounded text-amber-600 accent-amber-600"
                  />
                  <span className="text-xs font-medium text-stone-700">
                    Automatically trigger break countdown when sitting time ends
                  </span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localSettings.autoStartWork}
                    onChange={(e) =>
                      setLocalSettings((prev) => ({ ...prev, autoStartWork: e.target.checked }))
                    }
                    className="w-4 h-4 rounded text-amber-600 accent-amber-600"
                  />
                  <span className="text-xs font-medium text-stone-700">
                    Automatically restart work timer when break concludes
                  </span>
                </label>
              </div>
            </div>
          )}

          {/* TAB 2: CUSTOM SOUND ALERTS */}
          {activeTab === 'sound' && (
            <div className="space-y-6 animate-in fade-in duration-100">
              {/* Sound Master Switch & Volume */}
              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/80 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Volume2 className="w-4 h-4 text-stone-700" />
                    <span className="text-sm font-semibold text-stone-900">Audio Alerts</span>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <span className="text-xs text-stone-600 font-medium">
                      {localSettings.soundEnabled ? 'Enabled' : 'Muted'}
                    </span>
                    <input
                      type="checkbox"
                      checked={localSettings.soundEnabled}
                      onChange={(e) =>
                        setLocalSettings((prev) => ({ ...prev, soundEnabled: e.target.checked }))
                      }
                      className="w-4 h-4 rounded text-amber-600 accent-amber-600"
                    />
                  </label>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-stone-500 min-w-[50px]">Volume:</span>
                  <input
                    type="range"
                    min="5"
                    max="100"
                    step="5"
                    disabled={!localSettings.soundEnabled}
                    value={localSettings.soundVolume}
                    onChange={(e) =>
                      setLocalSettings((prev) => ({
                        ...prev,
                        soundVolume: parseInt(e.target.value, 10),
                      }))
                    }
                    className="w-full accent-amber-600 h-2 bg-stone-200 rounded-lg cursor-pointer disabled:opacity-40"
                  />
                  <span className="text-xs font-semibold text-stone-700 min-w-[36px]">
                    {localSettings.soundVolume}%
                  </span>
                </div>
              </div>

              {/* Sound Choice Grid */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-3 block">
                  Select Notification Tone
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {SOUND_OPTIONS.map((snd) => {
                    const isSelected = localSettings.selectedSound === snd.id;
                    const isPlaying = previewingSound === snd.id;
                    return (
                      <div
                        key={snd.id}
                        onClick={() => setLocalSettings((prev) => ({ ...prev, selectedSound: snd.id }))}
                        className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-amber-50/80 border-amber-500/70 ring-1 ring-amber-400'
                            : 'bg-white hover:bg-stone-50 border-stone-200'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0 pr-2">
                          <div
                            className={`w-4 h-4 rounded-full mt-0.5 border flex items-center justify-center shrink-0 ${
                              isSelected ? 'border-amber-600 bg-amber-600' : 'border-stone-300'
                            }`}
                          >
                            {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-semibold text-stone-900 truncate">
                                {snd.name}
                              </span>
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-stone-100 text-stone-500 font-medium">
                                {snd.category}
                              </span>
                            </div>
                            <p className="text-[11px] text-stone-500 truncate mt-0.5">
                              {snd.description}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSoundPreview(snd.id);
                          }}
                          title={`Test ${snd.name}`}
                          className={`p-2 rounded-lg border transition-colors shrink-0 ${
                            isPlaying
                              ? 'bg-amber-600 text-white border-amber-600 animate-pulse'
                              : 'bg-stone-100 hover:bg-stone-200 text-stone-700 border-stone-200'
                          }`}
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: DESKTOP SYSTEM NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <div className="space-y-6 animate-in fade-in duration-100">
              {/* Notification Status Box */}
              <div
                className={`p-4 rounded-xl border flex items-start gap-3.5 ${
                  notificationStatus === 'granted'
                    ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                    : notificationStatus === 'denied'
                    ? 'bg-rose-50 border-rose-200 text-rose-950'
                    : 'bg-amber-50/80 border-amber-200 text-amber-950'
                }`}
              >
                {notificationStatus === 'granted' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : notificationStatus === 'denied' ? (
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                ) : (
                  <Bell className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                )}

                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold">
                    {notificationStatus === 'granted'
                      ? 'System Notifications are Active'
                      : notificationStatus === 'denied'
                      ? 'Notifications Blocked in Browser'
                      : 'Permission Needed for Desktop Popups'}
                  </h4>
                  <p className="text-xs mt-1 opacity-85 leading-relaxed">
                    {notificationStatus === 'granted'
                      ? 'Your operating system will show popups when it is time to stand up, even if you are working in other apps.'
                      : notificationStatus === 'denied'
                      ? 'Desktop notifications were denied. Please click the lock or settings icon in your browser address bar to allow notifications.'
                      : 'Grant permission so your desktop browser can send background stand-up alerts while you focus on other work.'}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {notificationStatus !== 'granted' && (
                      <button
                        type="button"
                        onClick={handleRequestPermission}
                        className="px-3.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold shadow-xs transition-colors"
                      >
                        Request Permission Now
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleTestNotification}
                      className="px-3 py-1.5 rounded-lg bg-white border border-stone-300 hover:bg-stone-50 text-stone-800 text-xs font-medium shadow-2xs transition-colors flex items-center gap-1.5"
                    >
                      <Bell className="w-3.5 h-3.5 text-stone-600" />
                      <span>Send Test Alert</span>
                    </button>

                    {testNotificationSent && (
                      <span className="text-xs text-emerald-700 font-medium animate-in fade-in">
                        ✓ Test alert sent!
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Desktop Information Card */}
              <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/80 space-y-2">
                <div className="flex items-center gap-2 text-stone-800 font-semibold text-xs uppercase tracking-wider">
                  <Info className="w-3.5 h-3.5 text-stone-500" />
                  <span>Desktop Notification Tips</span>
                </div>
                <ul className="text-xs text-stone-600 space-y-1.5 list-disc pl-4 leading-relaxed">
                  <li>
                    Keep this browser tab open (or pinned) in the background so the timer runs uninterrupted.
                  </li>
                  <li>
                    When the timer concludes, this tab’s title will also flash with a standing prompt.
                  </li>
                  <li>
                    Check your OS "Do Not Disturb" or "Focus Assist" mode if system popups do not appear.
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* TAB 4: DAILY GOALS */}
          {activeTab === 'goals' && (
            <div className="space-y-6 animate-in fade-in duration-100">
              <div>
                <label htmlFor="input-daily-goal" className="text-sm font-semibold text-stone-900 block mb-1">
                  Daily Stand-Up Breaks Goal
                </label>
                <p className="text-xs text-stone-500 mb-4">
                  Health experts recommend standing and moving every 45–60 minutes (6–10 standing breaks in an 8-hour workday).
                </p>

                <div className="flex items-center gap-4">
                  <input
                    id="input-daily-goal"
                    type="range"
                    min="3"
                    max="16"
                    step="1"
                    value={localSettings.dailyGoalBreaks}
                    onChange={(e) =>
                      setLocalSettings((prev) => ({
                        ...prev,
                        dailyGoalBreaks: parseInt(e.target.value, 10),
                      }))
                    }
                    className="w-full accent-amber-600 h-2 bg-stone-200 rounded-lg cursor-pointer"
                  />
                  <span className="text-sm font-bold text-stone-800 min-w-[70px] text-right">
                    {localSettings.dailyGoalBreaks} breaks
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-stone-200 bg-stone-50/80">
          <button
            type="button"
            onClick={() => setLocalSettings(settings)}
            className="flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-800 font-medium transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Unsaved Changes</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-stone-600 hover:bg-stone-200/60 transition-colors"
            >
              Cancel
            </button>
            <button
              id="btn-save-settings"
              type="button"
              onClick={handleSaveAndApply}
              className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 shadow-xs transition-colors"
            >
              Save & Apply Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
