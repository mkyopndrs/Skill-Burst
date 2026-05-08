import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import {
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AIInsightCard } from "@/components/AIInsightCard";
import { CourseCard } from "@/components/CourseCard";
import { XPBar } from "@/components/XPBar";
import { useLearning } from "@/contexts/LearningContext";
import { useUser } from "@/contexts/UserContext";
import { useColors } from "@/hooks/useColors";

const AI_INSIGHTS = [
  {
    title: "Python is trending in your field",
    insight: "73% of Data Science job postings require Python. Based on your goal, adding Python to your skillset could increase your job-match rate by 40%.",
    action: "Start Python course",
    courseId: "python-crash-course",
  },
  {
    title: "You're close to Level up",
    insight: "You need just 150 more XP to reach the next level. Completing one quiz today will get you there!",
    action: "Browse courses",
    courseId: null,
  },
];

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useUser();
  const { courses } = useLearning();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;
  const insight = AI_INSIGHTS[user.xp > 200 ? 1 : 0];

  const todayPicks = courses.slice(0, 4);
  const continueId = user.completedModules.length > 0
    ? courses.find((c) =>
        c.modules.some((m) => user.completedModules.includes(m.id)) &&
        !c.modules.every((m) => user.completedModules.includes(m.id))
      )
    : null;

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const goalProgress = Math.min(
    1,
    user.weeklyCompletedModules / user.weeklyGoalModules
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: bottomPad + 80,
        }}
      >
        {/* Header */}
        <LinearGradient
          colors={[colors.gradientStart, colors.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.header, { paddingTop: topPad + 16 }]}
        >
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>{greeting()}</Text>
              <Text style={styles.userName}>{user.name || "Learner"}</Text>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.notifBtn}>
                <Feather name="bell" size={20} color="rgba(255,255,255,0.9)" />
              </TouchableOpacity>
              <View style={[styles.avatar, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
                <Text style={styles.avatarText}>
                  {(user.name || "L")[0].toUpperCase()}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.xpContainer}>
            <XPBar xp={user.xp} level={user.level} />
          </View>
        </LinearGradient>

        <View style={styles.body}>
          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.statIcon, { backgroundColor: colors.streakColor + "20" }]}>
                <Feather name="activity" size={18} color={colors.streakColor} />
              </View>
              <Text style={[styles.statValue, { color: colors.foreground }]}>
                {user.streak}
              </Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                Day Streak
              </Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.statIcon, { backgroundColor: colors.xpColor + "20" }]}>
                <Feather name="award" size={18} color={colors.xpColor} />
              </View>
              <Text style={[styles.statValue, { color: colors.foreground }]}>
                {user.xp}
              </Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                Total XP
              </Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.statIcon, { backgroundColor: colors.primary + "20" }]}>
                <Feather name="check-circle" size={18} color={colors.primary} />
              </View>
              <Text style={[styles.statValue, { color: colors.foreground }]}>
                {user.completedModules.length}
              </Text>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
                Modules
              </Text>
            </View>
          </View>

          {/* Weekly Goal Card */}
          <View style={[styles.goalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.goalHeader}>
              <View>
                <Text style={[styles.goalTitle, { color: colors.foreground }]}>
                  Weekly Goal
                </Text>
                <Text style={[styles.goalSub, { color: colors.mutedForeground }]}>
                  {user.weeklyCompletedModules} / {user.weeklyGoalModules} modules
                </Text>
              </View>
              <Text style={[styles.goalPct, { color: colors.primary }]}>
                {Math.round(goalProgress * 100)}%
              </Text>
            </View>
            <View style={[styles.goalTrack, { backgroundColor: colors.muted }]}>
              <View
                style={[
                  styles.goalFill,
                  {
                    backgroundColor: colors.primary,
                    width: `${Math.max(4, goalProgress * 100)}%`,
                  },
                ]}
              />
            </View>
          </View>

          {/* Continue Learning */}
          {continueId && (
            <>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Continue Learning
              </Text>
              <CourseCard
                course={continueId}
                completedModules={user.completedModules}
                onPress={() => router.push(`/course/${continueId.id}`)}
                compact
              />
            </>
          )}

          {/* Today's Picks */}
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Today's Picks
          </Text>
          <FlatList
            data={todayPicks}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 12, paddingRight: 4 }}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => router.push(`/course/${item.id}`)}
                style={[
                  styles.pickCard,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
                activeOpacity={0.75}
              >
                <View
                  style={[
                    styles.pickIcon,
                    { backgroundColor: item.categoryColor + "20" },
                  ]}
                >
                  <Feather
                    name="book-open"
                    size={22}
                    color={item.categoryColor}
                  />
                </View>
                <Text
                  style={[styles.pickTitle, { color: colors.foreground }]}
                  numberOfLines={2}
                >
                  {item.title}
                </Text>
                <Text
                  style={[styles.pickMeta, { color: colors.mutedForeground }]}
                >
                  {item.duration} min · {item.difficulty}
                </Text>
                <View
                  style={[
                    styles.pickXP,
                    { backgroundColor: colors.xpColor + "20" },
                  ]}
                >
                  <Text style={[styles.pickXPText, { color: colors.xpColor }]}>
                    +{item.totalXP} XP
                  </Text>
                </View>
              </TouchableOpacity>
            )}
          />

          {/* AI Insight */}
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            AI Recommendation
          </Text>
          <AIInsightCard
            title={insight.title}
            insight={insight.insight}
            action={insight.action}
            onAction={() => {
              if (insight.courseId) {
                router.push(`/course/${insight.courseId}`);
              } else {
                router.push("/(tabs)/learn");
              }
            }}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  greeting: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.75)",
  },
  userName: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  notifBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  xpContainer: {
    gap: 4,
  },
  body: {
    padding: 20,
    gap: 16,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  statCard: {
    flex: 1,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    gap: 6,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  goalCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  goalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  goalTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  goalSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  goalPct: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  goalTrack: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  goalFill: {
    height: "100%",
    borderRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  pickCard: {
    width: 160,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
  },
  pickIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  pickTitle: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    lineHeight: 18,
  },
  pickMeta: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  pickXP: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  pickXPText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
  },
});
