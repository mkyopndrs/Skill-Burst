import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { useColors } from "@/hooks/useColors";

interface AIInsightCardProps {
  title: string;
  insight: string;
  action?: string;
  onAction?: () => void;
}

export function AIInsightCard({
  title,
  insight,
  action,
  onAction,
}: AIInsightCardProps) {
  const colors = useColors();

  return (
    <LinearGradient
      colors={[colors.gradientStart, colors.gradientEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <View style={styles.header}>
        <View style={styles.aiLabel}>
          <Feather name="cpu" size={12} color="rgba(255,255,255,0.9)" />
          <Text style={styles.aiLabelText}>AI Insight</Text>
        </View>
        <Feather name="sparkles" size={16} color="rgba(255,255,255,0.7)" />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.insight}>{insight}</Text>
      {action && onAction && (
        <TouchableOpacity onPress={onAction} style={styles.actionBtn} activeOpacity={0.8}>
          <Text style={styles.actionText}>{action}</Text>
          <Feather name="arrow-right" size={14} color={colors.primary} />
        </TouchableOpacity>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    padding: 20,
    gap: 10,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  aiLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  aiLabelText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: "rgba(255,255,255,0.9)",
  },
  title: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  insight: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.85)",
    lineHeight: 20,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#fff",
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 4,
  },
  actionText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: "#6C47FF",
  },
});
