import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  CheckCircle2,
  ClipboardList,
  Coins,
  LayoutList,
  Loader2,
  Pencil,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Task } from "../backend.d";
import { CategoryBadge } from "../components/Layout";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useApproveCompletion,
  useCreateTask,
  useDeleteTask,
  useGetPendingReviews,
  useGetTasks,
  useIsAdmin,
  useRejectCompletion,
  useUpdateTask,
} from "../hooks/useQueries";

const CATEGORIES = ["Design", "Writing", "Development", "Research", "Other"];

interface TaskFormData {
  title: string;
  description: string;
  category: string;
  pointValue: string;
}

const emptyForm: TaskFormData = {
  title: "",
  description: "",
  category: "Design",
  pointValue: "",
};

export function AdminPage() {
  const { identity } = useInternetIdentity();
  const { data: isAdmin, isLoading: adminLoading } = useIsAdmin();
  const { data: tasks, isLoading: tasksLoading } = useGetTasks();
  const { data: pendingReviews, isLoading: pendingLoading } =
    useGetPendingReviews();
  const approve = useApproveCompletion();
  const reject = useRejectCompletion();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const [createForm, setCreateForm] = useState<TaskFormData>(emptyForm);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editForm, setEditForm] = useState<TaskFormData>(emptyForm);

  if (!identity) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <ShieldCheck className="w-12 h-12 text-muted-foreground" />
        <h2 className="font-display text-2xl font-bold">Admin Only</h2>
        <p className="text-muted-foreground">
          You must be logged in as an admin to access this panel.
        </p>
      </div>
    );
  }

  if (adminLoading) {
    return <Skeleton className="h-64 rounded-xl" />;
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <ShieldCheck className="w-12 h-12 text-destructive" />
        <h2 className="font-display text-2xl font-bold">Access Denied</h2>
        <p className="text-muted-foreground">
          You do not have admin permissions.
        </p>
      </div>
    );
  }

  const handleApprove = async (id: bigint) => {
    try {
      await approve.mutateAsync(id);
      toast.success("Task approved! Points awarded.");
    } catch {
      toast.error("Failed to approve task");
    }
  };

  const handleReject = async (id: bigint) => {
    try {
      await reject.mutateAsync(id);
      toast.success("Task rejected.");
    } catch {
      toast.error("Failed to reject task");
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !createForm.title ||
      !createForm.description ||
      !createForm.pointValue
    ) {
      toast.error("Please fill in all fields");
      return;
    }
    try {
      await createTask.mutateAsync({
        title: createForm.title,
        description: createForm.description,
        category: createForm.category,
        pointValue: BigInt(createForm.pointValue),
      });
      setCreateForm(emptyForm);
      toast.success("Task created successfully!");
    } catch {
      toast.error("Failed to create task");
    }
  };

  const handleEdit = (task: Task) => {
    setEditingTask(task);
    setEditForm({
      title: task.title,
      description: task.description,
      category: task.category,
      pointValue: String(task.pointValue),
    });
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask) return;
    try {
      await updateTask.mutateAsync({
        id: editingTask.id,
        title: editForm.title,
        description: editForm.description,
        category: editForm.category,
        pointValue: BigInt(editForm.pointValue),
      });
      setEditingTask(null);
      toast.success("Task updated!");
    } catch {
      toast.error("Failed to update task");
    }
  };

  const handleDelete = async (id: bigint) => {
    try {
      await deleteTask.mutateAsync(id);
      toast.success("Task deleted.");
    } catch {
      toast.error("Failed to delete task");
    }
  };

  const totalTasks = tasks?.length ?? 0;
  const pendingCount = pendingReviews?.length ?? 0;
  const availableCount =
    tasks?.filter((t) => t.status === "available").length ?? 0;

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex items-center gap-2 mb-1">
          <ShieldCheck className="w-5 h-5 text-gold" />
          <h1 className="font-display text-3xl font-bold">
            Admin <span className="text-gold">Panel</span>
          </h1>
        </div>
        <p className="text-muted-foreground">
          Manage tasks and review completions.
        </p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Total Tasks", value: totalTasks },
          { label: "Pending Review", value: pendingCount },
          { label: "Available", value: availableCount },
        ].map((s) => (
          <Card key={s.label} className="border-border bg-card">
            <CardContent className="pt-4 pb-3 text-center">
              <p className="font-display text-2xl font-bold text-gold">
                {s.value}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="pending">
        <TabsList className="bg-secondary/60 border border-border mb-6">
          <TabsTrigger
            value="pending"
            className="data-[state=active]:bg-primary/20 data-[state=active]:text-gold gap-1.5"
          >
            <ClipboardList className="w-3.5 h-3.5" /> Pending Reviews
            {pendingCount > 0 && (
              <Badge className="ml-1 h-4 px-1.5 text-[10px] bg-primary/30 text-gold border-0">
                {pendingCount}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger
            value="manage"
            className="data-[state=active]:bg-primary/20 data-[state=active]:text-gold gap-1.5"
          >
            <LayoutList className="w-3.5 h-3.5" /> Manage Tasks
          </TabsTrigger>
          <TabsTrigger
            value="create"
            className="data-[state=active]:bg-primary/20 data-[state=active]:text-gold gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Create Task
          </TabsTrigger>
        </TabsList>

        {/* Pending Reviews */}
        <TabsContent value="pending">
          {pendingLoading ? (
            <div className="space-y-3">
              {["sk1", "sk2", "sk3"].map((k) => (
                <Skeleton key={k} className="h-20 rounded-lg" />
              ))}
            </div>
          ) : (pendingReviews ?? []).length === 0 ? (
            <div className="py-16 text-center border border-dashed border-border rounded-xl">
              <CheckCircle2 className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground text-sm">
                No pending reviews. All caught up!
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {(pendingReviews ?? []).map((task, idx) => (
                <motion.div
                  key={String(task.id)}
                  data-ocid={`admin.pending.item.${idx + 1}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="flex items-center justify-between p-4 rounded-xl border border-border bg-card gap-4"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <CategoryBadge category={task.category} />
                      <span className="text-gold text-sm font-semibold flex items-center gap-1">
                        <Coins className="w-3.5 h-3.5" />
                        {Number(task.pointValue)}
                      </span>
                    </div>
                    <p className="font-medium text-sm truncate">{task.title}</p>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {task.description}
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button
                      size="sm"
                      className="bg-success/20 hover:bg-success/30 text-emerald-300 border border-emerald-500/30"
                      onClick={() => handleApprove(task.id)}
                      disabled={approve.isPending}
                      data-ocid={`admin.pending.approve_button.${idx + 1}`}
                    >
                      {approve.isPending ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      <span className="hidden sm:inline ml-1.5">Approve</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleReject(task.id)}
                      disabled={reject.isPending}
                      data-ocid={`admin.pending.reject_button.${idx + 1}`}
                    >
                      {reject.isPending ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" />
                      )}
                      <span className="hidden sm:inline ml-1.5">Reject</span>
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Manage Tasks */}
        <TabsContent value="manage">
          {/* Edit Form Inline */}
          {editingTask && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-5 rounded-xl border border-primary/30 bg-primary/5"
            >
              <h3 className="font-display font-semibold mb-4 flex items-center gap-2">
                <Pencil className="w-4 h-4 text-gold" /> Editing:{" "}
                {editingTask.title}
              </h3>
              <form
                onSubmit={handleUpdate}
                className="grid gap-4 sm:grid-cols-2"
              >
                <div>
                  <Label className="text-xs mb-1">Title</Label>
                  <Input
                    value={editForm.title}
                    onChange={(e) =>
                      setEditForm((f) => ({ ...f, title: e.target.value }))
                    }
                    className="bg-secondary border-border"
                  />
                </div>
                <div>
                  <Label className="text-xs mb-1">Points</Label>
                  <Input
                    type="number"
                    value={editForm.pointValue}
                    onChange={(e) =>
                      setEditForm((f) => ({ ...f, pointValue: e.target.value }))
                    }
                    className="bg-secondary border-border"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label className="text-xs mb-1">Description</Label>
                  <Textarea
                    value={editForm.description}
                    onChange={(e) =>
                      setEditForm((f) => ({
                        ...f,
                        description: e.target.value,
                      }))
                    }
                    rows={2}
                    className="bg-secondary border-border"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    type="submit"
                    size="sm"
                    disabled={updateTask.isPending}
                    className="bg-primary text-primary-foreground"
                  >
                    {updateTask.isPending ? (
                      <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                    ) : (
                      <Save className="w-3.5 h-3.5 mr-1.5" />
                    )}
                    Save
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingTask(null)}
                  >
                    <X className="w-3.5 h-3.5 mr-1.5" /> Cancel
                  </Button>
                </div>
              </form>
            </motion.div>
          )}

          {tasksLoading ? (
            <Skeleton className="h-48 rounded-lg" />
          ) : (
            <div className="rounded-xl border border-border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    <TableHead className="text-muted-foreground">
                      Title
                    </TableHead>
                    <TableHead className="text-muted-foreground hidden sm:table-cell">
                      Category
                    </TableHead>
                    <TableHead className="text-muted-foreground">
                      Points
                    </TableHead>
                    <TableHead className="text-muted-foreground">
                      Status
                    </TableHead>
                    <TableHead className="text-right text-muted-foreground">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(tasks ?? []).map((task, idx) => (
                    <TableRow
                      key={String(task.id)}
                      className="border-border hover:bg-secondary/40 transition-colors"
                    >
                      <TableCell className="font-medium text-sm max-w-[180px] truncate">
                        {task.title}
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <CategoryBadge category={task.category} />
                      </TableCell>
                      <TableCell className="text-gold font-semibold text-sm">
                        <span className="flex items-center gap-1">
                          <Coins className="w-3.5 h-3.5" />
                          {Number(task.pointValue)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className="text-xs capitalize"
                        >
                          {task.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(task)}
                            className="h-7 px-2 text-muted-foreground hover:text-foreground"
                            data-ocid={`admin.task.edit_button.${idx + 1}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(task.id)}
                            disabled={deleteTask.isPending}
                            className="h-7 px-2 text-muted-foreground hover:text-destructive"
                            data-ocid={`admin.task.delete_button.${idx + 1}`}
                          >
                            {deleteTask.isPending ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="w-3.5 h-3.5" />
                            )}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {(!tasks || tasks.length === 0) && (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="text-center text-muted-foreground py-8"
                      >
                        No tasks yet.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        {/* Create Task */}
        <TabsContent value="create">
          <Card className="border-border bg-card max-w-lg">
            <CardHeader>
              <CardTitle className="font-display text-lg flex items-center gap-2">
                <Plus className="w-4 h-4 text-gold" /> New Task
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <Label htmlFor="task-title" className="text-xs mb-1.5 block">
                    Title
                  </Label>
                  <Input
                    id="task-title"
                    placeholder="e.g. Design a landing page mockup"
                    value={createForm.title}
                    onChange={(e) =>
                      setCreateForm((f) => ({ ...f, title: e.target.value }))
                    }
                    className="bg-secondary border-border"
                    data-ocid="admin.create_task.input"
                  />
                </div>
                <div>
                  <Label htmlFor="task-desc" className="text-xs mb-1.5 block">
                    Description
                  </Label>
                  <Textarea
                    id="task-desc"
                    placeholder="Describe what needs to be done..."
                    rows={3}
                    value={createForm.description}
                    onChange={(e) =>
                      setCreateForm((f) => ({
                        ...f,
                        description: e.target.value,
                      }))
                    }
                    className="bg-secondary border-border"
                    data-ocid="admin.create_task.textarea"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs mb-1.5 block">Category</Label>
                    <Select
                      value={createForm.category}
                      onValueChange={(v) =>
                        setCreateForm((f) => ({ ...f, category: v }))
                      }
                    >
                      <SelectTrigger
                        className="bg-secondary border-border"
                        data-ocid="admin.create_task.select"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-popover border-border">
                        {CATEGORIES.map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            {cat}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label
                      htmlFor="task-points"
                      className="text-xs mb-1.5 block"
                    >
                      Point Value
                    </Label>
                    <Input
                      id="task-points"
                      type="number"
                      min="1"
                      placeholder="e.g. 50"
                      value={createForm.pointValue}
                      onChange={(e) =>
                        setCreateForm((f) => ({
                          ...f,
                          pointValue: e.target.value,
                        }))
                      }
                      className="bg-secondary border-border"
                    />
                  </div>
                </div>
                <Button
                  type="submit"
                  disabled={createTask.isPending}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  data-ocid="admin.create_task.submit_button"
                >
                  {createTask.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4 mr-2" />
                  )}
                  Create Task
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
