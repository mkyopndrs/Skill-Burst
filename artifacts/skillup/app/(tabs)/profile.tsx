import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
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

const SETTINGS = [
  { id: "notifications", label: "Notifications", icon: "bell" as const },
  { id: "dark-mode", label: "Appearance", icon: "moon" as const },
  { id: "privacy", label: "Privacy", icon: "shield" as const },
  { id: "help", label: "Help & Support", icon: "help-circle" as const },
];

const CAREER_GOAL_LABELS: Record<string, string> = {
  "software-dev": "Software Developer",
  "data-scientist": "Data Scientist",
  "ux-designer": "UX Designer",
  "digital-marketer": "Digital Marketer",
  "cybersecurity": "Cybersecurity Expert",
  "product-manager": "Product Manager",
  "ai-engineer": "AI / ML Engineer",
  "entrepreneur": "Entrepreneur",
};

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user, resetProgress } = useUser();
  const { courses } = useLearning();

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
            <View style={[styles.avatarLarge, { backgroundColor: colors.primary + "25" }]}>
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
            <View style={[styles.goalBadge, { backgroundColor: colors.primary + "15" }]}>
              <Feather name="target" size={12} color={colors.primary} />
              <Text style={[styles.goalBadgeText, { color: colors.primary }]}>
                Aspiring {CAREER_GOAL_LABELS[user.careerGoal] ?? "Professional"}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.body}>
          {/* Stats */}
          <View style={styles.statsGrid}>
            <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.statBoxValue, { color: colors.xpColor }]}>
                {user.xp}
              </Text>
              <Text style={[styles.statBoxLabel, { color: colors.mutedForeground }]}>
                Total XP
              </Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.statBoxValue, { color: colors.primary }]}>
                {user.level}
              </Text>
              <Text style={[styles.statBoxLabel, { color: colors.mutedForeground }]}>
                Level
              </Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.statBoxValue, { color: colors.streakColor }]}>
                {user.streak}
              </Text>
              <Text style={[styles.statBoxLabel, { color: colors.mutedForeground }]}>
                Day Streak
              </Text>
            </View>
            <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.statBoxValue, { color: colors.secondary }]}>
                {completedCourses}
              </Text>
              <Text style={[styles.statBoxLabel, { color: colors.mutedForeground }]}>
                Courses
              </Text>
            </View>
          </View>

          {/* Level Progress */}
          <View style={[styles.levelCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.levelCardHeader}>
              <Text style={[styles.levelTitle, { color: colors.foreground }]}>
                Level {user.level}
              </Text>
              <Text style={[styles.levelProgress, { color: colors.mutedForeground }]}>
                {xpForCurrentLevel(user.xp)} / {xpToNextLevel()} XP to Level {user.level + 1}
              </Text>
            </View>
            <View style={[styles.levelTrack, { backgroundColor: colors.muted }]}>
              <View
                style={[
                  styles.levelFill,
                  {
                    backgroundColor: colors.xpColor,
                    width: `${Math.max(4, (xpForCurrentLevel(user.xp) / xpToNextLevel()) * 100)}%`,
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
          <View style={[styles.settingsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {SETTINGS.map((item, i) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.settingRow,
                  i < SETTINGS.length - 1 && { borderBottomColor: colors.border, borderBottomWidth: 1 },
                ]}
                activeOpacity={0.65}
              >
                <View style={[styles.settingIcon, { backgroundColor: colors.muted }]}>
                  <Feather name={item.icon} size={16} color={colors.mutedForeground} />
                </View>
                <Text style={[styles.settingLabel, { color: colors.foreground }]}>
                  {item.label}
                </Text>
                <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
              </TouchableOpacity>
            ))}
          </View>

          {/* Reset */}
          <TouchableOpacity
            onPress={handleReset}
            style={[
              styles.resetBtn,
              { borderColor: colors.destructive + "60" },
            ]}
            activeOpacity={0.75}
          >
            <Feather name="refresh-cw" size={16} color={colors.destructive} />
            <Text style={[styles.resetText, { color: colors.destructive }]}>
              Reset Progress
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
  },
  resetText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
});
