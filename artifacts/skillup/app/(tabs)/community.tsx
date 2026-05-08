import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import React, { useRef, useState } from "react";
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useUser } from "@/contexts/UserContext";
import { useColors } from "@/hooks/useColors";

const LEADERBOARD = [
  { name: "Zara K.", xp: 4250, level: 9, avatar: "Z" },
  { name: "Marcus T.", xp: 3870, level: 8, avatar: "M" },
  { name: "Priya S.", xp: 3420, level: 7, avatar: "P" },
  { name: "James L.", xp: 2980, level: 6, avatar: "J" },
  { name: "Aisha B.", xp: 2650, level: 6, avatar: "A" },
];

const TOPICS = [
  "General",
  "Career",
  "AI & ML",
  "Data Science",
  "UX Design",
  "Marketing",
  "Cybersecurity",
  "Entrepreneurship",
  "Study Tips",
];

type Discussion = {
  id: string;
  author: string;
  avatar: string;
  topic: string;
  title: string;
  body: string;
  replies: number;
  likes: number;
  liked: boolean;
  time: string;
  topReply: string;
  isOwn?: boolean;
};

const SEED_DISCUSSIONS: Discussion[] = [
  {
    id: "1",
    author: "Marcus T.",
    avatar: "M",
    topic: "AI & ML",
    title: "Which Python library should I start with for ML — scikit-learn or PyTorch?",
    body: "",
    replies: 14,
    likes: 31,
    liked: false,
    time: "2h ago",
    topReply: "scikit-learn is perfect for beginners. PyTorch once you understand the fundamentals!",
  },
  {
    id: "2",
    author: "Priya S.",
    avatar: "P",
    topic: "UX Design",
    title: "How do you handle user testing with limited budget as a student?",
    body: "",
    replies: 9,
    likes: 22,
    liked: false,
    time: "4h ago",
    topReply: "Post in university Facebook groups! Students are usually happy to give 20 mins.",
  },
  {
    id: "3",
    author: "Zara K.",
    avatar: "Z",
    topic: "Career",
    title: "Just landed my first internship at a tech company — here's what helped me",
    body: "",
    replies: 28,
    likes: 87,
    liked: false,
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

  const [discussions, setDiscussions] = useState<Discussion[]>(SEED_DISCUSSIONS);
  const [expandedPost, setExpandedPost] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [draftTopic, setDraftTopic] = useState("General");
  const [draftTitle, setDraftTitle] = useState("");
  const [draftBody, setDraftBody] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const successAnim = useRef(new Animated.Value(0)).current;
  const [showSuccess, setShowSuccess] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const userRank =
    LEADERBOARD.findIndex((l) => l.xp < user.xp) >= 0
      ? LEADERBOARD.findIndex((l) => l.xp < user.xp)
      : 6;

  const authorName = user.name ? `${user.name}` : "You";
  const authorAvatar = (user.name || "Y")[0].toUpperCase();

  function openModal() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setDraftTopic("General");
    setDraftTitle("");
    setDraftBody("");
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
  }

  function canSubmit() {
    return draftTitle.trim().length >= 5;
  }

  function handleSubmit() {
    if (!canSubmit()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSubmitting(true);

    setTimeout(() => {
      const newPost: Discussion = {
        id: Date.now().toString(),
        author: authorName,
        avatar: authorAvatar,
        topic: draftTopic,
        title: draftTitle.trim(),
        body: draftBody.trim(),
        replies: 0,
        likes: 0,
        liked: false,
        time: "Just now",
        topReply: "",
        isOwn: true,
      };
      setDiscussions((prev) => [newPost, ...prev]);
      setExpandedPost(newPost.id);
      setSubmitting(false);
      setModalOpen(false);
      showSuccessToast();
    }, 500);
  }

  function showSuccessToast() {
    setShowSuccess(true);
    Animated.sequence([
      Animated.timing(successAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
      Animated.delay(2000),
      Animated.timing(successAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start(() => setShowSuccess(false));
  }

  function toggleLike(id: string) {
    Haptics.selectionAsync();
    setDiscussions((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
          : p
      )
    );
  }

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
                        i === 0 ? "#FFB800"
                        : i === 1 ? colors.mutedForeground
                        : i === 2 ? "#CD7F32"
                        : colors.mutedForeground,
                    },
                  ]}
                >
                  #{i + 1}
                </Text>
                <View
                  style={[
                    styles.leaderAvatar,
                    { backgroundColor: i === 0 ? "#FFB800" + "25" : colors.primary + "20" },
                  ]}
                >
                  <Text style={[styles.leaderAvatarText, { color: i === 0 ? "#FFB800" : colors.primary }]}>
                    {entry.avatar}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.leaderName, { color: colors.foreground }]}>{entry.name}</Text>
                  <Text style={[styles.leaderLevel, { color: colors.mutedForeground }]}>Level {entry.level}</Text>
                </View>
                <Text style={[styles.leaderXP, { color: colors.xpColor }]}>
                  {entry.xp.toLocaleString()} XP
                </Text>
              </View>
            ))}
          </View>

          {/* Discussions */}
          <View style={styles.discussRow}>
            <Text style={[styles.discussTitle, { color: colors.foreground }]}>
              Discussions
            </Text>
            <Text style={[styles.discussCount, { color: colors.mutedForeground }]}>
              {discussions.length} posts
            </Text>
          </View>

          {discussions.map((post) => (
            <TouchableOpacity
              key={post.id}
              onPress={() => setExpandedPost(expandedPost === post.id ? null : post.id)}
              style={[
                styles.postCard,
                {
                  backgroundColor: colors.card,
                  borderColor: post.isOwn ? colors.primary + "40" : colors.border,
                },
              ]}
              activeOpacity={0.75}
            >
              {post.isOwn && (
                <View style={[styles.ownBadge, { backgroundColor: colors.primary + "15" }]}>
                  <Feather name="user" size={10} color={colors.primary} />
                  <Text style={[styles.ownBadgeText, { color: colors.primary }]}>Your post</Text>
                </View>
              )}
              <View style={styles.postHeader}>
                <View style={[styles.postAvatar, { backgroundColor: colors.primary + "20" }]}>
                  <Text style={[styles.postAvatarText, { color: colors.primary }]}>
                    {post.avatar}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.postAuthor, { color: colors.foreground }]}>{post.author}</Text>
                  <View style={styles.postMeta}>
                    <View style={[styles.topicBadge, { backgroundColor: colors.secondary + "20" }]}>
                      <Text style={[styles.topicText, { color: colors.secondary }]}>{post.topic}</Text>
                    </View>
                    <Text style={[styles.postTime, { color: colors.mutedForeground }]}>{post.time}</Text>
                  </View>
                </View>
              </View>

              <Text style={[styles.postTitle, { color: colors.foreground }]}>{post.title}</Text>

              {post.body ? (
                <Text
                  style={[styles.postBody, { color: colors.mutedForeground }]}
                  numberOfLines={expandedPost === post.id ? undefined : 2}
                >
                  {post.body}
                </Text>
              ) : null}

              {expandedPost === post.id && post.topReply ? (
                <View style={[styles.topReply, { backgroundColor: colors.muted, borderLeftColor: colors.primary }]}>
                  <Text style={[styles.topReplyLabel, { color: colors.primary }]}>Top reply</Text>
                  <Text style={[styles.topReplyText, { color: colors.foreground }]}>{post.topReply}</Text>
                </View>
              ) : null}

              {expandedPost === post.id && post.isOwn && post.replies === 0 ? (
                <View style={[styles.awaitingCard, { backgroundColor: colors.muted }]}>
                  <Feather name="clock" size={14} color={colors.mutedForeground} />
                  <Text style={[styles.awaitingText, { color: colors.mutedForeground }]}>
                    Awaiting replies from the community...
                  </Text>
                </View>
              ) : null}

              <View style={styles.postFooter}>
                <TouchableOpacity
                  style={styles.postAction}
                  onPress={(e) => {
                    e.stopPropagation();
                    toggleLike(post.id);
                  }}
                  activeOpacity={0.7}
                >
                  <Feather
                    name={post.liked ? "heart" : "heart"}
                    size={14}
                    color={post.liked ? colors.destructive : colors.mutedForeground}
                  />
                  <Text
                    style={[
                      styles.postActionText,
                      { color: post.liked ? colors.destructive : colors.mutedForeground },
                    ]}
                  >
                    {post.likes}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.postAction} activeOpacity={0.7}>
                  <Feather name="message-circle" size={14} color={colors.mutedForeground} />
                  <Text style={[styles.postActionText, { color: colors.mutedForeground }]}>
                    {post.replies} replies
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.postAction} activeOpacity={0.7}>
                  <Feather name="share-2" size={14} color={colors.mutedForeground} />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}

          {/* New Discussion CTA */}
          <TouchableOpacity
            onPress={openModal}
            style={[styles.newPostBtn, { borderColor: colors.primary, backgroundColor: colors.primary + "10" }]}
            activeOpacity={0.75}
          >
            <Feather name="plus-circle" size={18} color={colors.primary} />
            <Text style={[styles.newPostText, { color: colors.primary }]}>Start a Discussion</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Success toast */}
      {showSuccess && (
        <Animated.View
          style={[
            styles.toast,
            { backgroundColor: colors.success, opacity: successAnim, bottom: bottomPad + 90 },
          ]}
        >
          <Feather name="check-circle" size={16} color="#fff" />
          <Text style={styles.toastText}>Discussion posted!</Text>
        </Animated.View>
      )}

      {/* New Discussion Modal */}
      <Modal
        visible={modalOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={closeModal}
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <View style={[styles.modal, { backgroundColor: colors.background }]}>
            {/* Modal header */}
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <TouchableOpacity onPress={closeModal} activeOpacity={0.7}>
                <Feather name="x" size={22} color={colors.mutedForeground} />
              </TouchableOpacity>
              <Text style={[styles.modalTitle, { color: colors.foreground }]}>
                New Discussion
              </Text>
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={!canSubmit() || submitting}
                activeOpacity={0.8}
                style={[
                  styles.postHeaderBtn,
                  {
                    backgroundColor: canSubmit() ? colors.primary : colors.muted,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.postHeaderBtnText,
                    { color: canSubmit() ? colors.primaryForeground : colors.mutedForeground },
                  ]}
                >
                  {submitting ? "Posting..." : "Post"}
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              contentContainerStyle={[styles.modalBody, { paddingBottom: insets.bottom + 40 }]}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {/* Author row */}
              <View style={styles.authorRow}>
                <View style={[styles.authorAvatar, { backgroundColor: colors.primary + "20" }]}>
                  <Text style={[styles.authorAvatarText, { color: colors.primary }]}>
                    {authorAvatar}
                  </Text>
                </View>
                <View>
                  <Text style={[styles.authorName, { color: colors.foreground }]}>
                    {authorName}
                  </Text>
                  <Text style={[styles.authorSub, { color: colors.mutedForeground }]}>
                    Posting to SkillUp Community
                  </Text>
                </View>
              </View>

              {/* Topic picker */}
              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.foreground }]}>Topic</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.topicRow}
                >
                  {TOPICS.map((t) => (
                    <TouchableOpacity
                      key={t}
                      onPress={() => {
                        Haptics.selectionAsync();
                        setDraftTopic(t);
                      }}
                      style={[
                        styles.topicChip,
                        {
                          backgroundColor:
                            draftTopic === t ? colors.secondary : colors.card,
                          borderColor:
                            draftTopic === t ? colors.secondary : colors.border,
                        },
                      ]}
                      activeOpacity={0.75}
                    >
                      <Text
                        style={[
                          styles.topicChipText,
                          {
                            color:
                              draftTopic === t
                                ? "#fff"
                                : colors.mutedForeground,
                          },
                        ]}
                      >
                        {t}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              {/* Title */}
              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.foreground }]}>
                  Question or Title
                  <Text style={{ color: colors.destructive }}> *</Text>
                </Text>
                <TextInput
                  value={draftTitle}
                  onChangeText={setDraftTitle}
                  placeholder="What's on your mind? Ask a question or share something..."
                  placeholderTextColor={colors.mutedForeground}
                  multiline
                  maxLength={200}
                  style={[
                    styles.titleInput,
                    {
                      backgroundColor: colors.input,
                      color: colors.foreground,
                      borderColor:
                        draftTitle.trim().length >= 5
                          ? colors.primary + "60"
                          : draftTitle.length > 0
                          ? colors.border
                          : colors.border,
                    },
                  ]}
                  autoFocus
                />
                <Text style={[styles.charCount, { color: colors.mutedForeground }]}>
                  {draftTitle.length}/200
                </Text>
                {draftTitle.trim().length > 0 && draftTitle.trim().length < 5 && (
                  <Text style={[styles.validationHint, { color: colors.mutedForeground }]}>
                    A little more detail helps spark better replies
                  </Text>
                )}
              </View>

              {/* Body */}
              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.foreground }]}>
                  Details{" "}
                  <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_400Regular" }}>
                    (optional)
                  </Text>
                </Text>
                <TextInput
                  value={draftBody}
                  onChangeText={setDraftBody}
                  placeholder="Add more context, background, or anything that might help others respond..."
                  placeholderTextColor={colors.mutedForeground}
                  multiline
                  maxLength={1000}
                  style={[
                    styles.bodyInput,
                    {
                      backgroundColor: colors.input,
                      color: colors.foreground,
                      borderColor: draftBody.length > 0 ? colors.primary + "50" : colors.border,
                    },
                  ]}
                />
                <Text style={[styles.charCount, { color: colors.mutedForeground }]}>
                  {draftBody.length}/1000
                </Text>
              </View>

              {/* Tips */}
              <View style={[styles.tipsCard, { backgroundColor: colors.primary + "0C", borderColor: colors.primary + "25" }]}>
                <View style={styles.tipsHeader}>
                  <Feather name="info" size={14} color={colors.primary} />
                  <Text style={[styles.tipsTitle, { color: colors.primary }]}>Tips for great discussions</Text>
                </View>
                {[
                  "Be specific — a clear question gets better answers",
                  "Mention your current level or background",
                  "Share what you've already tried",
                ].map((tip, i) => (
                  <View key={i} style={styles.tipRow}>
                    <View style={[styles.tipDot, { backgroundColor: colors.primary + "60" }]} />
                    <Text style={[styles.tipText, { color: colors.mutedForeground }]}>{tip}</Text>
                  </View>
                ))}
              </View>

              {/* Post button (bottom) */}
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={!canSubmit() || submitting}
                activeOpacity={0.8}
                style={[
                  styles.postFullBtn,
                  { backgroundColor: canSubmit() ? colors.primary : colors.muted },
                ]}
              >
                <Feather
                  name="send"
                  size={18}
                  color={canSubmit() ? colors.primaryForeground : colors.mutedForeground}
                />
                <Text
                  style={[
                    styles.postFullBtnText,
                    { color: canSubmit() ? colors.primaryForeground : colors.mutedForeground },
                  ]}
                >
                  {submitting ? "Posting..." : "Post Discussion"}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  discussRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  discussTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  discussCount: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  postCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  ownBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  ownBadgeText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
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
  postBody: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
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
  awaitingCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 10,
  },
  awaitingText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    flex: 1,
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
  postHeaderBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  postHeaderBtnText: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
  modalBody: {
    padding: 20,
    gap: 20,
  },
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  authorAvatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  authorAvatarText: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  authorName: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  authorSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  topicRow: {
    gap: 8,
    paddingVertical: 2,
  },
  topicChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  topicChipText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  titleInput: {
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    minHeight: 80,
    textAlignVertical: "top",
    lineHeight: 22,
  },
  bodyInput: {
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    minHeight: 110,
    textAlignVertical: "top",
    lineHeight: 20,
  },
  charCount: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textAlign: "right",
    marginTop: -4,
  },
  validationHint: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  tipsCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  tipsHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  tipsTitle: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
  },
  tipRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  tipDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginTop: 6,
  },
  tipText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    flex: 1,
    lineHeight: 18,
  },
  postFullBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 56,
    borderRadius: 16,
  },
  postFullBtnText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
});
