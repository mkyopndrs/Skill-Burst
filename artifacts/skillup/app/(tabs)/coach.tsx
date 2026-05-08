import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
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

import { ProgressRing } from "@/components/ProgressRing";
import { useUser } from "@/contexts/UserContext";
import { useColors } from "@/hooks/useColors";

const CAREER_PATHS: Record<string, {
  title: string;
  description: string;
  skills: { name: string; progress: number }[];
  courses: string[];
  avgSalary: string;
  jobGrowth: string;
}> = {
  "software-dev": {
    title: "Software Developer",
    description: "Build applications and systems that power the digital world.",
    skills: [
      { name: "Python / JavaScript", progress: 0.2 },
      { name: "Data Structures", progress: 0.1 },
      { name: "System Design", progress: 0.05 },
      { name: "Version Control (Git)", progress: 0.15 },
    ],
    courses: ["python-crash-course", "ai-fundamentals"],
    avgSalary: "£45,000–£90,000",
    jobGrowth: "+25%",
  },
  "data-scientist": {
    title: "Data Scientist",
    description: "Turn complex data into actionable insights and predictions.",
    skills: [
      { name: "Python & Statistics", progress: 0.2 },
      { name: "Machine Learning", progress: 0.1 },
      { name: "Data Visualisation", progress: 0.3 },
      { name: "SQL & Databases", progress: 0.1 },
    ],
    courses: ["ai-fundamentals", "python-crash-course", "data-analysis"],
    avgSalary: "£50,000–£95,000",
    jobGrowth: "+36%",
  },
  "ux-designer": {
    title: "UX / Product Designer",
    description: "Design digital experiences that delight and solve real user problems.",
    skills: [
      { name: "User Research", progress: 0.2 },
      { name: "Prototyping Tools", progress: 0.15 },
      { name: "Visual Design", progress: 0.25 },
      { name: "Usability Testing", progress: 0.1 },
    ],
    courses: ["ux-design-basics"],
    avgSalary: "£38,000–£75,000",
    jobGrowth: "+16%",
  },
  "digital-marketer": {
    title: "Digital Marketer",
    description: "Drive growth and engagement through data-driven marketing strategies.",
    skills: [
      { name: "SEO & Content", progress: 0.2 },
      { name: "Analytics", progress: 0.15 },
      { name: "Social Media", progress: 0.35 },
      { name: "PPC Advertising", progress: 0.1 },
    ],
    courses: ["digital-marketing"],
    avgSalary: "£32,000–£65,000",
    jobGrowth: "+10%",
  },
  "cybersecurity": {
    title: "Cybersecurity Expert",
    description: "Protect organisations from digital threats and vulnerabilities.",
    skills: [
      { name: "Network Security", progress: 0.15 },
      { name: "Threat Analysis", progress: 0.1 },
      { name: "Ethical Hacking", progress: 0.05 },
      { name: "Compliance & Law", progress: 0.1 },
    ],
    courses: ["cybersecurity-essentials"],
    avgSalary: "£45,000–£85,000",
    jobGrowth: "+32%",
  },
  "ai-engineer": {
    title: "AI / ML Engineer",
    description: "Build and deploy machine learning systems at scale.",
    skills: [
      { name: "Python & PyTorch", progress: 0.15 },
      { name: "Deep Learning", progress: 0.08 },
      { name: "MLOps & Deployment", progress: 0.05 },
      { name: "Mathematics & Stats", progress: 0.12 },
    ],
    courses: ["ai-fundamentals", "python-crash-course", "data-analysis"],
    avgSalary: "£55,000–£110,000",
    jobGrowth: "+40%",
  },
};

type CareerPathEntry = {
  title: string;
  description: string;
  skills: { name: string; progress: number }[];
  courses: string[];
  avgSalary: string;
  jobGrowth: string;
};

