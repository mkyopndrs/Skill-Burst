import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useUser } from "@/contexts/UserContext";
import { useColors } from "@/hooks/useColors";

const LEADERBOARD = [
  { name: "Zara K.", xp: 4250, level: 9, avatar: "Z", badge: "streak-7" },
  { name: "Marcus T.", xp: 3870, level: 8, avatar: "M", badge: "course-complete" },
  { name: "Priya S.", xp: 3420, level: 7, avatar: "P", badge: "quiz-ace" },
  { name: "James L.", xp: 2980, level: 6, avatar: "J", badge: "quick-learner" },
  { name: "Aisha B.", xp: 2650, level: 6, avatar: "A", badge: "ai-explorer" },
];

const DISCUSSIONS = [
  {
    id: "1",
    author: "Marcus T.",
    avatar: "M",
    topic: "AI & ML",
    title: "Which Python library should I start with for ML — scikit-learn or PyTorch?",
    replies: 14,
    likes: 31,
    time: "2h ago",
    topReply: "scikit-learn is perfect for beginners. PyTorch once you understand the fundamentals!",
  },
  {
    id: "2",
    author: "Priya S.",
    avatar: "P",
    topic: "UX Design",
    title: "How do you handle user testing with limited budget as a student?",
    replies: 9,
    likes: 22,
    time: "4h ago",
    topReply: "Post in university Facebook groups! Students are usually happy to give 20 mins.",
  },
  {
    id: "3",
    author: "Zara K.",
    avatar: "Z",
    topic: "Career",
    title: "Just landed my first internship at a tech company — here's what helped me",
    replies: 28,
    likes: 87,
    time: "1d ago",
    topReply: "Congrats! Would love to hear more about the interview process.",
  },
];

const CHALLENGE = {
  title: "Complete 3 Modules This Week",
  description: "Join 2,847 learners competing this week. Earn double XP for every module you complete.",
  prize: "500 Bonus XP",
  daysLeft: 4,
  participants: 2847,
};

