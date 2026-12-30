import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Header } from './components/Header';
import { TimerRing } from './components/TimerRing';
import { SettingsModal } from './components/SettingsModal';
import { BreakModal } from './components/BreakModal';
import { StatsBar } from './components/StatsBar';
import { QuickPostureGuide } from './components/QuickPostureGuide';
import { UserSettings, TimerMode, DayStats } from './types';
import {
  loadSettings,
  saveSettings,
  loadTodayStats,
  recordCompletedBreak,
} from './utils/storage';
import { playSound } from './utils/audio';
import {
  getNotificationStatus,
  requestNotificationPermission,
  sendDesktopNotification,
  startTabFlashing,
  stopTabFlashing,
  NotificationStatus,
} from './utils/notifications';
import { Sparkles, Bell, Clock, Coffee, ShieldAlert } from 'lucide-react';

export default function App() {
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [stats, setStats] = useState<DayStats>(() => loadTodayStats());
  const [notificationStatus, setNotificationStatus] = useState<NotificationStatus>(() =>
    getNotificationStatus()
  );

  const [mode, setMode] = useState<TimerMode>('work');
  const [secondsRemaining, setSecondsRemaining] = useState<number>(() => settings.workIntervalMinutes * 60);
  const [totalSeconds, setTotalSeconds] = useState<number>(() => settings.workIntervalMinutes * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isBreakModalOpen, setIsBreakModalOpen] = useState<boolean>(false);
  const [bannerAlert, setBannerAlert] = useState<{ title: string; message: string } | null>(null);

  // Keep a stable ref to settings for the interval callback
  const settingsRef = useRef(settings);
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  // Request notification permission handler
  const handleRequestNotification = useCallback(async () => {
    const status = await requestNotificationPermission();
    setNotificationStatus(status);
  }, []);

  // Trigger alert sound and desktop notification
  const triggerAlarm = useCallback((type: 'standup' | 'work_resume') => {
    const currentSettings = settingsRef.current;
    
    // Play custom synthesized sound
    if (currentSettings.soundEnabled) {
      playSound(currentSettings.selectedSound, currentSettings.soundVolume);
    }

    if (type === 'standup') {
      startTabFlashing('⏰ STAND UP & STRETCH!');
      
      // Desktop system notification
      sendDesktopNotification(
        '⏰ Time to Stand Up & Move!',
        `You have been sitting for ${currentSettings.workIntervalMinutes} minutes. Stand up, stretch, and grab some water!`,
        {
          tag: 'standup-alarm',
          onClick: () => {
            setIsBreakModalOpen(true);
          },
        }
      );

      setBannerAlert({
        title: 'Time to Stand Up!',
        message: `Great focus session! Stand up for ${currentSettings.breakIntervalMinutes} minutes to decompress your spine.`,
      });
      setIsBreakModalOpen(true);
    } else {
      startTabFlashing('💻 Time to Focus');
      sendDesktopNotification(
        '💻 Break Completed!',
        'Ready to get back to focused work? Sit tall with good posture.',
        { tag: 'work-resume-alarm' }
      );
      setBannerAlert({
        title: 'Break Concluded',
        message: 'Ready for your next productive sitting session. Remember good posture!',
      });
      setTimeout(() => stopTabFlashing(), 4000);
    }
  }, []);

  // Main countdown timer effect
  useEffect(() => {
    let intervalId: number | null = null;

    if (isRunning) {
      intervalId = window.setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            // Timer concluded!
            if (mode === 'work') {
              // Transition to break
              triggerAlarm('standup');
              const breakSecs = settingsRef.current.breakIntervalMinutes * 60;
              setMode('break');
              setTotalSeconds(breakSecs);
              setIsRunning(settingsRef.current.autoStartBreak);
              return breakSecs;
            } else {
              // Break finished -> Transition to work
              triggerAlarm('work_resume');
              const workSecs = settingsRef.current.workIntervalMinutes * 60;
              setMode('work');
              setTotalSeconds(workSecs);
              setIsRunning(settingsRef.current.autoStartWork);
              // Record stat
              const updatedStats = recordCompletedBreak(settingsRef.current.breakIntervalMinutes);
              setStats(updatedStats);
              return workSecs;
            }
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isRunning, mode, triggerAlarm]);

  // Handle Play/Pause
  const togglePlay = () => {
    if (!isRunning) {
      stopTabFlashing();
    }
    setIsRunning(!isRunning);
  };

  // Reset current timer
  const handleReset = () => {
    stopTabFlashing();
    const duration = mode === 'work' ? settings.workIntervalMinutes * 60 : settings.breakIntervalMinutes * 60;
    setSecondsRemaining(duration);
    setTotalSeconds(duration);
    setIsRunning(false);
  };

  // Skip current session
  const handleSkip = () => {
    stopTabFlashing();
    if (mode === 'work') {
      const breakSecs = settings.breakIntervalMinutes * 60;
      setMode('break');
      setSecondsRemaining(breakSecs);
      setTotalSeconds(breakSecs);
      setIsRunning(true);
    } else {
      const workSecs = settings.workIntervalMinutes * 60;
      setMode('work');
      setSecondsRemaining(workSecs);
      setTotalSeconds(workSecs);
      setIsRunning(true);
    }
  };

  // Add extra minutes
  const handleAddMinutes = (mins: number) => {
    const extra = mins * 60;
    setSecondsRemaining((prev) => prev + extra);
    setTotalSeconds((prev) => prev + extra);
  };

  // Take break immediately
  const handleTakeBreakNow = () => {
    stopTabFlashing();
    triggerAlarm('standup');
    const breakSecs = settings.breakIntervalMinutes * 60;
    setMode('break');
    setSecondsRemaining(breakSecs);
    setTotalSeconds(breakSecs);
    setIsRunning(true);
    setIsBreakModalOpen(true);
  };

  // Quick Preset Selection from top bar
  const handleSelectWorkPreset = (mins: number) => {
    const newSettings = { ...settings, workIntervalMinutes: mins, hourlyMode: mins === 60 };
    setSettings(newSettings);
    saveSettings(newSettings);
    if (mode === 'work') {
      setSecondsRemaining(mins * 60);
      setTotalSeconds(mins * 60);
      setIsRunning(false);
    }
  };

  // Save settings from modal
  const handleSaveSettings = (newSettings: UserSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
  };

  // Reset timer duration when settings change
  const handleResetTimerToSettings = (newWorkMins: number) => {
    if (mode === 'work') {
      setSecondsRemaining(newWorkMins * 60);
      setTotalSeconds(newWorkMins * 60);
      setIsRunning(false);
    }
  };

  // Sound toggle
  const handleToggleSound = () => {
    const updated = { ...settings, soundEnabled: !settings.soundEnabled };
    setSettings(updated);
    saveSettings(updated);
  };

  // Break modal handlers
  const handleFinishBreak = () => {
    stopTabFlashing();
    setIsBreakModalOpen(false);
    const updated = recordCompletedBreak(settings.breakIntervalMinutes);
    setStats(updated);
    // Move to work mode
    const workSecs = settings.workIntervalMinutes * 60;
    setMode('work');
    setSecondsRemaining(workSecs);
    setTotalSeconds(workSecs);
    setIsRunning(settings.autoStartWork);
  };

  const handlePostpone5Min = () => {
    stopTabFlashing();
    setIsBreakModalOpen(false);
    // Add 5 min to work timer
    setMode('work');
    setSecondsRemaining(5 * 60);
    setTotalSeconds(5 * 60);
    setIsRunning(true);
  };

  return (
    <div className="min-h-screen bg-stone-100/70 text-stone-800 flex flex-col font-sans antialiased selection:bg-amber-100 selection:text-amber-900">
      {/* Header with App Status and Actions */}
      <Header
        onOpenSettings={() => setIsSettingsOpen(true)}
        soundEnabled={settings.soundEnabled}
        onToggleSound={handleToggleSound}
        notificationStatus={notificationStatus}
        onRequestNotification={handleRequestNotification}
      />

      {/* Optional In-App Banner for Alerts */}
      {bannerAlert && (
        <div className="bg-amber-500 text-white px-6 py-2.5 flex items-center justify-between text-xs font-medium shadow-xs">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-200" />
            <span>
              <strong>{bannerAlert.title}</strong> — {bannerAlert.message}
            </span>
          </div>
          <button
            onClick={() => setBannerAlert(null)}
            className="text-amber-100 hover:text-white underline font-semibold cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6 items-center justify-center">
        {/* Quick Interval Preset Selector Pills */}
        <div className="w-full flex items-center justify-between flex-wrap gap-2 pb-1">
          <div className="flex items-center gap-1.5 text-xs text-stone-500 font-medium">
            <Clock className="w-3.5 h-3.5" />
            <span>Quick Reminder Intervals:</span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {[20, 30, 45, 50, 60].map((mins) => {
              const isActive = settings.workIntervalMinutes === mins;
              return (
                <button
                  key={mins}
                  id={`btn-quick-preset-${mins}m`}
                  onClick={() => handleSelectWorkPreset(mins)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-amber-600 text-white shadow-2xs font-semibold'
                      : 'bg-white hover:bg-stone-200/70 text-stone-600 border border-stone-200/80'
                  }`}
                >
                  {mins === 60 ? 'Hourly (60m)' : `${mins}m`}
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary Circular Countdown Display */}
        <TimerRing
          mode={mode}
          secondsRemaining={secondsRemaining}
          totalSeconds={totalSeconds}
          isRunning={isRunning}
          onTogglePlay={togglePlay}
          onReset={handleReset}
          onSkip={handleSkip}
          onAddMinutes={handleAddMinutes}
          onTakeBreakNow={handleTakeBreakNow}
        />

        {/* Today's Stats Bar */}
        <StatsBar stats={stats} dailyGoal={settings.dailyGoalBreaks} />

        {/* Ergonomic Posture Reference Tips */}
        <QuickPostureGuide />
      </main>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSaveSettings={handleSaveSettings}
        notificationStatus={notificationStatus}
        onNotificationStatusChange={setNotificationStatus}
        onResetTimerToSettings={handleResetTimerToSettings}
      />

      {/* Active Break Modal with Stretch Guidance */}
      <BreakModal
        isOpen={isBreakModalOpen}
        secondsRemaining={secondsRemaining}
        totalSeconds={totalSeconds}
        onFinishBreak={handleFinishBreak}
        onPostpone5Min={handlePostpone5Min}
      />
    </div>
  );
}