function buildCustomCareerPath(rawGoal: string): CareerPathEntry {
  const title = rawGoal.replace("custom:", "").trim();
  const lower = title.toLowerCase();

  if (/nurs|doctor|medic|health|physio|surgeon|pharmac|dentist|paramedic/.test(lower)) {
    return {
      title,
      description: `Provide expert care and improve patient outcomes as a ${title}.`,
      skills: [
        { name: "Clinical Knowledge", progress: 0.2 },
        { name: "Patient Communication", progress: 0.25 },
        { name: "Digital Health Tools", progress: 0.1 },
        { name: "Medical Ethics & Law", progress: 0.15 },
      ],
      courses: ["data-analysis", "cybersecurity-essentials"],
      avgSalary: "£28,000–£80,000",
      jobGrowth: "+13%",
    };
  }

  if (/teach|tutor|educat|professor|lectur|instruct/.test(lower)) {
    return {
      title,
      description: `Shape the next generation through inspiring, evidence-based teaching as a ${title}.`,
      skills: [
        { name: "Curriculum Design", progress: 0.2 },
        { name: "Digital Teaching Tools", progress: 0.15 },
        { name: "Student Engagement", progress: 0.3 },
        { name: "Assessment & Feedback", progress: 0.1 },
      ],
      courses: ["ux-design-basics", "digital-marketing"],
      avgSalary: "£25,000–£55,000",
      jobGrowth: "+8%",
    };
  }

  if (/lawyer|solicitor|legal|barrister|attorney|paralegal/.test(lower)) {
    return {
      title,
      description: `Advocate, advise, and uphold justice as a ${title} in a fast-evolving legal landscape.`,
      skills: [
        { name: "Legal Research", progress: 0.2 },
        { name: "Contract & Document Drafting", progress: 0.15 },
        { name: "Argumentation & Advocacy", progress: 0.1 },
        { name: "Digital Legal Tools", progress: 0.1 },
      ],
      courses: ["cybersecurity-essentials", "data-analysis"],
      avgSalary: "£35,000–£120,000",
      jobGrowth: "+10%",
    };
  }

  if (/journal|writer|content|editor|author|blog|copywrite/.test(lower)) {
    return {
      title,
      description: `Craft compelling narratives that inform, inspire, and drive action as a ${title}.`,
      skills: [
        { name: "SEO & Content Strategy", progress: 0.2 },
        { name: "Storytelling & Structure", progress: 0.35 },
        { name: "Social Media Distribution", progress: 0.25 },
        { name: "Analytics & Research", progress: 0.1 },
      ],
      courses: ["digital-marketing", "data-analysis"],
      avgSalary: "£22,000–£60,000",
      jobGrowth: "+6%",
    };
  }

  if (/financ|account|audit|bank|invest|trade|actuar|wealth/.test(lower)) {
    return {
      title,
      description: `Drive financial decisions and manage risk in complex economic environments as a ${title}.`,
      skills: [
        { name: "Financial Modelling", progress: 0.15 },
        { name: "Data Analysis & Excel", progress: 0.2 },
        { name: "Risk Assessment", progress: 0.1 },
        { name: "Python for Finance", progress: 0.15 },
      ],
      courses: ["data-analysis", "python-crash-course", "ai-fundamentals"],
      avgSalary: "£35,000–£100,000",
      jobGrowth: "+17%",
    };
  }

  if (/film|video|cinema|direct|produc|photograph|animat|vfx/.test(lower)) {
    return {
      title,
      description: `Create visual stories that entertain and move audiences as a ${title}.`,
      skills: [
        { name: "Visual Storytelling", progress: 0.3 },
        { name: "Video Editing & Post", progress: 0.2 },
        { name: "Project Management", progress: 0.15 },
        { name: "Digital Marketing", progress: 0.1 },
      ],
      courses: ["ux-design-basics", "digital-marketing"],
      avgSalary: "£22,000–£75,000",
      jobGrowth: "+12%",
    };
  }

  if (/sport|coach|athlet|fitness|personal train|gym|physiother/.test(lower)) {
    return {
      title,
      description: `Help people reach their physical potential and build lasting healthy habits as a ${title}.`,
      skills: [
        { name: "Training Programme Design", progress: 0.3 },
        { name: "Nutrition Fundamentals", progress: 0.2 },
        { name: "Client Communication", progress: 0.25 },
        { name: "Digital Marketing & Branding", progress: 0.1 },
      ],
      courses: ["digital-marketing", "data-analysis"],
      avgSalary: "£20,000–£55,000",
      jobGrowth: "+15%",
    };
  }

  if (/social work|counsel|therapist|psycholog|mental health/.test(lower)) {
    return {
      title,
      description: `Support individuals and communities to navigate life's challenges as a ${title}.`,
      skills: [
        { name: "Active Listening", progress: 0.4 },
        { name: "Case Management", progress: 0.2 },
        { name: "Digital Record Keeping", progress: 0.1 },
        { name: "Research Methods", progress: 0.15 },
      ],
      courses: ["data-analysis", "ai-fundamentals"],
      avgSalary: "£25,000–£55,000",
      jobGrowth: "+11%",
    };
  }

  if (/architect|interior|urban|spatial|landscape/.test(lower)) {
    return {
      title,
      description: `Design spaces that shape how people live and work as a ${title}.`,
      skills: [
        { name: "Design Software (CAD/BIM)", progress: 0.2 },
        { name: "Project & Budget Management", progress: 0.15 },
        { name: "Sustainable Design", progress: 0.1 },
        { name: "Client Presentation", progress: 0.2 },
      ],
      courses: ["ux-design-basics", "data-analysis"],
      avgSalary: "£28,000–£70,000",
      jobGrowth: "+7%",
    };
  }

  if (/chef|cook|culinar|hospitality|restaurant|food/.test(lower)) {
    return {
      title,
      description: `Create extraordinary dining experiences and lead kitchens as a ${title}.`,
      skills: [
        { name: "Culinary Techniques", progress: 0.35 },
        { name: "Menu & Cost Management", progress: 0.2 },
        { name: "Food Safety & Hygiene", progress: 0.2 },
        { name: "Digital Marketing", progress: 0.1 },
      ],
      courses: ["digital-marketing", "data-analysis"],
      avgSalary: "£20,000–£60,000",
      jobGrowth: "+10%",
    };
  }

  // Generic fallback for any other career
  return {
    title,
    description: `Build the expertise, network, and digital skills to excel as a ${title}.`,
    skills: [
      { name: "Communication & Presentation", progress: 0.3 },
      { name: "Data Literacy & Analytics", progress: 0.2 },
      { name: "Digital Tools & Productivity", progress: 0.15 },
      { name: "Project Management", progress: 0.1 },
    ],
    courses: ["digital-marketing", "data-analysis", "ai-fundamentals"],
    avgSalary: "Varies by sector",
    jobGrowth: "+8%",
  };
}

