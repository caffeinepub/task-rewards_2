import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Coins,
  Loader2,
  Lock,
  Rocket,
  Sparkles,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { TaskStatus } from "../backend.d";
import type { Task } from "../backend.d";
import { CategoryBadge } from "../components/Layout";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useClaimTask,
  useGetTasks,
  useInitializeSeedData,
  useIsAdmin,
} from "../hooks/useQueries";

const CATEGORIES = ["All", "Design", "Writing", "Development", "Research"];

export function BoardPage() {
  const { identity, login } = useInternetIdentity();
  const isLoggedIn = !!identity;
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("All");
  const { data: tasks, isLoading } = useGetTasks();
  const { data: isAdmin } = useIsAdmin();
  const claimTask = useClaimTask();
  const initSeed = useInitializeSeedData();

  const userPrincipal = identity?.getPrincipal().toString();

  const filtered = (tasks ?? []).filter(
    (t) => activeCategory === "All" || t.category === activeCategory,
  );

  const handleClaim = async (task: Task) => {
    if (!isLoggedIn) {
      login();
      return;
    }
    try {
      await claimTask.mutateAsync(task.id);
      toast.success("Task claimed! Get to work 🚀");
    } catch {
      toast.error("Failed to claim task");
    }
  };

  const isTaskClaimedByMe = (task: Task) =>
    task.claimedBy?.toString() === userPrincipal;

  if (isLoading) {
    return (
      <div>
        <BoardHeader />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {["sk1", "sk2", "sk3", "sk4", "sk5", "sk6"].map((k) => (
            <Skeleton key={k} className="h-52 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const isEmpty = !tasks || tasks.length === 0;

  return (
    <div>
      <BoardHeader />

      {/* Seed data banner */}
      {isEmpty && isAdmin && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 p-6 rounded-xl border border-primary/30 bg-primary/10 flex flex-col sm:flex-row items-center justify-between gap-4"
        >
          <div>
            <p className="font-display font-semibold text-foreground">
              No tasks yet
            </p>
            <p className="text-sm text-muted-foreground mt-0.5">
              Initialize the app with sample tasks to get started.
            </p>
          </div>
          <Button
            onClick={() =>
              initSeed
                .mutateAsync()
                .then(() => toast.success("Seed data loaded!"))
                .catch(() => toast.error("Failed to load seed data"))
            }
            disabled={initSeed.isPending}
            className="bg-primary text-primary-foreground hover:bg-primary/90 shrink-0"
          >
            {initSeed.isPending ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Rocket className="w-4 h-4 mr-2" />
            )}
            Initialize Sample Tasks
          </Button>
        </motion.div>
      )}

      {/* Filter Tabs */}
      <Tabs
        value={activeCategory}
        onValueChange={setActiveCategory}
        className="mb-6"
      >
        <TabsList className="bg-secondary/60 border border-border">
          {CATEGORIES.map((cat) => (
            <TabsTrigger
              key={cat}
              value={cat}
              data-ocid="board.filter.tab"
              className="data-[state=active]:bg-primary/20 data-[state=active]:text-gold text-sm"
            >
              {cat}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Task Grid */}
      {filtered.length === 0 ? (
        <div data-ocid="board.empty_state" className="py-16 text-center">
          <Sparkles className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">No tasks in this category.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((task, idx) => {
            const claimedByMe = isTaskClaimedByMe(task);
            const isAvailable = task.status === TaskStatus.available;
            const isClaimed =
              task.status === TaskStatus.claimed ||
              task.status === TaskStatus.completed;
            const ocidIdx = idx + 1;

            return (
              <motion.div
                key={String(task.id)}
                data-ocid={`board.task.item.${ocidIdx}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Card
                  className={`h-full flex flex-col card-hover border-border bg-card ${
                    isClaimed && !claimedByMe ? "opacity-60" : ""
                  }`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <CategoryBadge category={task.category} />
                      <div className="flex items-center gap-1 text-gold font-semibold text-sm shrink-0">
                        <Coins className="w-3.5 h-3.5" />
                        {Number(task.pointValue)}
                      </div>
                    </div>
                    <h3 className="font-display font-semibold text-base text-foreground mt-2 leading-snug">
                      {task.title}
                    </h3>
                  </CardHeader>
                  <CardContent className="flex-1 pb-3">
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {task.description}
                    </p>
                  </CardContent>
                  <CardFooter className="pt-0">
                    {claimedByMe ? (
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full border-primary/40 text-gold hover:bg-primary/10"
                        onClick={() => navigate({ to: "/my-tasks" })}
                      >
                        Go to My Tasks{" "}
                        <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                      </Button>
                    ) : isClaimed ? (
                      <Badge
                        variant="secondary"
                        className="w-full justify-center py-1.5"
                      >
                        <Lock className="w-3 h-3 mr-1.5" /> Claimed
                      </Badge>
                    ) : isAvailable ? (
                      <Button
                        size="sm"
                        className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                        onClick={() => handleClaim(task)}
                        disabled={claimTask.isPending}
                        data-ocid={`board.task.claim_button.${ocidIdx}`}
                      >
                        {claimTask.isPending ? (
                          <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                        ) : (
                          <Coins className="w-3.5 h-3.5 mr-1.5" />
                        )}
                        {isLoggedIn ? "Claim Task" : "Login to Claim"}
                      </Button>
                    ) : (
                      <Badge
                        variant="secondary"
                        className="w-full justify-center py-1.5"
                      >
                        {task.status}
                      </Badge>
                    )}
                  </CardFooter>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function BoardHeader() {
  return (
    <div className="mb-8">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/30 bg-primary/10 text-xs text-gold font-medium mb-4"
      >
        <Sparkles className="w-3 h-3" />
        Complete tasks, earn rewards
      </motion.div>
      <motion.h1
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="font-display text-3xl md:text-4xl font-bold text-foreground"
      >
        Task <span className="text-gold">Board</span>
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="text-muted-foreground mt-2"
      >
        Browse available tasks and start earning points today.
      </motion.p>
    </div>
  );
}
