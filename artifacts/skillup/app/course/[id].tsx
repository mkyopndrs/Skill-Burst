import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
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

import { useLearning, type Module } from "@/contexts/LearningContext";
import { useUser } from "@/contexts/UserContext";
import { ACHIEVEMENTS } from "@/components/AchievementBadge";
import { useColors } from "@/hooks/useColors";

const MODULE_TYPE_ICONS: Record<string, keyof typeof Feather.glyphMap> = {
  video: "play-circle",
  reading: "book-open",
  quiz: "check-square",
};

const MODULE_TYPE_COLORS: Record<string, string> = {
  video: "#3B82F6",
  reading: "#6C47FF",
  quiz: "#10B981",
};

export default function CourseScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getCourse } = useLearning();
  const { user, completeModule, earnBadge } = useUser();

  const course = getCourse(id ?? "");
  const [activeModuleIdx, setActiveModuleIdx] = useState(0);
  const [quizState, setQuizState] = useState<{
    selected: number | null;
    revealed: boolean;
    currentQ: number;
    score: number;
    finished: boolean;
  }>({ selected: null, revealed: false, currentQ: 0, score: 0, finished: false });

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  if (!course) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background, paddingTop: topPad }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <View style={styles.notFound}>
          <Feather name="alert-circle" size={40} color={colors.mutedForeground} />
          <Text style={[styles.notFoundText, { color: colors.foreground }]}>
            Course not found
          </Text>
        </View>
      </View>
    );
  }

  const activeModule = course.modules[activeModuleIdx];
  const completedModuleIds = course.modules
    .filter((m) => user.completedModules.includes(m.id))
    .map((m) => m.id);
  const isModuleComplete = user.completedModules.includes(activeModule.id);
  const isLastModule = activeModuleIdx === course.modules.length - 1;
  const isCourseComplete = course.modules.every((m) =>
    user.completedModules.includes(m.id)
  );

  const totalProgress = completedModuleIds.length / course.modules.length;

  function handleSelectModule(idx: number) {
    setActiveModuleIdx(idx);
    setQuizState({ selected: null, revealed: false, currentQ: 0, score: 0, finished: false });
  }

  function handleCompleteModule() {
    if (!isModuleComplete) {
      completeModule(activeModule.id, activeModule.xpReward);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Check achievements
      const newCompleted = user.completedModules.length + 1;
      if (newCompleted === 1) earnBadge("first-step");
      if (newCompleted === 5) earnBadge("quick-learner");
      if (isCourseComplete) earnBadge("course-complete");
      if (course.category === "AI & ML") earnBadge("ai-explorer");
    }
    if (!isLastModule) {
      setActiveModuleIdx((i) => i + 1);
      setQuizState({ selected: null, revealed: false, currentQ: 0, score: 0, finished: false });
    } else {
      router.back();
    }
  }

  function handleQuizSelect(optionIdx: number) {
    if (quizState.revealed) return;
    Haptics.selectionAsync();
    setQuizState((prev) => ({ ...prev, selected: optionIdx }));
  }

  function handleRevealAnswer() {
    if (quizState.selected === null) return;
    const q = activeModule.quiz![quizState.currentQ];
    const correct = quizState.selected === q.correct;
    if (correct) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    else Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    setQuizState((prev) => ({
      ...prev,
      revealed: true,
      score: prev.score + (correct ? 1 : 0),
    }));
  }

  function handleNextQuestion() {
    const quiz = activeModule.quiz!;
    if (quizState.currentQ < quiz.length - 1) {
      setQuizState((prev) => ({
        ...prev,
        selected: null,
        revealed: false,
        currentQ: prev.currentQ + 1,
      }));
    } else {
      setQuizState((prev) => ({ ...prev, finished: true }));
    }
  }

  const currentQ = activeModule.quiz?.[quizState.currentQ];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <LinearGradient
        colors={[colors.gradientStart, colors.gradientEnd]}
        style={[styles.header, { paddingTop: topPad + 8 }]}
      >
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.courseTitle} numberOfLines={1}>
            {course.title}
          </Text>
          <Text style={styles.headerProgress}>
            {completedModuleIds.length}/{course.modules.length} modules completed
          </Text>
        </View>
        <View style={[styles.xpBadge, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
          <Feather name="star" size={12} color="#FFB800" />
          <Text style={styles.xpBadgeText}>{course.totalXP} XP</Text>
        </View>
      </LinearGradient>

      {/* Progress bar */}
      <View style={[styles.progressBarTrack, { backgroundColor: colors.muted }]}>
        <View
          style={[
            styles.progressBarFill,
            {
              backgroundColor: colors.primary,
              width: `${Math.max(0, totalProgress * 100)}%`,
            },
          ]}
        />
      </View>

      {/* Module list */}
      <View style={[styles.moduleList, { borderBottomColor: colors.border }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
          {course.modules.map((mod, idx) => {
            const isDone = user.completedModules.includes(mod.id);
            const isActive = idx === activeModuleIdx;
            return (
              <TouchableOpacity
                key={mod.id}
                onPress={() => handleSelectModule(idx)}
                style={[
                  styles.moduleChip,
                  {
                    backgroundColor: isActive
                      ? colors.primary
                      : isDone
                      ? colors.success + "20"
                      : colors.muted,
                    borderColor: isActive
                      ? colors.primary
                      : isDone
                      ? colors.success
                      : colors.border,
                  },
                ]}
              >
                {isDone ? (
                  <Feather name="check" size={12} color={isActive ? "#fff" : colors.success} />
                ) : (
                  <Feather
                    name={MODULE_TYPE_ICONS[mod.type]}
                    size={12}
                    color={isActive ? "#fff" : colors.mutedForeground}
                  />
                )}
                <Text
                  style={[
                    styles.moduleChipText,
                    {
                      color: isActive
                        ? "#fff"
                        : isDone
                        ? colors.success
                        : colors.mutedForeground,
                    },
                  ]}
                  numberOfLines={1}
                >
                  {idx + 1}. {mod.title}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Content */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: bottomPad + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Module header */}
        <View style={styles.moduleHeader}>
          <View
            style={[
              styles.moduleTypeBadge,
              { backgroundColor: MODULE_TYPE_COLORS[activeModule.type] + "20" },
            ]}
          >
            <Feather
              name={MODULE_TYPE_ICONS[activeModule.type]}
              size={14}
              color={MODULE_TYPE_COLORS[activeModule.type]}
            />
            <Text
              style={[
                styles.moduleTypeText,
                { color: MODULE_TYPE_COLORS[activeModule.type] },
              ]}
            >
              {activeModule.type.charAt(0).toUpperCase() + activeModule.type.slice(1)}
            </Text>
          </View>
          <View style={styles.moduleMeta}>
            <Feather name="clock" size={13} color={colors.mutedForeground} />
            <Text style={[styles.moduleMetaText, { color: colors.mutedForeground }]}>
              {activeModule.duration} min
            </Text>
            <Feather name="star" size={13} color={colors.xpColor} />
            <Text style={[styles.moduleMetaText, { color: colors.xpColor }]}>
              +{activeModule.xpReward} XP
            </Text>
          </View>
        </View>
        <Text style={[styles.moduleTitleLarge, { color: colors.foreground }]}>
          {activeModule.title}
        </Text>

        {/* Content or Quiz */}
        {activeModule.type !== "quiz" ? (
          <View style={styles.contentText}>
            {activeModule.content.split("\n\n").map((para, i) => (
              <Text
                key={i}
                style={[styles.paragraph, { color: colors.foreground }]}
              >
                {para}
              </Text>
            ))}
          </View>
        ) : quizState.finished ? (
          <QuizResult
            score={quizState.score}
            total={activeModule.quiz!.length}
            colors={colors}
            onComplete={handleCompleteModule}
            isCompleted={isModuleComplete}
          />
        ) : activeModule.quiz && currentQ ? (
          <QuizQuestion
            question={currentQ}
            questionIndex={quizState.currentQ}
            total={activeModule.quiz.length}
            selected={quizState.selected}
            revealed={quizState.revealed}
            colors={colors}
            onSelect={handleQuizSelect}
            onReveal={handleRevealAnswer}
            onNext={handleNextQuestion}
          />
        ) : null}
      </ScrollView>

      {/* Bottom action */}
      {activeModule.type !== "quiz" && (
        <View
          style={[
            styles.footer,
            {
              paddingBottom: bottomPad + 12,
              backgroundColor: colors.background,
              borderTopColor: colors.border,
            },
          ]}
        >
          {isModuleComplete ? (
            <TouchableOpacity
              onPress={handleCompleteModule}
              style={[styles.completeBtn, { backgroundColor: colors.muted }]}
              activeOpacity={0.8}
            >
              <Feather name="check" size={18} color={colors.success} />
              <Text style={[styles.completeBtnText, { color: colors.success }]}>
                {isLastModule ? "Finish Course" : "Next Module"}
              </Text>
              <Feather name="arrow-right" size={18} color={colors.success} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={handleCompleteModule}
              style={[styles.completeBtn, { backgroundColor: colors.primary }]}
              activeOpacity={0.8}
            >
              <Feather name="check-circle" size={18} color="#fff" />
              <Text style={[styles.completeBtnText, { color: "#fff" }]}>
                {isLastModule ? "Complete & Finish" : "Mark Complete & Continue"}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

function QuizQuestion({
  question,
  questionIndex,
  total,
  selected,
  revealed,
  colors,
  onSelect,
  onReveal,
  onNext,
}: {
  question: { question: string; options: string[]; correct: number; explanation: string };
  questionIndex: number;
  total: number;
  selected: number | null;
  revealed: boolean;
  colors: ReturnType<typeof useColors>;
  onSelect: (i: number) => void;
  onReveal: () => void;
  onNext: () => void;
}) {
  return (
    <View style={styles.quizContainer}>
      <Text style={[styles.quizProgress, { color: colors.mutedForeground }]}>
        Question {questionIndex + 1} of {total}
      </Text>
      <Text style={[styles.quizQuestion, { color: colors.foreground }]}>
        {question.question}
      </Text>
      <View style={styles.options}>
        {question.options.map((opt, i) => {
          const isSelected = selected === i;
          const isCorrect = i === question.correct;
          let bg = colors.card;
          let border = colors.border;
          let textColor = colors.foreground;
          if (revealed) {
            if (isCorrect) { bg = colors.success + "20"; border = colors.success; }
            else if (isSelected && !isCorrect) { bg = colors.destructive + "15"; border = colors.destructive; }
          } else if (isSelected) {
            bg = colors.primary + "15";
            border = colors.primary;
          }
          return (
            <TouchableOpacity
              key={i}
              onPress={() => onSelect(i)}
              style={[styles.option, { backgroundColor: bg, borderColor: border }]}
              activeOpacity={0.75}
            >
              <View style={[styles.optionLetter, { backgroundColor: border + "30" }]}>
                <Text style={[styles.optionLetterText, { color: border === colors.border ? colors.mutedForeground : border }]}>
                  {String.fromCharCode(65 + i)}
                </Text>
              </View>
              <Text style={[styles.optionText, { color: textColor }]} numberOfLines={3}>
                {opt}
              </Text>
              {revealed && isCorrect && (
                <Feather name="check-circle" size={18} color={colors.success} />
              )}
              {revealed && isSelected && !isCorrect && (
                <Feather name="x-circle" size={18} color={colors.destructive} />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
      {revealed && (
        <View style={[styles.explanation, { backgroundColor: colors.muted, borderLeftColor: colors.primary }]}>
          <Text style={[styles.explanationLabel, { color: colors.primary }]}>Explanation</Text>
          <Text style={[styles.explanationText, { color: colors.foreground }]}>
            {question.explanation}
          </Text>
        </View>
      )}
      <TouchableOpacity
        onPress={revealed ? onNext : onReveal}
        disabled={selected === null}
        style={[
          styles.quizBtn,
          {
            backgroundColor:
              selected === null ? colors.muted : colors.primary,
          },
        ]}
        activeOpacity={0.8}
      >
        <Text
          style={[
            styles.quizBtnText,
            { color: selected === null ? colors.mutedForeground : "#fff" },
          ]}
        >
          {revealed ? "Next Question" : "Check Answer"}
        </Text>
        <Feather
          name={revealed ? "arrow-right" : "check"}
          size={16}
          color={selected === null ? colors.mutedForeground : "#fff"}
        />
      </TouchableOpacity>
    </View>
  );
}

function QuizResult({
  score,
  total,
  colors,
  onComplete,
  isCompleted,
}: {
  score: number;
  total: number;
  colors: ReturnType<typeof useColors>;
  onComplete: () => void;
  isCompleted: boolean;
}) {
  const pct = Math.round((score / total) * 100);
  const passed = pct >= 67;
  return (
    <View style={styles.resultContainer}>
      <View
        style={[
          styles.resultIcon,
          { backgroundColor: (passed ? colors.success : colors.destructive) + "20" },
        ]}
      >
        <Feather
          name={passed ? "award" : "refresh-cw"}
          size={36}
          color={passed ? colors.success : colors.destructive}
        />
      </View>
      <Text style={[styles.resultTitle, { color: colors.foreground }]}>
        {passed ? "Quiz Passed!" : "Keep Practising"}
      </Text>
      <Text style={[styles.resultScore, { color: passed ? colors.success : colors.destructive }]}>
        {score}/{total} correct · {pct}%
      </Text>
      <Text style={[styles.resultDesc, { color: colors.mutedForeground }]}>
        {passed
          ? "Great work! You've demonstrated a solid understanding of this topic."
          : "Don't worry — every attempt builds knowledge. Review the material and try again."}
      </Text>
      <TouchableOpacity
        onPress={onComplete}
        style={[styles.resultBtn, { backgroundColor: colors.primary }]}
        activeOpacity={0.8}
      >
        <Text style={[styles.resultBtnText, { color: "#fff" }]}>
          {isCompleted ? "Continue" : "Claim XP & Continue"}
        </Text>
        {!isCompleted && <Feather name="star" size={16} color="#FFB800" />}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  headerInfo: {
    flex: 1,
    gap: 2,
  },
  courseTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  headerProgress: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.75)",
  },
  xpBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  xpBadgeText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  progressBarTrack: {
    height: 3,
  },
  progressBarFill: {
    height: "100%",
  },
  moduleList: {
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  moduleChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    maxWidth: 180,
  },
  moduleChipText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  content: {
    padding: 20,
    gap: 14,
  },
  moduleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  moduleTypeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  moduleTypeText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
  },
  moduleMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  moduleMetaText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  moduleTitleLarge: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    lineHeight: 30,
  },
  contentText: {
    gap: 14,
  },
  paragraph: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 24,
  },
  quizContainer: {
    gap: 16,
  },
  quizProgress: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  quizQuestion: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    lineHeight: 26,
  },
  options: {
    gap: 10,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  optionLetter: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  optionLetterText: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
  optionText: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  explanation: {
    padding: 14,
    borderRadius: 12,
    borderLeftWidth: 3,
    gap: 6,
  },
  explanationLabel: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
  },
  explanationText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
  },
  quizBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 52,
    borderRadius: 14,
  },
  quizBtnText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  resultContainer: {
    alignItems: "center",
    gap: 14,
    paddingVertical: 20,
  },
  resultIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  resultTitle: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
  },
  resultScore: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  resultDesc: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 21,
    paddingHorizontal: 10,
  },
  resultBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 6,
  },
  resultBtnText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  notFoundText: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  completeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 56,
    borderRadius: 16,
  },
  completeBtnText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
});