const JOB_TRENDS = [
  { skill: "Prompt Engineering", growth: "+128%", hot: true },
  { skill: "AI Integration", growth: "+85%", hot: true },
  { skill: "Cloud Architecture", growth: "+42%", hot: false },
  { skill: "Data Privacy", growth: "+38%", hot: false },
  { skill: "Cybersecurity", growth: "+32%", hot: false },
];

const AI_RESPONSES = [
  "Based on your profile, I'd recommend focusing on Python first — it's the foundation for both data science and AI engineering roles.",
  "Looking at current job postings, companies are increasingly seeking candidates who can bridge technical skills with communication. Consider building a portfolio project.",
  "Your goal of becoming a software developer aligns well with your Computer Science background. I'd suggest starting with Python fundamentals, then moving to system design.",
  "The job market for your target role has grown 25% in the past year. This is a great time to upskill — companies are actively hiring.",
];

export default function CoachScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useUser();
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<{ from: "user" | "ai"; text: string }[]>([
    { from: "ai", text: "Hi! I'm your AI Career Coach. Ask me anything about career paths, skills to learn, or job market trends." },
  ]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const isCustomGoal = user.careerGoal?.startsWith("custom:");
  const careerPath: CareerPathEntry = isCustomGoal
    ? buildCustomCareerPath(user.careerGoal)
    : (CAREER_PATHS[user.careerGoal] ?? CAREER_PATHS["software-dev"]);
  const readinessScore = Math.min(
    0.85,
    0.3 + (user.completedModules.length * 0.05) + (user.xp * 0.0002)
  );

  function sendMessage() {
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatInput("");
    setMessages((prev) => [...prev, { from: "user", text: userMsg }]);
    setTimeout(() => {
      const customResponses = isCustomGoal
        ? [
            `Great question! As an aspiring ${careerPath.title}, the most impactful thing you can do right now is build your digital literacy. Employers in every field now expect data fluency and tech confidence.`,
            `The ${careerPath.title} field is evolving fast. I'd recommend focusing on communication, data analysis, and AI tools — these skills transfer regardless of specialisation.`,
            `Based on your goal to become a ${careerPath.title}, I've curated a skills pathway for you. Start with the fundamentals, then layer in domain-specific knowledge as you progress.`,
          ]
        : AI_RESPONSES;
      const resp = customResponses[Math.floor(Math.random() * customResponses.length)];
      setMessages((prev) => [...prev, { from: "ai", text: resp }]);
    }, 800);
  }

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
          colors={[colors.gradientStart + "CC", colors.gradientEnd + "99"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.header, { paddingTop: topPad + 16 }]}
        >
          <View style={styles.aiTag}>
            <Feather name="cpu" size={12} color="rgba(255,255,255,0.9)" />
            <Text style={styles.aiTagText}>AI Career Coach</Text>
          </View>
          <Text style={styles.headerTitle}>Your Career Path</Text>
          <Text style={styles.headerSub}>Personalised for {user.name || "you"}</Text>
        </LinearGradient>

        <View style={styles.body}>
          {/* Career Readiness */}
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>
              Career Readiness Score
            </Text>
            <View style={styles.readinessRow}>
              <ProgressRing
                size={100}
                strokeWidth={10}
                progress={readinessScore}
                color={colors.primary}
                trackColor={colors.muted}
              >
                <Text style={[styles.readinessPct, { color: colors.primary }]}>
                  {Math.round(readinessScore * 100)}%
                </Text>
              </ProgressRing>
              <View style={styles.readinessInfo}>
                <Text style={[styles.readinessGoal, { color: colors.foreground }]}>
                  {careerPath.title}
                </Text>
                <Text style={[styles.readinessDesc, { color: colors.mutedForeground }]}>
                  {careerPath.description}
                </Text>
                <View style={styles.readinessStats}>
                  <View style={[styles.statPill, { backgroundColor: colors.success + "20" }]}>
                    <Text style={[styles.statPillText, { color: colors.success }]}>
                      {careerPath.jobGrowth} jobs
                    </Text>
                  </View>
                  <View style={[styles.statPill, { backgroundColor: colors.primary + "20" }]}>
                    <Text style={[styles.statPillText, { color: colors.primary }]}>
                      {careerPath.avgSalary}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Skills to Build */}
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>
              Skills to Build
            </Text>
            <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>
              Based on your career goal and current level
            </Text>
            <View style={styles.skillsList}>
              {careerPath.skills.map((skill) => (
                <View key={skill.name} style={styles.skillItem}>
                  <View style={styles.skillHeader}>
                    <Text style={[styles.skillName, { color: colors.foreground }]}>
                      {skill.name}
                    </Text>
                    <Text style={[styles.skillPct, { color: colors.primary }]}>
                      {Math.round(skill.progress * 100)}%
                    </Text>
                  </View>
                  <View style={[styles.skillTrack, { backgroundColor: colors.muted }]}>
                    <View
                      style={[
                        styles.skillFill,
                        {
                          backgroundColor: colors.primary,
                          width: `${Math.max(3, skill.progress * 100)}%`,
                        },
                      ]}
                    />
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Job Trends */}
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.cardHeaderRow}>
              <Text style={[styles.cardTitle, { color: colors.foreground }]}>
                Job Market Trends
              </Text>
              <View style={[styles.liveBadge, { backgroundColor: colors.success + "20" }]}>
                <View style={[styles.liveDot, { backgroundColor: colors.success }]} />
                <Text style={[styles.liveText, { color: colors.success }]}>Live</Text>
              </View>
            </View>
            <View style={styles.trendsList}>
              {JOB_TRENDS.map((trend) => (
                <View
                  key={trend.skill}
                  style={[styles.trendItem, { borderBottomColor: colors.border }]}
                >
                  <View style={styles.trendLeft}>
                    {trend.hot && (
                      <View style={[styles.hotBadge, { backgroundColor: colors.accent + "20" }]}>
                        <Text style={[styles.hotText, { color: colors.accent }]}>Hot</Text>
                      </View>
                    )}
                    <Text style={[styles.trendSkill, { color: colors.foreground }]}>
                      {trend.skill}
                    </Text>
                  </View>
                  <Text style={[styles.trendGrowth, { color: colors.success }]}>
                    {trend.growth}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Recommended Courses */}
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>
              Recommended for You
            </Text>
            <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>
              AI-selected based on your career goal
            </Text>
            <View style={styles.recList}>
              {careerPath.courses.slice(0, 3).map((courseId) => (
                <TouchableOpacity
                  key={courseId}
                  onPress={() => router.push(`/course/${courseId}`)}
                  style={[styles.recItem, { borderColor: colors.border }]}
                  activeOpacity={0.75}
                >
                  <Feather name="book-open" size={16} color={colors.primary} />
                  <Text style={[styles.recTitle, { color: colors.foreground }]}>
                    {courseId.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                  </Text>
                  <Feather name="arrow-right" size={14} color={colors.mutedForeground} />
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Ask AI Coach */}
          <TouchableOpacity
            onPress={() => setChatOpen(true)}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={[colors.secondary + "EE", colors.gradientStart + "CC"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.askAIBtn}
            >
              <Feather name="message-circle" size={20} color="#fff" />
              <Text style={styles.askAIText}>Ask AI Coach a Question</Text>
              <Feather name="arrow-right" size={16} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* AI Chat Modal */}
      <Modal visible={chatOpen} animationType="slide" presentationStyle="pageSheet">
        <View style={[styles.modal, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.foreground }]}>
              AI Career Coach
            </Text>
            <TouchableOpacity onPress={() => setChatOpen(false)}>
              <Feather name="x" size={22} color={colors.foreground} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.chatMessages}
            contentContainerStyle={{ padding: 16, gap: 12 }}
          >
            {messages.map((msg, i) => (
              <View
                key={i}
                style={[
                  styles.bubble,
                  msg.from === "user"
                    ? [styles.userBubble, { backgroundColor: colors.primary }]
                    : [styles.aiBubble, { backgroundColor: colors.card, borderColor: colors.border }],
                ]}
              >
                {msg.from === "ai" && (
                  <View style={[styles.aiIcon, { backgroundColor: colors.primary + "20" }]}>
                    <Feather name="cpu" size={12} color={colors.primary} />
                  </View>
                )}
                <Text
                  style={[
                    styles.bubbleText,
                    { color: msg.from === "user" ? "#fff" : colors.foreground },
                  ]}
                >
                  {msg.text}
                </Text>
              </View>
            ))}
          </ScrollView>

          <View
            style={[
              styles.chatInput,
              {
                borderTopColor: colors.border,
                backgroundColor: colors.background,
                paddingBottom: insets.bottom + 12,
              },
            ]}
          >
            <TextInput
              value={chatInput}
              onChangeText={setChatInput}
              placeholder="Ask about careers, skills, or courses..."
              placeholderTextColor={colors.mutedForeground}
              style={[
                styles.chatTextInput,
                {
                  backgroundColor: colors.input,
                  color: colors.foreground,
                  borderColor: colors.border,
                },
              ]}
              onSubmitEditing={sendMessage}
              returnKeyType="send"
            />
            <TouchableOpacity
              onPress={sendMessage}
              style={[styles.sendBtn, { backgroundColor: colors.primary }]}
            >
              <Feather name="send" size={16} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 28,
    gap: 6,
  },
  aiTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  aiTagText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: "rgba(255,255,255,0.9)",
  },
  headerTitle: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  headerSub: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.75)",
  },
  body: {
    padding: 20,
    gap: 16,
  },
  card: {
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    gap: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  cardSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: -6,
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  readinessRow: {
    flexDirection: "row",
    gap: 16,
    alignItems: "center",
  },
  readinessPct: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  readinessInfo: {
    flex: 1,
    gap: 6,
  },
  readinessGoal: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  readinessDesc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 17,
  },
  readinessStats: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  statPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  statPillText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  skillsList: {
    gap: 14,
  },
  skillItem: {
    gap: 6,
  },
  skillHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  skillName: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  skillPct: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
  },
  skillTrack: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  skillFill: {
    height: "100%",
    borderRadius: 3,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  liveText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
  },
  trendsList: {
    gap: 0,
  },
  trendItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  trendLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  hotBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  hotText: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
  },
  trendSkill: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  trendGrowth: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
  },
  recList: {
    gap: 8,
  },
  recItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  recTitle: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  askAIBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 16,
    borderRadius: 16,
  },
  askAIText: {
    flex: 1,
    fontSize: 15,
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
    padding: 20,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  chatMessages: {
    flex: 1,
  },
  bubble: {
    maxWidth: "85%",
    padding: 12,
    borderRadius: 16,
    gap: 6,
  },
  userBubble: {
    alignSelf: "flex-end",
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    alignSelf: "flex-start",
    borderBottomLeftRadius: 4,
    borderWidth: 1,
  },
  aiIcon: {
    width: 22,
    height: 22,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  bubbleText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  chatInput: {
    flexDirection: "row",
    gap: 10,
    padding: 16,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  chatTextInput: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    borderWidth: 1,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
