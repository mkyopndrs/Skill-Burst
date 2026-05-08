import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useColors } from "@/hooks/useColors";
import type { Course } from "@/contexts/LearningContext";

interface CourseCardProps {
  course: Course;
  completedModules: string[];
  onPress: () => void;
  compact?: boolean;
}

const CATEGORY_ICONS: Record<string, string> = {
  "AI & ML": "cpu",
  Programming: "code",
  Design: "pen-tool",
  Marketing: "trending-up",
  Security: "shield",
  Data: "bar-chart-2",
  Cloud: "cloud",
  Business: "briefcase",
};

export function CourseCard({
  course,
  completedModules,
  onPress,
  compact = false,
}: CourseCardProps) {
  const colors = useColors();

  const completedCount = course.modules.filter((m) =>
    completedModules.includes(m.id)
  ).length;
  const progress = completedCount / course.modules.length;
  const isStarted = completedCount > 0;
  const isCompleted = completedCount === course.modules.length;

  const iconName = (CATEGORY_ICONS[course.category] ?? "book") as keyof typeof Feather.glyphMap;

  const difficultyColor =
    course.difficulty === "Beginner"
      ? colors.success
      : course.difficulty === "Intermediate"
      ? colors.warning
      : colors.accent;

  if (compact) {
    return (
      <TouchableOpacity
        onPress={onPress}
        style={[
          styles.compactCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
        activeOpacity={0.75}
      >
        <View
          style={[
            styles.compactIcon,
            { backgroundColor: course.categoryColor + "20" },
          ]}
        >
          <Feather name={iconName} size={20} color={course.categoryColor} />
        </View>
        <View style={styles.compactInfo}>
          <Text
            style={[styles.compactTitle, { color: colors.foreground }]}
            numberOfLines={1}
          >
            {course.title}
          </Text>
          <Text style={[styles.compactMeta, { color: colors.mutedForeground }]}>
            {course.duration} min · {course.totalXP} XP
          </Text>
          {isStarted && (
            <View style={[styles.miniTrack, { backgroundColor: colors.muted }]}>
              <View
                style={[
                  styles.miniFill,
                  {
                    backgroundColor: isCompleted
                      ? colors.success
                      : colors.primary,
                    width: `${Math.max(4, progress * 100)}%`,
                  },
                ]}
              />
            </View>
          )}
        </View>
        <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
      activeOpacity={0.75}
    >
      <View style={styles.cardHeader}>
        <View
          style={[
            styles.categoryBadge,
            { backgroundColor: course.categoryColor + "18" },
          ]}
        >
          <Feather name={iconName} size={14} color={course.categoryColor} />
          <Text style={[styles.categoryText, { color: course.categoryColor }]}>
            {course.category}
          </Text>
        </View>
        <View
          style={[
            styles.difficultyBadge,
            { backgroundColor: difficultyColor + "18" },
          ]}
        >
          <Text style={[styles.difficultyText, { color: difficultyColor }]}>
            {course.difficulty}
          </Text>
        </View>
      </View>

      <Text style={[styles.title, { color: colors.foreground }]}>
        {course.title}
      </Text>
      <Text
        style={[styles.description, { color: colors.mutedForeground }]}
        numberOfLines={2}
      >
        {course.description}
      </Text>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Feather name="clock" size={12} color={colors.mutedForeground} />
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
            {course.duration} min
          </Text>
        </View>
        <View style={styles.metaItem}>
          <Feather name="layers" size={12} color={colors.mutedForeground} />
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
            {course.modules.length} modules
          </Text>
        </View>
        <View style={styles.metaItem}>
          <Feather name="star" size={12} color={colors.xpColor} />
          <Text style={[styles.metaText, { color: colors.xpColor }]}>
            {course.totalXP} XP
          </Text>
        </View>
      </View>

      {isStarted && (
        <View style={styles.progressSection}>
          <View style={[styles.progressTrack, { backgroundColor: colors.muted }]}>
            <View
              style={[
                styles.progressFill,
                {
                  backgroundColor: isCompleted ? colors.success : colors.primary,
                  width: `${Math.max(4, progress * 100)}%`,
                },
              ]}
            />
          </View>
          <Text style={[styles.progressText, { color: colors.mutedForeground }]}>
            {isCompleted
              ? "Completed"
              : `${completedCount}/${course.modules.length} modules`}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    gap: 10,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categoryBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  difficultyText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  title: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    lineHeight: 22,
  },
  description: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
  },
  metaRow: {
    flexDirection: "row",
    gap: 14,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  progressSection: {
    gap: 6,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  progressText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  compactCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  compactIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  compactInfo: {
    flex: 1,
    gap: 3,
  },
  compactTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  compactMeta: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  miniTrack: {
    height: 4,
    borderRadius: 2,
    overflow: "hidden",
    marginTop: 4,
  },
  miniFill: {
    height: "100%",
    borderRadius: 2,
  },
});
