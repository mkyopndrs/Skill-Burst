import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Image,
  KeyboardAvoidingView,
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

const { width } = Dimensions.get("window");

const STUDY_FIELDS = [
  { id: "cs", label: "Computer Science", icon: "cpu" },
  { id: "business", label: "Business", icon: "briefcase" },
  { id: "design", label: "Design & Arts", icon: "pen-tool" },
  { id: "engineering", label: "Engineering", icon: "settings" },
  { id: "science", label: "Science", icon: "activity" },
  { id: "health", label: "Healthcare", icon: "heart" },
  { id: "law", label: "Law", icon: "book" },
  { id: "education", label: "Education", icon: "users" },
] as const;

const CAREER_GOALS = [
  { id: "software-dev", label: "Software Developer", icon: "code" },
  { id: "data-scientist", label: "Data Scientist", icon: "bar-chart-2" },
  { id: "ux-designer", label: "UX / Product Designer", icon: "layers" },
  { id: "digital-marketer", label: "Digital Marketer", icon: "trending-up" },
  { id: "cybersecurity", label: "Cybersecurity Expert", icon: "shield" },
  { id: "product-manager", label: "Product Manager", icon: "target" },
  { id: "ai-engineer", label: "AI / ML Engineer", icon: "zap" },
  { id: "entrepreneur", label: "Entrepreneur", icon: "star" },
] as const;

const STUDY_TIMES = [
  { id: "10-15", label: "10–15 min", sub: "Perfect for busy days" },
  { id: "15-30", label: "15–30 min", sub: "Steady progress" },
  { id: "30-60", label: "30–60 min", sub: "Serious learner" },
  { id: "60+", label: "60+ min", sub: "Full commitment" },
] as const;

const LEARNING_STYLES = [
  { id: "visual", label: "Visual", icon: "eye", sub: "Videos & diagrams" },
  { id: "reading", label: "Reading", icon: "book-open", sub: "Articles & notes" },
  { id: "practice", label: "Practice", icon: "check-square", sub: "Quizzes & exercises" },
  { id: "social", label: "Social", icon: "users", sub: "Discussions & peers" },
] as const;

