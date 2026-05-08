import { Redirect } from "expo-router";
import React from "react";
import { View } from "react-native";

import { useUser } from "@/contexts/UserContext";

export default function IndexScreen() {
  const { user, isLoaded } = useUser();

  if (!isLoaded) {
    return <View style={{ flex: 1, backgroundColor: "#0A0A14" }} />;
  }

  if (!user.onboardingCompleted) {
    return <Redirect href="/onboarding" />;
  }

  return <Redirect href="/(tabs)" />;
}
