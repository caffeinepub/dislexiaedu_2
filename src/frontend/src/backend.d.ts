import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Achievement {
    id: bigint;
    title: string;
    icon: string;
    description: string;
    requiredPoints: bigint;
}
export interface StudentProfile {
    id: Principal;
    name: string;
    email: string;
    university: string;
    completedActivities: Array<ActivityCompletion>;
    course: string;
    balanceCents: bigint;
    points: bigint;
}
export type Time = bigint;
export interface Reward {
    id: bigint;
    status: RewardStatus;
    studentId: Principal;
    rewardType: RewardType;
    requestDate: Time;
    valueCents: bigint;
}
export interface Activity {
    id: bigint;
    title: string;
    activityType: ActivityType;
    difficulty: DifficultyLevel;
    rewardPoints: bigint;
    description: string;
    isActive: boolean;
}
export interface ActivityCompletion {
    completionDate: Time;
    activityId: bigint;
    pointsEarned: bigint;
}
export enum ActivityType {
    reading = "reading",
    memory = "memory",
    writing = "writing",
    attention = "attention"
}
export enum DifficultyLevel {
    easy = "easy",
    hard = "hard",
    medium = "medium"
}
export enum RewardStatus {
    pending = "pending",
    paid = "paid",
    approved = "approved"
}
export enum RewardType {
    withdrawal = "withdrawal",
    cashback = "cashback"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    approveReward(rewardId: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    completeActivity(activityId: bigint): Promise<void>;
    convertPointsToBalance(pointsToConvert: bigint): Promise<void>;
    createAchievement(title: string, description: string, requiredPoints: bigint, icon: string): Promise<bigint>;
    createActivity(activityType: ActivityType, title: string, description: string, rewardPoints: bigint, difficulty: DifficultyLevel, isActive: boolean): Promise<bigint>;
    getActiveActivities(): Promise<Array<Activity>>;
    getActivityById(id: bigint): Promise<Activity | null>;
    getAllAchievements(): Promise<Array<Achievement>>;
    getAllActivities(): Promise<Array<Activity>>;
    getAllStudents(): Promise<Array<StudentProfile>>;
    getCallerUserProfile(): Promise<StudentProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getRanking(): Promise<Array<StudentProfile>>;
    getStudentRewards(): Promise<Array<Reward>>;
    getUnlockedAchievements(): Promise<Array<Achievement>>;
    getUserProfile(user: Principal): Promise<StudentProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    requestReward(valueCents: bigint, rewardType: RewardType): Promise<void>;
    saveCallerUserProfile(profile: StudentProfile): Promise<void>;
}
