import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface UserProfile {
  name: string;
  university: string;
  studyField: string;
  careerGoal: string;
  studyTime: string;
  learningStyle: string;
  xp: number;
  level: number;
  streak: number;
  lastActiveDate: string;
  completedModules: string[];
  earnedBadges: string[];
  onboardingCompleted: boolean;
  weeklyGoalModules: number;
  weeklyCompletedModules: number;
}

interface UserContextType {
  user: UserProfile;
  isLoaded: boolean;
  updateUser: (updates: Partial<UserProfile>) => void;
  addXP: (amount: number) => void;
  completeOnboarding: (profile: Partial<UserProfile>) => void;
  completeModule: (moduleId: string, xp: number) => void;
  earnBadge: (badgeId: string) => void;
  resetProgress: () => void;
  logout: () => void;
  deleteAccount: () => void;
}

const defaultUser: UserProfile = {
  name: "",
  university: "",
  studyField: "",
  careerGoal: "",
  studyTime: "15-30 min/day",
  learningStyle: "visual",
  xp: 0,
  level: 1,
  streak: 0,
  lastActiveDate: "",
  completedModules: [],
  earnedBadges: [],
  onboardingCompleted: false,
  weeklyGoalModules: 5,
  weeklyCompletedModules: 0,
};

const STORAGE_KEY = "@skillup_user";

const UserContext = createContext<UserContextType | null>(null);

function calcLevel(xp: number): number {
  return Math.floor(xp / 500) + 1;
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile>(defaultUser);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          const saved = JSON.parse(raw) as UserProfile;
          // Check and update streak
          const today = todayStr();
          const yesterday = new Date(Date.now() - 86400000)
            .toISOString()
            .slice(0, 10);
          let streak = saved.streak;
          if (saved.lastActiveDate === yesterday) {
            streak = saved.streak;
          } else if (saved.lastActiveDate !== today) {
            streak = 0;
          }
          setUser({ ...saved, streak, lastActiveDate: today });
        } catch {
          setUser(defaultUser);
        }
      }
      setIsLoaded(true);
    });
  }, []);

  const persist = useCallback((updated: UserProfile) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }, []);

  const updateUser = useCallback(
    (updates: Partial<UserProfile>) => {
      setUser((prev) => {
        const next = { ...prev, ...updates };
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const addXP = useCallback(
    (amount: number) => {
      setUser((prev) => {
        const newXP = prev.xp + amount;
        const newLevel = calcLevel(newXP);
        const today = todayStr();
        const yesterday = new Date(Date.now() - 86400000)
          .toISOString()
          .slice(0, 10);
        let streak = prev.streak;
        if (prev.lastActiveDate === yesterday) {
          streak = prev.streak + 1;
        } else if (prev.lastActiveDate !== today) {
          streak = 1;
        }
        const next = {
          ...prev,
          xp: newXP,
          level: newLevel,
          streak,
          lastActiveDate: today,
        };
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const completeModule = useCallback(
    (moduleId: string, xp: number) => {
      setUser((prev) => {
        if (prev.completedModules.includes(moduleId)) return prev;
        const newXP = prev.xp + xp;
        const today = todayStr();
        const yesterday = new Date(Date.now() - 86400000)
          .toISOString()
          .slice(0, 10);
        let streak = prev.streak;
        if (prev.lastActiveDate === yesterday) {
          streak = prev.streak + 1;
        } else if (prev.lastActiveDate !== today) {
          streak = 1;
        }
        const next = {
          ...prev,
          xp: newXP,
          level: calcLevel(newXP),
          streak,
          lastActiveDate: today,
          completedModules: [...prev.completedModules, moduleId],
          weeklyCompletedModules: prev.weeklyCompletedModules + 1,
        };
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const earnBadge = useCallback(
    (badgeId: string) => {
      setUser((prev) => {
        if (prev.earnedBadges.includes(badgeId)) return prev;
        const next = {
          ...prev,
          earnedBadges: [...prev.earnedBadges, badgeId],
        };
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const completeOnboarding = useCallback(
    (profile: Partial<UserProfile>) => {
      setUser((prev) => {
        const next = {
          ...prev,
          ...profile,
          onboardingCompleted: true,
          lastActiveDate: todayStr(),
          streak: 1,
        };
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const resetProgress = useCallback(() => {
    AsyncStorage.removeItem(STORAGE_KEY);
    setUser(defaultUser);
  }, []);

  const logout = useCallback(() => {
    setUser((prev) => {
      const kept = { ...defaultUser, onboardingCompleted: false };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(kept));
      return kept;
    });
  }, []);

  const deleteAccount = useCallback(() => {
    AsyncStorage.removeItem(STORAGE_KEY);
    setUser(defaultUser);
  }, []);

  return (
    <UserContext.Provider
      value={{
        user,
        isLoaded,
        updateUser,
        addXP,
        completeOnboarding,
        completeModule,
        earnBadge,
        resetProgress,
        logout,
        deleteAccount,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser(): UserContextType {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within UserProvider");
  return ctx;
}

export function xpForCurrentLevel(xp: number): number {
  return xp % 500;
}

export function xpToNextLevel(): number {
  return 500;
}
