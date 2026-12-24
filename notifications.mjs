const NOTIF_STORE_KEY = 'el-bola.notif.v1';
const SEVEN_DAYS_MS = 7 * 24 * 3600 * 1000;

const TURN_LINES = [
  'الورق مستنيك عالترابيزة.. العب قبل التايمر ما يصفّر!',
  'الدور عليك يا معلّم — الترابيزة كلها باصّالك!',
  'إيدك على الكارت! دورك دلوقتي في البولة اللايف.'
];

const ROOM_FULL_LINES = [
  'الترابيزة كملت ٤/٤ والورق بيتفنّط — ادخل اقعد مكانك!',
  'الشلة اكتملت عالترابيزة! يلا ابدأوا البولة.',
  'الرابع وصل! الترابيزة جاهزة لتوزيع الورق دلوقتي.'
];

const WEEKLY_REMINDER_LINES = [
  'بقالك ٧ أيام مفتحتش البولة.. الكوتشينة وحشتها قعدتكم والتحدي اليومي مستنيك!',
  'أسبوع من غير ولا بولة؟ ادخل شوف ترتيب الدوري وجرّب التحدي اليومي النهاردة!',
  'الترابيزة فاضية من غيرك بقالها أسبوع — ارجع سخّن إيدك مع التحدي اليومي!'
];

function pickLine(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function readNotifSettings() {
  try {
    const raw = JSON.parse(localStorage.getItem(NOTIF_STORE_KEY) || 'null');
    return {
      enabled: raw?.enabled !== false,
      weeklyReminder: raw?.weeklyReminder !== false,
      lastOpenedAt: Number(raw?.lastOpenedAt) || Date.now(),
      lastWeeklyShownAt: Number(raw?.lastWeeklyShownAt) || 0
    };
  } catch {
    return { enabled: true, weeklyReminder: true, lastOpenedAt: Date.now(), lastWeeklyShownAt: 0 };
  }
}

export function saveNotifSettings(patch = {}) {
  const next = { ...readNotifSettings(), ...patch };
  try { localStorage.setItem(NOTIF_STORE_KEY, JSON.stringify(next)); } catch {}
  syncWeeklyReminderWithSw(next);
  return next;
}

export function notificationPermissionState() {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

export async function requestBolaNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  try {
    const res = await Notification.requestPermission();
    if (res === 'granted') {
      saveNotifSettings({ enabled: true, lastOpenedAt: Date.now() });
      try {
        const reg = await navigator.serviceWorker?.ready;
        if (reg?.periodicSync) {
          await reg.periodicSync.register('bola-weekly-check', { minInterval: 24 * 3600 * 1000 });
        }
      } catch {}
    }
    return res;
  } catch {
    return Notification.permission || 'default';
  }
}

export async function dispatchBolaNotification({ title, body, tag = 'bola-alert', url = './#menu', forceWhenVisible = false } = {}) {
  const cfg = readNotifSettings();
  if (!cfg.enabled) return false;
  if (!forceWhenVisible && typeof document !== 'undefined' && !document.hidden) return false;
  if (notificationPermissionState() !== 'granted') return false;

  const payload = {
    body: body || '',
    icon: './club-192.png?v=88',
    badge: './club-192.png?v=88',
    dir: 'rtl',
    lang: 'ar-EG',
    tag,
    renotify: true,
    vibrate: [120, 60, 140],
    data: { url }
  };

  try {
    const reg = await navigator.serviceWorker?.ready;
    if (reg?.showNotification) {
      await reg.showNotification(title, payload);
      return true;
    }
  } catch {}

  try {
    const n = new Notification(title, payload);
    n.onclick = () => { try { window.focus(); if (url) location.href = url; n.close(); } catch {} };
    return true;
  } catch {
    return false;
  }
}

export function notifyMyTurnBackground(roomCode = '', scope = 'friendly') {
  const url = roomCode && roomCode !== 'DEMO' && roomCode !== 'DAILY'
    ? ('./#' + (scope === 'league' ? 'league/online' : 'friendly/online'))
    : './#friendly';
  return dispatchBolaNotification({
    title: 'البولة · دورك عالترابيزة!',
    body: pickLine(TURN_LINES),
    tag: 'bola-turn-' + (roomCode || 'live'),
    url
  });
}

export function notifyRoomFullBackground(roomCode = '', scope = 'friendly') {
  const url = './#' + (scope === 'league' ? 'league/online' : 'friendly/online');
  return dispatchBolaNotification({
    title: 'البولة · الترابيزة كملت ٤/٤ (' + roomCode + ')',
    body: pickLine(ROOM_FULL_LINES),
    tag: 'bola-room-full-' + roomCode,
    url
  });
}

export function sendTestBolaNotification() {
  return dispatchBolaNotification({
    title: 'البولة · إشعارات الترابيزة شغّالة!',
    body: 'كده هيوصلك تنبيه أول ما الترابيزة تكمل ٤/٤ أو ييجي دورك وإنت بره اللعبة.',
    tag: 'bola-test',
    url: './#settings/gameplay',
    forceWhenVisible: true
  });
}

export function syncWeeklyReminderWithSw(cfg = readNotifSettings()) {
  if (typeof navigator === 'undefined' || !navigator.serviceWorker) return;
  const msg = {
    type: 'SYNC_ACTIVITY_PING',
    lastOpenedAt: cfg.lastOpenedAt || Date.now(),
    weeklyReminder: cfg.weeklyReminder !== false && cfg.enabled !== false,
    line: pickLine(WEEKLY_REMINDER_LINES)
  };
  try {
    if (navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage(msg);
    } else {
      navigator.serviceWorker.ready.then(reg => reg?.active?.postMessage(msg)).catch(() => {});
    }
  } catch {}
}

export function checkAndRecordAppVisit(onWelcomeBackToast) {
  const prev = readNotifSettings();
  const now = Date.now();
  const gapMs = now - (prev.lastOpenedAt || now);
  const returnedAfterWeek = prev.lastOpenedAt > 0 && gapMs >= SEVEN_DAYS_MS;

  saveNotifSettings({ lastOpenedAt: now });

  if (returnedAfterWeek && prev.weeklyReminder) {
    const days = Math.floor(gapMs / (24 * 3600 * 1000));
    if (typeof onWelcomeBackToast === 'function') {
      onWelcomeBackToast('منوّر الترابيزة بعد غيبة ' + days + ' يوم! التحدي اليومي جاهز في قسم التدريب.');
    }
  }
}
