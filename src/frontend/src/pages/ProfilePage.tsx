import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, Clock, Coins, LogIn, Medal, Trophy } from "lucide-react";
import { motion } from "motion/react";
import { TaskStatus } from "../backend.d";
import { CategoryBadge } from "../components/Layout";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetLeaderboard,
  useGetMyProfile,
  useGetTasks,
} from "../hooks/useQueries";

function truncatePrincipal(p: string) {
  if (p.length <= 14) return p;
  return `${p.slice(0, 7)}...${p.slice(-5)}`;
}

export function ProfilePage() {
  const { identity, login } = useInternetIdentity();
  const isLoggedIn = !!identity;
  const { data: profile, isLoading: profileLoading } = useGetMyProfile();
  const { data: leaderboard, isLoading: lbLoading } = useGetLeaderboard();
  const { data: tasks } = useGetTasks();

  if (!isLoggedIn) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center glow-gold">
          <LogIn className="w-7 h-7 text-gold" />
        </div>
        <h2 className="font-display text-2xl font-bold">Login Required</h2>
        <p className="text-muted-foreground text-center max-w-sm">
          Please login to view your profile and rewards.
        </p>
        <Button
          onClick={login}
          className="bg-primary text-primary-foreground hover:bg-primary/90 mt-2"
        >
          <LogIn className="w-4 h-4 mr-2" /> Login
        </Button>
      </div>
    );
  }

  if (profileLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-40 rounded-2xl" />
        <div className="grid sm:grid-cols-3 gap-4">
          {["sk1", "sk2", "sk3"].map((k) => (
            <Skeleton key={k} className="h-24 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const completedCount = profile?.completedTaskIds?.length ?? 0;
  const claimedCount = profile?.claimedTaskIds?.length ?? 0;
  const totalPoints = Number(profile?.totalPoints ?? 0);
  const userPrincipal = identity.getPrincipal().toString();

  const completedTasks = (tasks ?? []).filter(
    (t) =>
      t.status === TaskStatus.approved &&
      profile?.completedTaskIds?.some((id) => id === t.id),
  );

  return (
    <div>
      {/* Hero Points Card */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl border border-primary/30 bg-primary/10 p-8 mb-6 glow-gold"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
        <div className="relative">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <p className="text-sm text-muted-foreground mb-1">
                Total Points Earned
              </p>
              <div
                data-ocid="profile.points_display"
                className="flex items-end gap-3"
              >
                <span className="font-display text-6xl font-bold text-gold leading-none">
                  {totalPoints.toLocaleString()}
                </span>
                <Coins className="w-8 h-8 text-gold mb-2" />
              </div>
              <p className="text-xs text-muted-foreground mt-2 font-mono">
                {truncatePrincipal(userPrincipal)}
              </p>
            </div>
            <div className="w-16 h-16 rounded-2xl bg-primary/20 border border-primary/40 flex items-center justify-center">
              <Trophy className="w-8 h-8 text-gold" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid sm:grid-cols-3 gap-4 mb-8">
        {[
          {
            label: "Tasks Completed",
            value: completedCount,
            icon: CheckCircle2,
            color: "text-success",
          },
          {
            label: "In Progress",
            value: claimedCount,
            icon: Clock,
            color: "text-gold",
          },
          {
            label: "Points per Task",
            value:
              completedCount > 0 ? Math.round(totalPoints / completedCount) : 0,
            icon: Coins,
            color: "text-gold",
          },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.06 }}
          >
            <Card className="border-border bg-card">
              <CardContent className="pt-5 pb-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-lg bg-secondary flex items-center justify-center ${stat.color}`}
                  >
                    <stat.icon className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {stat.label}
                    </p>
                    <p className="font-display text-2xl font-bold">
                      {stat.value}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Completed Tasks */}
      {completedTasks.length > 0 && (
        <section className="mb-8">
          <h2 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-success" />
            Completed Tasks
          </h2>
          <div className="space-y-2">
            {completedTasks.map((task) => (
              <div
                key={String(task.id)}
                className="flex items-center justify-between p-3 rounded-lg border border-border bg-card/60"
              >
                <div className="flex items-center gap-3">
                  <CategoryBadge category={task.category} />
                  <span className="text-sm font-medium">{task.title}</span>
                </div>
                <span className="text-gold font-semibold text-sm flex items-center gap-1">
                  <Coins className="w-3.5 h-3.5" />+{Number(task.pointValue)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Leaderboard */}
      <section>
        <h2 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
          <Trophy className="w-4 h-4 text-gold" />
          Leaderboard
        </h2>
        {lbLoading ? (
          <div className="space-y-2">
            {["sk1", "sk2", "sk3", "sk4", "sk5"].map((k) => (
              <Skeleton key={k} className="h-12 rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-border overflow-hidden">
            {(leaderboard ?? []).slice(0, 10).map((entry, idx) => {
              const isMe = entry.principal.toString() === userPrincipal;
              const rank = idx + 1;
              return (
                <motion.div
                  key={entry.principal.toString()}
                  data-ocid={`profile.leaderboard.item.${rank}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className={`flex items-center justify-between px-4 py-3 border-b border-border last:border-0 ${
                    isMe
                      ? "bg-primary/10"
                      : "bg-card hover:bg-secondary/40 transition-colors"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        rank === 1
                          ? "bg-yellow-500/20 text-yellow-400"
                          : rank === 2
                            ? "bg-gray-400/20 text-gray-300"
                            : rank === 3
                              ? "bg-amber-600/20 text-amber-400"
                              : "bg-secondary text-muted-foreground"
                      }`}
                    >
                      {rank <= 3 ? <Medal className="w-3.5 h-3.5" /> : rank}
                    </span>
                    <div>
                      <p
                        className={`text-sm font-medium font-mono ${isMe ? "text-gold" : ""}`}
                      >
                        {truncatePrincipal(entry.principal.toString())}
                        {isMe && (
                          <span className="ml-2 text-xs font-sans text-gold-muted">
                            (you)
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {Number(entry.completedCount)} tasks
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold text-gold flex items-center gap-1">
                    <Coins className="w-3.5 h-3.5" />
                    {Number(entry.totalPoints).toLocaleString()}
                  </span>
                </motion.div>
              );
            })}
            {(!leaderboard || leaderboard.length === 0) && (
              <div className="py-12 text-center">
                <p className="text-muted-foreground text-sm">
                  No leaderboard data yet.
                </p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