export default function CommunityScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useUser();
  const [expandedPost, setExpandedPost] = useState<string | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const userRank =
    LEADERBOARD.findIndex((l) => l.xp < user.xp) >= 0
      ? LEADERBOARD.findIndex((l) => l.xp < user.xp)
      : 6;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPad + 80 }}
      >
        {/* Header */}
        <View
          style={[
            styles.header,
            {
              paddingTop: topPad + 16,
              backgroundColor: colors.background,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>
            Community
          </Text>
          <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
            Learn together, grow faster
          </Text>
        </View>

        <View style={styles.body}>
          {/* Weekly Challenge */}
          <LinearGradient
            colors={[colors.accent + "EE", "#FF8C61"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.challengeCard}
          >
            <View style={styles.challengeTop}>
              <View style={styles.challengeBadge}>
                <Feather name="zap" size={12} color={colors.accent} />
                <Text style={[styles.challengeBadgeText, { color: colors.accent }]}>
                  Weekly Challenge
                </Text>
              </View>
              <Text style={styles.challengeDays}>
                {CHALLENGE.daysLeft} days left
              </Text>
            </View>
            <Text style={styles.challengeTitle}>{CHALLENGE.title}</Text>
            <Text style={styles.challengeDesc}>{CHALLENGE.description}</Text>
            <View style={styles.challengeFooter}>
              <View style={styles.challengeStat}>
                <Feather name="users" size={14} color="rgba(255,255,255,0.9)" />
                <Text style={styles.challengeStatText}>
                  {CHALLENGE.participants.toLocaleString()} learners
                </Text>
              </View>
              <View style={styles.prizeTag}>
                <Feather name="star" size={12} color="#FFB800" />
                <Text style={styles.prizeText}>{CHALLENGE.prize}</Text>
              </View>
            </View>
          </LinearGradient>

          {/* Leaderboard */}
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Weekly Leaderboard
              </Text>
              <View style={[styles.yourRankBadge, { backgroundColor: colors.primary + "20" }]}>
                <Text style={[styles.yourRankText, { color: colors.primary }]}>
                  Your rank: #{userRank + 1}
                </Text>
              </View>
            </View>
            {LEADERBOARD.map((entry, i) => (
              <View
                key={entry.name}
                style={[
                  styles.leaderRow,
                  i < LEADERBOARD.length - 1 && { borderBottomColor: colors.border, borderBottomWidth: 1 },
                ]}
              >
                <Text
                  style={[
                    styles.rankNum,
                    {
                      color:
                        i === 0
                          ? "#FFB800"
                          : i === 1
                          ? colors.mutedForeground
                          : i === 2
                          ? "#CD7F32"
                          : colors.mutedForeground,
                    },
                  ]}
                >
                  #{i + 1}
                </Text>
                <View
                  style={[
                    styles.leaderAvatar,
                    {
                      backgroundColor:
                        i === 0
                          ? "#FFB800" + "25"
                          : colors.primary + "20",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.leaderAvatarText,
                      { color: i === 0 ? "#FFB800" : colors.primary },
                    ]}
                  >
                    {entry.avatar}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.leaderName, { color: colors.foreground }]}>
                    {entry.name}
                  </Text>
                  <Text style={[styles.leaderLevel, { color: colors.mutedForeground }]}>
                    Level {entry.level}
                  </Text>
                </View>
                <Text style={[styles.leaderXP, { color: colors.xpColor }]}>
                  {entry.xp.toLocaleString()} XP
                </Text>
              </View>
            ))}
          </View>

          {/* Discussions */}
          <Text style={[styles.discussTitle, { color: colors.foreground }]}>
            Recent Discussions
          </Text>
          {DISCUSSIONS.map((post) => (
            <TouchableOpacity
              key={post.id}
              onPress={() =>
                setExpandedPost(expandedPost === post.id ? null : post.id)
              }
              style={[styles.postCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              activeOpacity={0.75}
            >
              <View style={styles.postHeader}>
                <View
                  style={[
                    styles.postAvatar,
                    { backgroundColor: colors.primary + "20" },
                  ]}
                >
                  <Text style={[styles.postAvatarText, { color: colors.primary }]}>
                    {post.avatar}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.postAuthor, { color: colors.foreground }]}>
                    {post.author}
                  </Text>
                  <View style={styles.postMeta}>
                    <View
                      style={[
                        styles.topicBadge,
                        { backgroundColor: colors.secondary + "20" },
                      ]}
                    >
                      <Text style={[styles.topicText, { color: colors.secondary }]}>
                        {post.topic}
                      </Text>
                    </View>
                    <Text style={[styles.postTime, { color: colors.mutedForeground }]}>
                      {post.time}
                    </Text>
                  </View>
                </View>
              </View>

              <Text style={[styles.postTitle, { color: colors.foreground }]}>
                {post.title}
              </Text>

              {expandedPost === post.id && (
                <View
                  style={[
                    styles.topReply,
                    { backgroundColor: colors.muted, borderLeftColor: colors.primary },
                  ]}
                >
                  <Text style={[styles.topReplyLabel, { color: colors.primary }]}>
                    Top reply
                  </Text>
                  <Text style={[styles.topReplyText, { color: colors.foreground }]}>
                    {post.topReply}
                  </Text>
                </View>
              )}

              <View style={styles.postFooter}>
                <TouchableOpacity style={styles.postAction}>
                  <Feather name="heart" size={14} color={colors.mutedForeground} />
                  <Text style={[styles.postActionText, { color: colors.mutedForeground }]}>
                    {post.likes}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.postAction}>
                  <Feather name="message-circle" size={14} color={colors.mutedForeground} />
                  <Text style={[styles.postActionText, { color: colors.mutedForeground }]}>
                    {post.replies} replies
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.postAction}>
                  <Feather name="share-2" size={14} color={colors.mutedForeground} />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}

          {/* New Discussion */}
          <TouchableOpacity
            style={[
              styles.newPostBtn,
              { borderColor: colors.primary, backgroundColor: colors.primary + "10" },
            ]}
            activeOpacity={0.75}
          >
            <Feather name="plus-circle" size={18} color={colors.primary} />
            <Text style={[styles.newPostText, { color: colors.primary }]}>
              Start a Discussion
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    gap: 4,
  },
  headerTitle: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
  },
  headerSub: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  body: {
    padding: 20,
    gap: 16,
  },
  challengeCard: {
    borderRadius: 20,
    padding: 20,
    gap: 10,
  },
  challengeTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  challengeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#fff",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  challengeBadgeText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
  },
  challengeDays: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,255,255,0.85)",
  },
  challengeTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  challengeDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.85)",
    lineHeight: 19,
  },
  challengeFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  challengeStat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  challengeStatText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: "rgba(255,255,255,0.9)",
  },
  prizeTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  prizeText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  section: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    paddingBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  yourRankBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  yourRankText: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  leaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  rankNum: {
    width: 24,
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  leaderAvatar: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  leaderAvatarText: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
  leaderName: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  leaderLevel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  leaderXP: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
  discussTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  postCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  postHeader: {
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start",
  },
  postAvatar: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  postAvatarText: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
  postAuthor: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  postMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 3,
  },
  topicBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  topicText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  postTime: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  postTitle: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    lineHeight: 20,
  },
  topReply: {
    borderLeftWidth: 3,
    paddingLeft: 10,
    paddingVertical: 8,
    borderRadius: 4,
    gap: 4,
  },
  topReplyLabel: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
  },
  topReplyText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  postFooter: {
    flexDirection: "row",
    gap: 16,
    alignItems: "center",
  },
  postAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  postActionText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  newPostBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 50,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: "dashed",
  },
  newPostText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
});
