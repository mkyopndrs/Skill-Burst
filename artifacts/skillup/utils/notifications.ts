import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

export interface NotificationSettings {
  enabled: boolean;
  hour: number;
  minute: number;
}

const STREAK_NOTIFICATION_ID_KEY = "streak-reminder";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === "granted") return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

export async function scheduleStreakReminder(
  settings: NotificationSettings,
  streakCount: number
): Promise<boolean> {
  if (Platform.OS === "web") return false;

  await cancelStreakReminder();

  if (!settings.enabled) return false;

  const granted = await requestNotificationPermission();
  if (!granted) return false;

  const streakMsg =
    streakCount > 0
      ? `Don't break your ${streakCount}-day streak!`
      : "Start a new learning streak today!";

  await Notifications.scheduleNotificationAsync({
    identifier: STREAK_NOTIFICATION_ID_KEY,
    content: {
      title: "SkillUp — Time to Learn",
      body: `${streakMsg} Open SkillUp and complete a module.`,
      data: { type: "streak-reminder" },
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: settings.hour,
      minute: settings.minute,
    },
  });

  return true;
}

export async function cancelStreakReminder(): Promise<void> {
  if (Platform.OS === "web") return;
  try {
    await Notifications.cancelScheduledNotificationAsync(
      STREAK_NOTIFICATION_ID_KEY
    );
  } catch {
    // May not exist yet — that's fine
  }
}

export async function getScheduledReminders(): Promise<
  Notifications.NotificationRequest[]
> {
  if (Platform.OS === "web") return [];
  return Notifications.getAllScheduledNotificationsAsync();
}

export function formatTime(hour: number, minute: number): string {
  const period = hour >= 12 ? "PM" : "AM";
  const h = hour % 12 === 0 ? 12 : hour % 12;
  const m = minute.toString().padStart(2, "0");
  return `${h}:${m} ${period}`;
}
