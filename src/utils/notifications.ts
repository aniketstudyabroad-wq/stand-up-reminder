export type NotificationStatus = 'granted' | 'denied' | 'default' | 'unsupported';

export function getNotificationStatus(): NotificationStatus {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission as NotificationStatus;
}

export async function requestNotificationPermission(): Promise<NotificationStatus> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const permission = await Notification.requestPermission();
    return permission as NotificationStatus;
  } catch (e) {
    console.warn('Error requesting notification permission:', e);
    return Notification.permission as NotificationStatus;
  }
}

export function sendDesktopNotification(
  title: string,
  body: string,
  options: { tag?: string; onClick?: () => void } = {}
): Notification | null {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return null;
  }

  if (Notification.permission === 'granted') {
    try {
      const notification = new Notification(title, {
        body,
        icon: '/favicon.ico',
        tag: options.tag || 'standup-reminder',
        requireInteraction: false,
      });

      if (options.onClick) {
        notification.onclick = () => {
          window.focus();
          options.onClick?.();
          notification.close();
        };
      }

      return notification;
    } catch (err) {
      console.warn('Could not trigger system notification:', err);
      return null;
    }
  }

  return null;
}

// Flashes the document tab title when a timer completes
let flashInterval: number | null = null;
let originalTitle = typeof document !== 'undefined' ? document.title : 'Stand Up Reminder';

export function startTabFlashing(message: string): void {
  if (typeof document === 'undefined') return;
  if (flashInterval) clearInterval(flashInterval);
  
  if (!originalTitle || originalTitle.includes('⏰')) {
    originalTitle = 'Stand Up Reminder';
  }

  let toggle = false;
  flashInterval = window.setInterval(() => {
    document.title = toggle ? message : originalTitle;
    toggle = !toggle;
  }, 1000);
}

export function stopTabFlashing(): void {
  if (flashInterval) {
    clearInterval(flashInterval);
    flashInterval = null;
  }
  if (typeof document !== 'undefined') {
    document.title = originalTitle || 'Stand Up Reminder';
  }
}
