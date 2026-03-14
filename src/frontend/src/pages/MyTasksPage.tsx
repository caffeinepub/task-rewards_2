import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, Clock, Coins, Loader2, LogIn, Send } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { TaskStatus } from "../backend.d";
import type { Task } from "../backend.d";
import { CategoryBadge } from "../components/Layout";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetMyProfile,
  useGetTasks,
  useSubmitCompletion,
} from "../hooks/useQueries";

export function MyTasksPage() {
  const { identity, login } = useInternetIdentity();
  const isLoggedIn = !!identity;
  const userPrincipal = identity?.getPrincipal().toString();
  const { data: tasks, isLoading } = useGetTasks();
  const { isLoading: profileLoading } = useGetMyProfile();
  const submitCompletion = useSubmitCompletion();

  if (!isLoggedIn) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center glow-gold">
          <LogIn className="w-7 h-7 text-gold" />
        </div>
        <h2 className="font-display text-2xl font-bold">Login Required</h2>
        <p className="text-muted-foreground text-center max-w-sm">
          Please login to see your claimed and in-progress tasks.
        </p>
        <Button
          onClick={login}
          className="bg-primary text-primary-foreground hover:bg-primary/90 mt-2"
          data-ocid="nav.login_button"
        >
          <LogIn className="w-4 h-4 mr-2" /> Login
        </Button>
      </div>
    );
  }

  if (isLoading || profileLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 sm:grid-cols-2">
          {["sk1", "sk2", "sk3", "sk4"].map((k) => (
            <Skeleton key={k} className="h-44 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const inProgress: Task[] = (tasks ?? []).filter(
    (t) =>
      t.claimedBy?.toString() === userPrincipal &&
      t.status === TaskStatus.claimed,
  );

  const submitted: Task[] = (tasks ?? []).filter(
    (t) =>
      t.claimedBy?.toString() === userPrincipal &&
      t.status === TaskStatus.completed,
  );

  const handleSubmit = async (task: Task) => {
    try {
      await submitCompletion.mutateAsync(task.id);
      toast.success("Task submitted for review! 🎉");
    } catch {
      toast.error("Failed to submit task");
    }
  };

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="font-display text-3xl font-bold">
          My <span className="text-gold">Tasks</span>
        </h1>
        <p className="text-muted-foreground mt-1">
          Track your claimed tasks and submissions.
        </p>
      </motion.div>

      {/* In Progress */}
      <section className="mb-10">
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-4 h-4 text-gold" />
          <h2 className="font-display text-lg font-semibold">In Progress</h2>
          {inProgress.length > 0 && (
            <Badge variant="secondary" className="text-xs">
              {inProgress.length}
            </Badge>
          )}
        </div>
        {inProgress.length === 0 ? (
          <div
            data-ocid="my_tasks.empty_state"
            className="py-12 text-center border border-dashed border-border rounded-xl"
          >
            <Clock className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">
              No tasks in progress. Head to the Task Board to claim one!
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {inProgress.map((task, idx) => (
              <motion.div
                key={String(task.id)}
                data-ocid={`my_tasks.in_progress.item.${idx + 1}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
              >
                <Card className="flex flex-col h-full card-hover border-primary/20 bg-card">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <CategoryBadge category={task.category} />
                      <span className="text-gold font-semibold text-sm flex items-center gap-1 shrink-0">
                        <Coins className="w-3.5 h-3.5" />
                        {Number(task.pointValue)}
                      </span>
                    </div>
                    <h3 className="font-display font-semibold text-base mt-2">
                      {task.title}
                    </h3>
                  </CardHeader>
                  <CardContent className="flex-1 pb-2">
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {task.description}
                    </p>
                  </CardContent>
                  <CardFooter>
                    <Button
                      size="sm"
                      className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                      onClick={() => handleSubmit(task)}
                      disabled={submitCompletion.isPending}
                      data-ocid={`my_tasks.submit_button.${idx + 1}`}
                    >
                      {submitCompletion.isPending ? (
                        <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                      ) : (
                        <Send className="w-3.5 h-3.5 mr-1.5" />
                      )}
                      Submit for Review
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Submitted */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <CheckCircle2 className="w-4 h-4 text-success" />
          <h2 className="font-display text-lg font-semibold">Submitted</h2>
          {submitted.length > 0 && (
            <Badge variant="secondary" className="text-xs">
              {submitted.length}
            </Badge>
          )}
        </div>
        {submitted.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-border rounded-xl">
            <CheckCircle2 className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground text-sm">
              No submitted tasks yet.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {submitted.map((task) => (
              <Card
                key={String(task.id)}
                className="flex flex-col card-hover border-border bg-card opacity-80"
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CategoryBadge category={task.category} />
                    <span className="text-gold font-semibold text-sm flex items-center gap-1 shrink-0">
                      <Coins className="w-3.5 h-3.5" />
                      {Number(task.pointValue)}
                    </span>
                  </div>
                  <h3 className="font-display font-semibold text-base mt-2">
                    {task.title}
                  </h3>
                </CardHeader>
                <CardContent className="flex-1 pb-2">
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {task.description}
                  </p>
                </CardContent>
                <CardFooter>
                  <Badge className="w-full justify-center py-1.5 bg-warning/20 text-amber-300 border-amber-500/30 border">
                    <Clock className="w-3 h-3 mr-1.5" /> Pending Review
                  </Badge>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