export default function OnboardingScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { completeOnboarding } = useUser();

  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [studyField, setStudyField] = useState("");
  const [careerGoal, setCareerGoal] = useState("");
  const [studyTime, setStudyTime] = useState("");
  const [learningStyle, setLearningStyle] = useState("");
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const TOTAL_STEPS = 4;

  function animateTransition(nextStep: number) {
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
    setTimeout(() => setStep(nextStep), 150);
  }

  function handleNext() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step < TOTAL_STEPS - 1) {
      animateTransition(step + 1);
    } else {
      handleFinish();
    }
  }

  function handleFinish() {
    completeOnboarding({
      name: name.trim() || "Learner",
      studyField,
      careerGoal,
      studyTime,
      learningStyle,
    });
    router.replace("/(tabs)");
  }

  function canProceed() {
    if (step === 0) return name.trim().length > 0;
    if (step === 1) return studyField.length > 0;
    if (step === 2) {
      if (!careerGoal) return false;
      if (careerGoal.startsWith("custom:"))
        return careerGoal.replace("custom:", "").trim().length >= 2;
      return true;
    }
    if (step === 3) return studyTime.length > 0 && learningStyle.length > 0;
    return false;
  }

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={[colors.gradientStart + "18", "transparent"]}
        style={[styles.headerGradient, { paddingTop: topPad + 20 }]}
      >
        <View style={styles.stepDots}>
          {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor:
                    i <= step ? colors.primary : colors.border,
                  width: i === step ? 24 : 8,
                },
              ]}
            />
          ))}
        </View>
      </LinearGradient>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={[
            styles.content,
            {
              paddingBottom: insets.bottom + 120,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={{ opacity: fadeAnim }}>
            {step === 0 && (
              <Step0
                name={name}
                setName={setName}
                colors={colors}
              />
            )}
            {step === 1 && (
              <Step1
                selected={studyField}
                setSelected={setStudyField}
                colors={colors}
              />
            )}
            {step === 2 && (
              <Step2
                selected={careerGoal}
                setSelected={setCareerGoal}
                colors={colors}
              />
            )}
            {step === 3 && (
              <Step3
                selectedTime={studyTime}
                setSelectedTime={setStudyTime}
                selectedStyle={learningStyle}
                setSelectedStyle={setLearningStyle}
                colors={colors}
              />
            )}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>

      <View
        style={[
          styles.footer,
          {
            paddingBottom: insets.bottom + 20,
            backgroundColor: colors.background,
            borderTopColor: colors.border,
          },
        ]}
      >
        <TouchableOpacity
          onPress={handleNext}
          disabled={!canProceed()}
          style={[
            styles.nextBtn,
            {
              backgroundColor: canProceed() ? colors.primary : colors.muted,
            },
          ]}
          activeOpacity={0.8}
        >
          <Text
            style={[
              styles.nextBtnText,
              {
                color: canProceed()
                  ? colors.primaryForeground
                  : colors.mutedForeground,
              },
            ]}
          >
            {step === TOTAL_STEPS - 1 ? "Get Started" : "Continue"}
          </Text>
          <Feather
            name={step === TOTAL_STEPS - 1 ? "check" : "arrow-right"}
            size={18}
            color={
              canProceed() ? colors.primaryForeground : colors.mutedForeground
            }
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

function Step0({
  name,
  setName,
  colors,
}: {
  name: string;
  setName: (v: string) => void;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={styles.stepContainer}>
      <Image
        source={require("../assets/images/onboarding_hero.png")}
        style={styles.heroImage}
        resizeMode="contain"
      />
      <Text style={[styles.stepTitle, { color: colors.foreground }]}>
        Welcome to{"\n"}
        <Text style={{ color: colors.primary }}>SkillUp</Text>
      </Text>
      <Text style={[styles.stepSubtitle, { color: colors.mutedForeground }]}>
        Your AI-powered career upskilling companion. Let's personalise your learning journey.
      </Text>
      <View style={styles.inputContainer}>
        <Text style={[styles.inputLabel, { color: colors.foreground }]}>
          What should we call you?
        </Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Your first name"
          placeholderTextColor={colors.mutedForeground}
          style={[
            styles.input,
            {
              backgroundColor: colors.input,
              color: colors.foreground,
              borderColor: name.length > 0 ? colors.primary : colors.border,
            },
          ]}
          autoFocus
          returnKeyType="done"
          maxLength={30}
        />
      </View>
    </View>
  );
}

function Step1({
  selected,
  setSelected,
  colors,
}: {
  selected: string;
  setSelected: (v: string) => void;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={styles.stepContainer}>
      <Text style={[styles.stepTitle, { color: colors.foreground }]}>
        What are you{"\n"}
        <Text style={{ color: colors.primary }}>studying?</Text>
      </Text>
      <Text style={[styles.stepSubtitle, { color: colors.mutedForeground }]}>
        We'll tailor your course recommendations to your field.
      </Text>
      <View style={styles.optionGrid}>
        {STUDY_FIELDS.map((field) => (
          <TouchableOpacity
            key={field.id}
            onPress={() => {
              Haptics.selectionAsync();
              setSelected(field.id);
            }}
            style={[
              styles.optionCard,
              {
                backgroundColor:
                  selected === field.id
                    ? colors.primary + "18"
                    : colors.card,
                borderColor:
                  selected === field.id ? colors.primary : colors.border,
              },
            ]}
            activeOpacity={0.75}
          >
            <Feather
              name={field.icon as keyof typeof Feather.glyphMap}
              size={22}
              color={selected === field.id ? colors.primary : colors.mutedForeground}
            />
            <Text
              style={[
                styles.optionLabel,
                {
                  color:
                    selected === field.id ? colors.primary : colors.foreground,
                },
              ]}
            >
              {field.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

function Step2({
  selected,
  setSelected,
  colors,
}: {
  selected: string;
  setSelected: (v: string) => void;
  colors: ReturnType<typeof useColors>;
}) {
  const inputRef = React.useRef<TextInput>(null);
  const isCustom = selected.startsWith("custom:");
  const customText = isCustom ? selected.replace("custom:", "") : "";

  function selectPreset(id: string) {
    Haptics.selectionAsync();
    setSelected(id);
  }

  function handleCustomChange(text: string) {
    setSelected(text.length > 0 ? `custom:${text}` : "");
  }

  function activateCustom() {
    if (!isCustom) setSelected("custom:");
    setTimeout(() => inputRef.current?.focus(), 50);
  }

  return (
    <View style={styles.stepContainer}>
      <Text style={[styles.stepTitle, { color: colors.foreground }]}>
        What's your{"\n"}
        <Text style={{ color: colors.secondary }}>career goal?</Text>
      </Text>
      <Text style={[styles.stepSubtitle, { color: colors.mutedForeground }]}>
        Your AI coach will build a personalised pathway toward this goal.
      </Text>
      <View style={styles.listOptions}>
        {CAREER_GOALS.map((goal) => {
          const isSelected = selected === goal.id;
          return (
            <TouchableOpacity
              key={goal.id}
              onPress={() => selectPreset(goal.id)}
              style={[
                styles.listOption,
                {
                  backgroundColor: isSelected
                    ? colors.secondary + "15"
                    : colors.card,
                  borderColor: isSelected ? colors.secondary : colors.border,
                },
              ]}
              activeOpacity={0.75}
            >
              <View
                style={[
                  styles.listOptionIcon,
                  {
                    backgroundColor: isSelected
                      ? colors.secondary + "25"
                      : colors.muted,
                  },
                ]}
              >
                <Feather
                  name={goal.icon as keyof typeof Feather.glyphMap}
                  size={18}
                  color={isSelected ? colors.secondary : colors.mutedForeground}
                />
              </View>
              <Text
                style={[
                  styles.listOptionLabel,
                  {
                    color: colors.foreground,
                    fontFamily: isSelected
                      ? "Inter_600SemiBold"
                      : "Inter_400Regular",
                  },
                ]}
              >
                {goal.label}
              </Text>
              {isSelected && (
                <Feather
                  name="check-circle"
                  size={18}
                  color={colors.secondary}
                />
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Divider */}
      <View style={styles.orDivider}>
        <View style={[styles.orLine, { backgroundColor: colors.border }]} />
        <Text style={[styles.orText, { color: colors.mutedForeground }]}>
          or type your own
        </Text>
        <View style={[styles.orLine, { backgroundColor: colors.border }]} />
      </View>

      {/* Custom career input */}
      <TouchableOpacity
        onPress={activateCustom}
        activeOpacity={0.75}
        style={[
          styles.customCard,
          {
            backgroundColor: isCustom ? colors.secondary + "12" : colors.card,
            borderColor: isCustom
              ? customText.trim().length >= 2
                ? colors.secondary
                : colors.secondary + "60"
              : colors.border,
            borderStyle: isCustom ? "solid" : "dashed",
          },
        ]}
      >
        <View
          style={[
            styles.listOptionIcon,
            {
              backgroundColor: isCustom
                ? colors.secondary + "25"
                : colors.muted,
            },
          ]}
        >
          <Feather
            name="edit-3"
            size={18}
            color={isCustom ? colors.secondary : colors.mutedForeground}
          />
        </View>
        <TextInput
          ref={inputRef}
          value={customText}
          onChangeText={handleCustomChange}
          onFocus={() => {
            if (!isCustom) setSelected("custom:");
          }}
          placeholder="e.g. Nurse, Film Director, Architect..."
          placeholderTextColor={colors.mutedForeground}
          style={[styles.customInput, { color: colors.foreground }]}
          returnKeyType="done"
          maxLength={60}
        />
        {isCustom && customText.trim().length >= 2 && (
          <Feather name="check-circle" size={18} color={colors.secondary} />
        )}
      </TouchableOpacity>
      {isCustom && customText.trim().length > 0 && customText.trim().length < 2 && (
        <Text style={[styles.customHint, { color: colors.mutedForeground }]}>
          Enter at least 2 characters to continue
        </Text>
      )}
    </View>
  );
}

function Step3({
  selectedTime,
  setSelectedTime,
  selectedStyle,
  setSelectedStyle,
  colors,
}: {
  selectedTime: string;
  setSelectedTime: (v: string) => void;
  selectedStyle: string;
  setSelectedStyle: (v: string) => void;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={styles.stepContainer}>
      <Text style={[styles.stepTitle, { color: colors.foreground }]}>
        How do you{"\n"}
        <Text style={{ color: colors.accent }}>prefer to learn?</Text>
      </Text>
      <Text style={[styles.stepSubtitle, { color: colors.mutedForeground }]}>
        We'll optimise your daily sessions and content format just for you.
      </Text>

      <Text style={[styles.sectionLabel, { color: colors.foreground }]}>
        Daily study time
      </Text>
      <View style={styles.timeGrid}>
        {STUDY_TIMES.map((t) => (
          <TouchableOpacity
            key={t.id}
            onPress={() => {
              Haptics.selectionAsync();
              setSelectedTime(t.id);
            }}
            style={[
              styles.timeCard,
              {
                backgroundColor:
                  selectedTime === t.id ? colors.accent + "15" : colors.card,
                borderColor:
                  selectedTime === t.id ? colors.accent : colors.border,
              },
            ]}
            activeOpacity={0.75}
          >
            <Text
              style={[
                styles.timeLabel,
                {
                  color:
                    selectedTime === t.id ? colors.accent : colors.foreground,
                },
              ]}
            >
              {t.label}
            </Text>
            <Text
              style={[styles.timeSub, { color: colors.mutedForeground }]}
              numberOfLines={1}
            >
              {t.sub}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={[styles.sectionLabel, { color: colors.foreground }]}>
        Learning style
      </Text>
      <View style={styles.styleGrid}>
        {LEARNING_STYLES.map((s) => (
          <TouchableOpacity
            key={s.id}
            onPress={() => {
              Haptics.selectionAsync();
              setSelectedStyle(s.id);
            }}
            style={[
              styles.styleCard,
              {
                backgroundColor:
                  selectedStyle === s.id ? colors.primary + "15" : colors.card,
                borderColor:
                  selectedStyle === s.id ? colors.primary : colors.border,
              },
            ]}
            activeOpacity={0.75}
          >
            <Feather
              name={s.icon as keyof typeof Feather.glyphMap}
              size={20}
              color={
                selectedStyle === s.id ? colors.primary : colors.mutedForeground
              }
            />
            <Text
              style={[
                styles.styleLabel,
                {
                  color:
                    selectedStyle === s.id
                      ? colors.primary
                      : colors.foreground,
                },
              ]}
            >
              {s.label}
            </Text>
            <Text
              style={[styles.styleSub, { color: colors.mutedForeground }]}
              numberOfLines={1}
            >
              {s.sub}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  headerGradient: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  stepDots: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  stepContainer: {
    gap: 16,
  },
  heroImage: {
    width: width - 48,
    height: 200,
    borderRadius: 20,
    marginBottom: 8,
  },
  stepTitle: {
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    lineHeight: 40,
  },
  stepSubtitle: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  inputContainer: {
    gap: 10,
  },
  inputLabel: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  input: {
    height: 52,
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    borderWidth: 1.5,
  },
  optionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  optionCard: {
    width: (width - 48 - 10) / 2,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: "center",
    gap: 8,
  },
  optionLabel: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
  },
  listOptions: {
    gap: 10,
  },
  listOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  listOptionIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  listOptionLabel: {
    flex: 1,
    fontSize: 14,
  },
  orDivider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginVertical: 4,
  },
  orLine: {
    flex: 1,
    height: 1,
  },
  orText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  customCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  customInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    paddingVertical: 0,
  },
  customHint: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: -8,
    marginLeft: 4,
  },
  sectionLabel: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    marginTop: 8,
  },
  timeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  timeCard: {
    width: (width - 48 - 10) / 2,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    gap: 4,
  },
  timeLabel: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  timeSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  styleGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  styleCard: {
    width: (width - 48 - 10) / 2,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    gap: 6,
  },
  styleLabel: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  styleSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingTop: 16,
    borderTopWidth: 1,
  },
  nextBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 56,
    borderRadius: 16,
  },
  nextBtnText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
});
