import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Task {
    id: bigint;
    status: TaskStatus;
    title: string;
    pointValue: bigint;
    createdAt: Time;
    submittedAt?: Time;
    description: string;
    claimedBy?: Principal;
    category: string;
}
export type Time = bigint;
export interface UserProfile {
    principal: Principal;
    completedTaskIds: Array<bigint>;
    totalPoints: bigint;
    claimedTaskIds: Array<bigint>;
}
export enum TaskStatus {
    completed = "completed",
    claimed = "claimed",
    available = "available",
    approved = "approved",
    rejected = "rejected"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    approveCompletion(id: bigint): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    claimTask(id: bigint): Promise<void>;
    createTask(title: string, description: string, category: string, pointValue: bigint): Promise<Task>;
    deleteTask(id: bigint): Promise<void>;
    getAvailableTasks(): Promise<Array<Task>>;
    getCallerUserRole(): Promise<UserRole>;
    getLeaderboard(): Promise<Array<{
        principal: Principal;
        completedCount: bigint;
        totalPoints: bigint;
    }>>;
    getMyProfile(): Promise<UserProfile>;
    getPendingReviews(): Promise<Array<Task>>;
    getTask(id: bigint): Promise<Task | null>;
    getTasks(): Promise<Array<Task>>;
    getUserProfile(principal: Principal): Promise<UserProfile>;
    initializeWithSeedData(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    rejectCompletion(id: bigint): Promise<void>;
    submitCompletion(id: bigint): Promise<void>;
    unclaimTask(id: bigint): Promise<void>;
    updateTask(id: bigint, title: string, description: string, category: string, pointValue: bigint): Promise<void>;
}
