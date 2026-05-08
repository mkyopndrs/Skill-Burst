import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AchievementBadge, ACHIEVEMENTS } from "@/components/AchievementBadge";
import { ProgressRing } from "@/components/ProgressRing";
import { useLearning } from "@/contexts/LearningContext";
import { useUser, xpForCurrentLevel, xpToNextLevel } from "@/contexts/UserContext";
import { useColors } from "@/hooks/useColors";
import {
  cancelStreakReminder,
  formatTime,
  requestNotificationPermission,
  scheduleStreakReminder,
  type NotificationSettings,
} from "@/utils/notifications";

const CAREER_GOAL_LABELS: Record<string, string> = {
  "software-dev": "Software Developer",
  "data-scientist": "Data Scientist",
  "ux-designer": "UX Designer",
  "digital-marketer": "Digital Marketer",
  cybersecurity: "Cybersecurity Expert",
  "product-manager": "Product Manager",
  "ai-engineer": "AI / ML Engineer",
  entrepreneur: "Entrepreneur",
};

function getCareerLabel(careerGoal: string): string {
  if (!careerGoal) return "Professional";
  if (careerGoal.startsWith("custom:")) {
    return careerGoal.replace("custom:", "").trim() || "Professional";
  }
  return CAREER_GOAL_LABELS[careerGoal] ?? "Professional";
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const MINUTES = [0, 15, 30, 45];

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, resetProgress, logout, deleteAccount } = useUser();
  const { courses } = useLearning();

  const [notifModal, setNotifModal] = useState(false);
  const [notifEnabled, setNotifEnabled] = useState(false);
  const [notifHour, setNotifHour] = useState(18);
  const [notifMinute, setNotifMinute] = useState(0);
  const [notifSaved, setNotifSaved] = useState(false);
  const savedAnim = useRef(new Animated.Value(0)).current;

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const completedCourses = courses.filter((c) =>
    c.modules.every((m) => user.completedModules.includes(m.id))
  ).length;

  const overallProgress = Math.min(
    1,
    0.3 + user.xp * 0.0002 + completedCourses * 0.05
  );

  function handleReset() {
    Alert.alert(
      "Reset Progress",
      "This will clear all your XP, completed modules, and badges. Are you sure?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: () => {
            resetProgress();
            router.replace("/");
          },
        },
      ]
    );
  }

  function handleLogout() {
    Alert.alert(
      "Log Out",
      "You'll be taken back to the welcome screen. Your progress will be saved.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Log Out",
          style: "destructive",
          onPress: () => {
            logout();
            router.replace("/");
          },
        },
      ]
    );
  }

  function handleDeleteAccount() {
    Alert.alert(
      "Delete Account",
      "This will permanently erase all your data — XP, badges, courses, and settings. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete Everything",
          style: "destructive",
          onPress: () => {
            deleteAccount();
            router.replace("/");
          },
        },
      ]
    );
  }

  async function handleToggleNotif(value: boolean) {
    if (value && Platform.OS !== "web") {
      const granted = await requestNotificationPermission();
      if (!granted) {
        Alert.alert(
          "Permission Needed",
          "Please enable notifications in your device settings to receive streak reminders.",
          [{ text: "OK" }]
        );
        return;
      }
    }
    setNotifEnabled(value);
  }

  async function handleSaveNotifications() {
    const settings: NotificationSettings = {
      enabled: notifEnabled,
      hour: notifHour,
      minute: notifMinute,
    };

    if (notifEnabled) {
      await scheduleStreakReminder(settings, user.streak);
    } else {
      await cancelStreakReminder();
    }

    setNotifModal(false);
    showSavedToast();
  }

  function showSavedToast() {
    setNotifSaved(true);
    Animated.sequence([
      Animated.timing(savedAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(1800),
      Animated.timing(savedAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => setNotifSaved(false));
  }

  const SETTINGS_ROWS = [
    {
      id: "notifications",
      label: "Streak Reminders",
      icon: "bell" as const,
      value: notifEnabled
        ? `Daily at ${formatTime(notifHour, notifMinute)}`
        : "Off",
      onPress: () => setNotifModal(true),
      destructive: false,
    },
    {
      id: "dark-mode",
      label: "Appearance",
      icon: "moon" as const,
      value: "System",
      onPress: () => {},
      destructive: false,
    },
    {
      id: "privacy",
      label: "Privacy",
      icon: "shield" as const,
      value: "",
      onPress: () => {},
      destructive: false,
    },
    {
      id: "help",
      label: "Help & Support",
      icon: "help-circle" as const,
      value: "",
      onPress: () => {},
      destructive: false,
    },
    {
      id: "logout",
      label: "Log Out",
      icon: "log-out" as const,
      value: "",
      onPress: handleLogout,
      destructive: true,
    },
  ];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPad + 80 }}
      >
        {/* Profile Header */}
        <View
          style={[
            styles.profileHeader,
            {
              paddingTop: topPad + 20,
              backgroundColor: colors.background,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <View style={styles.avatarSection}>
            <View
              style={[
                styles.avatarLarge,
                { backgroundColor: colors.primary + "25" },
              ]}
            >
              <Text style={[styles.avatarLargeText, { color: colors.primary }]}>
                {(user.name || "L")[0].toUpperCase()}
              </Text>
            </View>
            <ProgressRing
              size={96}
              strokeWidth={4}
              progress={overallProgress}
              color={colors.primary}
              trackColor={colors.muted}
            >
              <View />
            </ProgressRing>
          </View>

          <Text style={[styles.profileName, { color: colors.foreground }]}>
            {user.name || "Learner"}
          </Text>
          {user.careerGoal && (
            <View
              style={[
                styles.goalBadge,
                { backgroundColor: colors.primary + "15" },
              ]}
            >
              <Feather name="target" size={12} color={colors.primary} />
              <Text style={[styles.goalBadgeText, { color: colors.primary }]}>
                Aspiring{" "}
                {getCareerLabel(user.careerGoal)}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.body}>
          {/* Stats */}
          <View style={styles.statsGrid}>
            {[
              { label: "Total XP", value: user.xp, color: colors.xpColor },
              { label: "Level", value: user.level, color: colors.primary },
              { label: "Day Streak", value: user.streak, color: colors.streakColor },
              { label: "Courses", value: completedCourses, color: colors.secondary },
            ].map((stat) => (
              <View
                key={stat.label}
                style={[
                  styles.statBox,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.statBoxValue, { color: stat.color }]}>
                  {stat.value}
                </Text>
                <Text
                  style={[
                    styles.statBoxLabel,
                    { color: colors.mutedForeground },
                  ]}
                >
                  {stat.label}
                </Text>
              </View>
            ))}
          </View>

          {/* Level Progress */}
          <View
            style={[
              styles.levelCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.levelCardHeader}>
              <Text style={[styles.levelTitle, { color: colors.foreground }]}>
                Level {user.level}
              </Text>
              <Text
                style={[styles.levelProgress, { color: colors.mutedForeground }]}
              >
                {xpForCurrentLevel(user.xp)} / {xpToNextLevel()} XP to Level{" "}
                {user.level + 1}
              </Text>
            </View>
            <View style={[styles.levelTrack, { backgroundColor: colors.muted }]}>
              <View
                style={[
                  styles.levelFill,
                  {
                    backgroundColor: colors.xpColor,
                    width: `${Math.max(
                      4,
                      (xpForCurrentLevel(user.xp) / xpToNextLevel()) * 100
                    )}%`,
                  },
                ]}
              />
            </View>
          </View>

          {/* Achievements */}
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Achievements
          </Text>
          <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
            {user.earnedBadges.length} / {ACHIEVEMENTS.length} unlocked
          </Text>
          <View style={styles.badgesGrid}>
            {ACHIEVEMENTS.map((achievement) => (
              <AchievementBadge
                key={achievement.id}
                achievement={achievement}
                unlocked={user.earnedBadges.includes(achievement.id)}
              />
            ))}
          </View>

          {/* Settings */}
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Settings
          </Text>
          <View
            style={[
              styles.settingsCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            {SETTINGS_ROWS.map((item, i) => (
              <TouchableOpacity
                key={item.id}
                onPress={item.onPress}
                style={[
                  styles.settingRow,
                  i < SETTINGS_ROWS.length - 1 && {
                    borderBottomColor: colors.border,
                    borderBottomWidth: 1,
                  },
                ]}
                activeOpacity={0.65}
              >
                <View
                  style={[
                    styles.settingIcon,
                    {
                      backgroundColor:
                        item.destructive
                          ? colors.destructive + "15"
                          : item.id === "notifications" && notifEnabled
                          ? colors.primary + "20"
                          : colors.muted,
                    },
                  ]}
                >
                  <Feather
                    name={item.icon}
                    size={16}
                    color={
                      item.destructive
                        ? colors.destructive
                        : item.id === "notifications" && notifEnabled
                        ? colors.primary
                        : colors.mutedForeground
                    }
                  />
                </View>
                <Text
                  style={[
                    styles.settingLabel,
                    {
                      color: item.destructive
                        ? colors.destructive
                        : colors.foreground,
                    },
                  ]}
                >
                  {item.label}
                </Text>
                {item.value ? (
                  <Text
                    style={[
                      styles.settingValue,
                      {
                        color:
                          item.id === "notifications" && notifEnabled
                            ? colors.primary
                            : colors.mutedForeground,
                      },
                    ]}
                  >
                    {item.value}
                  </Text>
                ) : null}
                {!item.destructive && (
                  <Feather
                    name="chevron-right"
                    size={16}
                    color={colors.mutedForeground}
                  />
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Account actions */}
          <View style={styles.accountActions}>
            <TouchableOpacity
              onPress={handleReset}
              style={[
                styles.accountBtn,
                { borderColor: colors.border, backgroundColor: colors.card },
              ]}
              activeOpacity={0.75}
            >
              <Feather name="refresh-cw" size={16} color={colors.mutedForeground} />
              <Text style={[styles.accountBtnText, { color: colors.mutedForeground }]}>
                Reset Progress
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleDeleteAccount}
              style={[
                styles.accountBtn,
                { borderColor: colors.destructive + "50", backgroundColor: colors.destructive + "08" },
              ]}
              activeOpacity={0.75}
            >
              <Feather name="trash-2" size={16} color={colors.destructive} />
              <Text style={[styles.accountBtnText, { color: colors.destructive }]}>
                Delete Account
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Saved toast */}
      {notifSaved && (
        <Animated.View
          style={[
            styles.toast,
            {
              backgroundColor: colors.success,
              opacity: savedAnim,
              bottom: bottomPad + 90,
            },
          ]}
        >
          <Feather name="check-circle" size={16} color="#fff" />
          <Text style={styles.toastText}>
            {notifEnabled
              ? `Reminder set for ${formatTime(notifHour, notifMinute)}`
              : "Reminders turned off"}
          </Text>
        </Animated.View>
      )}

      {/* Notification Settings Modal */}
      <Modal
        visible={notifModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setNotifModal(false)}
      >
        <View style={[styles.modal, { backgroundColor: colors.background }]}>
          {/* Modal Header */}
          <View
            style={[
              styles.modalHeader,
              { borderBottomColor: colors.border },
            ]}
          >
            <TouchableOpacity onPress={() => setNotifModal(false)}>
              <Feather name="x" size={22} color={colors.mutedForeground} />
            </TouchableOpacity>
            <Text
              style={[styles.modalTitle, { color: colors.foreground }]}
            >
              Streak Reminders
            </Text>
            <TouchableOpacity onPress={handleSaveNotifications}>
              <Text style={[styles.saveBtn, { color: colors.primary }]}>
                Save
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={[
              styles.modalBody,
              { paddingBottom: insets.bottom + 40 },
            ]}
          >
            {/* Toggle */}
            <View
              style={[
                styles.toggleCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={styles.toggleLeft}>
                <View
                  style={[
                    styles.toggleIcon,
                    {
                      backgroundColor: notifEnabled
                        ? colors.primary + "20"
                        : colors.muted,
                    },
                  ]}
                >
                  <Feather
                    name="bell"
                    size={20}
                    color={notifEnabled ? colors.primary : colors.mutedForeground}
                  />
                </View>
                <View>
                  <Text
                    style={[styles.toggleLabel, { color: colors.foreground }]}
                  >
                    Daily Reminder
                  </Text>
                  <Text
                    style={[
                      styles.toggleSub,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    {notifEnabled
                      ? `Fires every day at ${formatTime(notifHour, notifMinute)}`
                      : "Tap to enable streak reminders"}
                  </Text>
                </View>
              </View>
              <Switch
                value={notifEnabled}
                onValueChange={handleToggleNotif}
                trackColor={{
                  false: colors.muted,
                  true: colors.primary + "80",
                }}
                thumbColor={notifEnabled ? colors.primary : colors.mutedForeground}
              />
            </View>

            {notifEnabled && (
              <>
                {/* How it works */}
                <View
                  style={[
                    styles.infoCard,
                    {
                      backgroundColor: colors.primary + "10",
                      borderColor: colors.primary + "30",
                    },
                  ]}
                >
                  <Feather name="info" size={15} color={colors.primary} />
                  <Text
                    style={[styles.infoText, { color: colors.foreground }]}
                  >
                    SkillUp will remind you once a day if you haven't completed
                    a module yet. Your streak resets at midnight, so we'll nudge
                    you before then.
                  </Text>
                </View>

                {/* Hour Picker */}
                <Text
                  style={[styles.pickerLabel, { color: colors.foreground }]}
                >
                  Reminder time
                </Text>
                <Text
                  style={[
                    styles.pickerSub,
                    { color: colors.mutedForeground },
                  ]}
                >
                  Choose when you want to be reminded
                </Text>

                {/* Preset times */}
                <View style={styles.presetGrid}>
                  {[
                    { label: "Morning", hour: 8, minute: 0 },
                    { label: "Lunch", hour: 12, minute: 30 },
                    { label: "Afternoon", hour: 15, minute: 0 },
                    { label: "Evening", hour: 18, minute: 0 },
                    { label: "Night", hour: 20, minute: 30 },
                    { label: "Late", hour: 22, minute: 0 },
                  ].map((preset) => {
                    const selected =
                      notifHour === preset.hour &&
                      notifMinute === preset.minute;
                    return (
                      <TouchableOpacity
                        key={preset.label}
                        onPress={() => {
                          setNotifHour(preset.hour);
                          setNotifMinute(preset.minute);
                        }}
                        style={[
                          styles.presetChip,
                          {
                            backgroundColor: selected
                              ? colors.primary
                              : colors.card,
                            borderColor: selected
                              ? colors.primary
                              : colors.border,
                          },
                        ]}
                        activeOpacity={0.75}
                      >
                        <Text
                          style={[
                            styles.presetLabel,
                            {
                              color: selected
                                ? colors.primaryForeground
                                : colors.foreground,
                            },
                          ]}
                        >
                          {preset.label}
                        </Text>
                        <Text
                          style={[
                            styles.presetTime,
                            {
                              color: selected
                                ? "rgba(255,255,255,0.8)"
                                : colors.mutedForeground,
                            },
                          ]}
                        >
                          {formatTime(preset.hour, preset.minute)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Fine-tune hours */}
                <Text
                  style={[styles.pickerLabel, { color: colors.foreground }]}
                >
                  Fine-tune the hour
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.hourRow}
                >
                  {HOURS.map((h) => (
                    <TouchableOpacity
                      key={h}
                      onPress={() => setNotifHour(h)}
                      style={[
                        styles.hourChip,
                        {
                          backgroundColor:
                            notifHour === h ? colors.primary : colors.muted,
                        },
                      ]}
                      activeOpacity={0.75}
                    >
                      <Text
                        style={[
                          styles.hourChipText,
                          {
                            color:
                              notifHour === h
                                ? colors.primaryForeground
                                : colors.mutedForeground,
                          },
                        ]}
                      >
                        {h === 0
                          ? "12am"
                          : h < 12
                          ? `${h}am`
                          : h === 12
                          ? "12pm"
                          : `${h - 12}pm`}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                {/* Minute picker */}
                <Text
                  style={[styles.pickerLabel, { color: colors.foreground }]}
                >
                  Minutes
                </Text>
                <View style={styles.minuteRow}>
                  {MINUTES.map((m) => (
                    <TouchableOpacity
                      key={m}
                      onPress={() => setNotifMinute(m)}
                      style={[
                        styles.minuteChip,
                        {
                          backgroundColor:
                            notifMinute === m ? colors.primary : colors.card,
                          borderColor:
                            notifMinute === m ? colors.primary : colors.border,
                          flex: 1,
                        },
                      ]}
                      activeOpacity={0.75}
                    >
                      <Text
                        style={[
                          styles.minuteChipText,
                          {
                            color:
                              notifMinute === m
                                ? colors.primaryForeground
                                : colors.foreground,
                          },
                        ]}
                      >
                        :{m.toString().padStart(2, "0")}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Preview */}
                <View
                  style={[
                    styles.previewCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View style={styles.previewHeader}>
                    <Text
                      style={[
                        styles.previewApp,
                        { color: colors.mutedForeground },
                      ]}
                    >
                      SkillUp · {formatTime(notifHour, notifMinute)}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.previewTitle,
                      { color: colors.foreground },
                    ]}
                  >
                    SkillUp — Time to Learn
                  </Text>
                  <Text
                    style={[
                      styles.previewBody,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    {user.streak > 0
                      ? `Don't break your ${user.streak}-day streak! Open SkillUp and complete a module.`
                      : "Start a new learning streak today! Open SkillUp and complete a module."}
                  </Text>
                </View>
              </>
            )}
          </ScrollView>

          {/* Bottom save button */}
          <View
            style={[
              styles.modalFooter,
              {
                borderTopColor: colors.border,
                paddingBottom: insets.bottom + 12,
                backgroundColor: colors.background,
              },
            ]}
          >
            <TouchableOpacity
              onPress={handleSaveNotifications}
              style={[styles.saveFullBtn, { backgroundColor: colors.primary }]}
              activeOpacity={0.8}
            >
              <Feather
                name={notifEnabled ? "bell" : "bell-off"}
                size={18}
                color={colors.primaryForeground}
              />
              <Text
                style={[
                  styles.saveFullBtnText,
                  { color: colors.primaryForeground },
                ]}
              >
                {notifEnabled
                  ? `Save — remind me at ${formatTime(notifHour, notifMinute)}`
                  : "Save — no reminders"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  profileHeader: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    gap: 10,
  },
  avatarSection: {
    position: "relative",
    width: 96,
    height: 96,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarLarge: {
    position: "absolute",
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarLargeText: {
    fontSize: 30,
    fontFamily: "Inter_700Bold",
  },
  profileName: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  goalBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  goalBadgeText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  body: {
    padding: 20,
    gap: 16,
  },
  statsGrid: {
    flexDirection: "row",
    gap: 10,
  },
  statBox: {
    flex: 1,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    gap: 4,
  },
  statBoxValue: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  statBoxLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  levelCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 10,
  },
  levelCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  levelTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  levelProgress: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  levelTrack: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  levelFill: {
    height: "100%",
    borderRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  sectionSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: -10,
  },
  badgesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  settingsCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  settingLabel: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  settingValue: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  accountActions: {
    gap: 10,
  },
  accountBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
  },
  accountBtnText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  toast: {
    position: "absolute",
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 30,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  toastText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
  modal: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
  },
  saveBtn: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  modalBody: {
    padding: 20,
    gap: 16,
  },
  toggleCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  toggleLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  toggleIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  toggleLabel: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  toggleSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  infoCard: {
    flexDirection: "row",
    gap: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "flex-start",
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
  },
  pickerLabel: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  pickerSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: -10,
  },
  presetGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  presetChip: {
    width: "30%",
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: "center",
    gap: 3,
    flexGrow: 1,
  },
  presetLabel: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
  },
  presetTime: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  hourRow: {
    gap: 8,
    paddingVertical: 4,
  },
  hourChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    minWidth: 46,
    alignItems: "center",
  },
  hourChipText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  minuteRow: {
    flexDirection: "row",
    gap: 10,
  },
  minuteChip: {
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
  },
  minuteChipText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  previewCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 6,
  },
  previewHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  previewApp: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  previewTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  previewBody: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
  },
  modalFooter: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  saveFullBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 56,
    borderRadius: 16,
  },
  saveFullBtnText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
});
