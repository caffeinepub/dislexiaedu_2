import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type Achievement,
  type Activity,
  type ActivityType,
  type DifficultyLevel,
  type Reward,
  type RewardType,
  type StudentProfile,
  UserRole,
} from "../backend.d";
import { useActor } from "./useActor";

// ─── User Profile ─────────────────────────────────────────────────────────────

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<StudentProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: StudentProfile) => {
      if (!actor) throw new Error("Actor not available");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

// ─── Activities ───────────────────────────────────────────────────────────────

export function useGetActiveActivities() {
  const { actor, isFetching } = useActor();

  return useQuery<Activity[]>({
    queryKey: ["activeActivities"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getActiveActivities();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllActivities() {
  const { actor, isFetching } = useActor();

  return useQuery<Activity[]>({
    queryKey: ["allActivities"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllActivities();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCompleteActivity() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (activityId: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.completeActivity(activityId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
      queryClient.invalidateQueries({ queryKey: ["activeActivities"] });
      queryClient.invalidateQueries({ queryKey: ["unlockedAchievements"] });
      queryClient.invalidateQueries({ queryKey: ["ranking"] });
    },
  });
}

export function useCreateActivity() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      activityType: ActivityType;
      title: string;
      description: string;
      rewardPoints: bigint;
      difficulty: DifficultyLevel;
      isActive: boolean;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createActivity(
        params.activityType,
        params.title,
        params.description,
        params.rewardPoints,
        params.difficulty,
        params.isActive,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allActivities"] });
      queryClient.invalidateQueries({ queryKey: ["activeActivities"] });
    },
  });
}

// ─── Achievements ─────────────────────────────────────────────────────────────

export function useGetAllAchievements() {
  const { actor, isFetching } = useActor();

  return useQuery<Achievement[]>({
    queryKey: ["allAchievements"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllAchievements();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetUnlockedAchievements() {
  const { actor, isFetching } = useActor();

  return useQuery<Achievement[]>({
    queryKey: ["unlockedAchievements"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUnlockedAchievements();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateAchievement() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      title: string;
      description: string;
      requiredPoints: bigint;
      icon: string;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createAchievement(
        params.title,
        params.description,
        params.requiredPoints,
        params.icon,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allAchievements"] });
    },
  });
}

// ─── Rewards ──────────────────────────────────────────────────────────────────

export function useGetStudentRewards() {
  const { actor, isFetching } = useActor();

  return useQuery<Reward[]>({
    queryKey: ["studentRewards"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getStudentRewards();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRequestReward() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      valueCents: bigint;
      rewardType: RewardType;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.requestReward(params.valueCents, params.rewardType);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["studentRewards"] });
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

export function useApproveReward() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (rewardId: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.approveReward(rewardId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["studentRewards"] });
      queryClient.invalidateQueries({ queryKey: ["allStudents"] });
    },
  });
}

export function useConvertPointsToBalance() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (pointsToConvert: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.convertPointsToBalance(pointsToConvert);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

// ─── Ranking ──────────────────────────────────────────────────────────────────

export function useGetRanking() {
  const { actor, isFetching } = useActor();

  return useQuery<StudentProfile[]>({
    queryKey: ["ranking"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRanking();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Admin ────────────────────────────────────────────────────────────────────

export function useGetAllStudents() {
  const { actor, isFetching } = useActor();

  return useQuery<StudentProfile[]>({
    queryKey: ["allStudents"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllStudents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCallerUserRole() {
  const { actor, isFetching } = useActor();

  return useQuery<UserRole>({
    queryKey: ["callerUserRole"],
    queryFn: async () => {
      if (!actor) return UserRole.guest;
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}
