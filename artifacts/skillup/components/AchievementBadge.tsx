import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: keyof typeof Feather.glyphMap;
  color: string;
  xpReward: number;
}

interface AchievementBadgeProps {
  achievement: Achievement;
  unlocked: boolean;
}

export function AchievementBadge({ achievement, unlocked }: AchievementBadgeProps) {
  const colors = useColors();

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.badge,
          {
            backgroundColor: unlocked
              ? achievement.color + "20"
              : colors.muted,
            borderColor: unlocked ? achievement.color + "40" : colors.border,
          },
        ]}
      >
        <Feather
          name={achievement.icon}
          size={24}
          color={unlocked ? achievement.color : colors.mutedForeground}
        />
        {unlocked && (
          <View style={[styles.checkmark, { backgroundColor: achievement.color }]}>
            <Feather name="check" size={8} color="#fff" />
          </View>
        )}
      </View>
      <Text
        style={[
          styles.title,
          { color: unlocked ? colors.foreground : colors.mutedForeground },
        ]}
        numberOfLines={2}
      >
        {achievement.title}
      </Text>
    </View>
  );
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first-step", title: "First Step", description: "Complete your first module", icon: "flag", color: "#6C47FF", xpReward: 50 },
  { id: "quick-learner", title: "Quick Learner", description: "Complete 5 modules", icon: "zap", color: "#F59E0B", xpReward: 100 },
  { id: "streak-3", title: "On a Roll", description: "3-day learning streak", icon: "award", color: "#FF6B35", xpReward: 75 },
  { id: "streak-7", title: "Streak Master", description: "7-day learning streak", icon: "star", color: "#EF4444", xpReward: 200 },
  { id: "quiz-ace", title: "Quiz Ace", description: "Ace 3 quizzes in a row", icon: "check-circle", color: "#10B981", xpReward: 150 },
  { id: "ai-explorer", title: "AI Explorer", description: "Complete an AI course", icon: "cpu", color: "#6C47FF", xpReward: 200 },
  { id: "social", title: "Social Butterfly", description: "Join the community", icon: "users", color: "#EC4899", xpReward: 50 },
  { id: "career-focused", title: "Career Focused", description: "Set your career goal", icon: "target", color: "#3B82F6", xpReward: 100 },
  { id: "course-complete", title: "Course Master", description: "Complete a full course", icon: "book", color: "#8B5CF6", xpReward: 300 },
];

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    gap: 6,
    width: 80,
  },
  badge: {
    width: 60,
    height: 60,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  checkmark: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
    lineHeight: 14,
  },
});
