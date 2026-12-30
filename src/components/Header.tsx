import React from 'react';
import { Settings, Bell, BellOff, Volume2, VolumeX, ShieldCheck, ShieldAlert } from 'lucide-react';
import { NotificationStatus } from '../utils/notifications';

interface HeaderProps {
  onOpenSettings: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  notificationStatus: NotificationStatus;
  onRequestNotification: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenSettings,
  soundEnabled,
  onToggleSound,
  notificationStatus,
  onRequestNotification,
}) => {
  return (
    <header id="app-header" className="w-full flex items-center justify-between py-4 px-6 border-b border-stone-200/80 bg-white/80 backdrop-blur-xs">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            {/* Person standing up icon */}
            <circle cx="12" cy="4" r="2" />
            <path d="M12 7v7" />
            <path d="m8 11 4-2 4 2" />
            <path d="m9 20 3-6 3 6" />
          </svg>
        </div>
        <div>
          <h1 className="text-base font-semibold text-stone-900 tracking-tight leading-tight">Stand Up Reminder</h1>
          <p className="text-xs text-stone-500 font-medium">Desktop Posture & Ergonomic Assistant</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Notification Status Badge / Quick Action */}
        {notificationStatus === 'granted' ? (
          <div
            id="notification-status-badge"
            title="System notifications enabled"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200/70 text-emerald-700 text-xs font-medium cursor-default"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Desktop Alerts Active</span>
          </div>
        ) : notificationStatus === 'unsupported' ? (
          <div
            id="notification-status-badge"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-stone-100 text-stone-500 text-xs font-medium"
          >
            <BellOff className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">In-App Audio Only</span>
          </div>
        ) : (
          <button
            id="btn-enable-notifications-header"
            onClick={onRequestNotification}
            title="Click to enable desktop system notifications"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-xs font-medium transition-colors"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
            <span>Enable System Alerts</span>
          </button>
        )}

        {/* Quick Sound Toggle */}
        <button
          id="btn-toggle-sound-header"
          onClick={onToggleSound}
          title={soundEnabled ? 'Mute sound alerts' : 'Unmute sound alerts'}
          className={`p-2 rounded-lg border transition-colors ${
            soundEnabled
              ? 'bg-stone-100/80 hover:bg-stone-200/80 text-stone-700 border-stone-200'
              : 'bg-rose-50 hover:bg-rose-100 text-rose-600 border-rose-200'
          }`}
          aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        {/* Settings Button */}
        <button
          id="btn-open-settings"
          onClick={onOpenSettings}
          title="Open Settings Menu"
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-xs font-medium transition-colors shadow-xs"
        >
          <Settings className="w-3.5 h-3.5" />
          <span>Settings</span>
        </button>
      </div>
    </header>
  );
};
