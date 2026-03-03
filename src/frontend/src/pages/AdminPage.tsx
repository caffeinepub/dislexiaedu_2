import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  BookOpen,
  CheckCircle2,
  Gift,
  Loader2,
  Plus,
  ShieldAlert,
  Trophy,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { ActivityType, DifficultyLevel, RewardStatus } from "../backend.d";
import {
  useApproveReward,
  useCreateAchievement,
  useCreateActivity,
  useGetAllAchievements,
  useGetAllActivities,
  useGetAllStudents,
} from "../hooks/useQueries";
import { useGetStudentRewards } from "../hooks/useQueries";
import { useIsCallerAdmin } from "../hooks/useQueries";
import {
  formatCurrency,
  formatPoints,
  getActivityTypeIcon,
  getActivityTypeLabel,
  getDifficultyLabel,
} from "../lib/sampleData";

// ─── Students Tab ──────────────────────────────────────────────────────────────

function StudentsTab() {
  const { data: students, isLoading } = useGetAllStudents();

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  return (
    <div className="flex flex-col gap-4">
      <div className="text-sm text-muted-foreground">
        {isLoading ? (
          <Skeleton className="w-32 h-4" />
        ) : (
          <span>
            {students?.length ?? 0} aluno{students?.length !== 1 ? "s" : ""}{" "}
            cadastrado{students?.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>
      {isLoading ? (
        <div
          className="flex flex-col gap-3"
          data-ocid="admin.students.loading_state"
        >
          {Array.from({ length: 4 }).map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholder
            <Skeleton key={i} className="h-16 rounded-xl" />
          ))}
        </div>
      ) : !students || students.length === 0 ? (
        <div
          className="text-center py-10 text-muted-foreground"
          data-ocid="admin.students.empty_state"
        >
          <Users className="w-12 h-12 mx-auto mb-3 opacity-25" />
          <p>Nenhum aluno cadastrado ainda.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {students.map((student, idx) => (
            <div
              key={student.id.toString()}
              className="flex items-center gap-4 p-4 rounded-xl bg-muted/40 hover:bg-muted/60 transition-colors"
              data-ocid={`admin.students.item.${idx + 1}`}
            >
              <Avatar className="h-10 w-10 shrink-0">
                <AvatarFallback className="bg-primary/15 text-primary font-bold text-sm">
                  {getInitials(student.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm text-foreground">
                  {student.name}
                </div>
                <div className="text-xs text-muted-foreground truncate">
                  {student.course} — {student.university}
                </div>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <Badge className="bg-primary/10 text-primary border-0 text-xs">
                  {formatPoints(student.points)} pts
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {formatCurrency(student.balanceCents)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Activities Tab ────────────────────────────────────────────────────────────

function ActivitiesTab() {
  const { data: activities, isLoading } = useGetAllActivities();
  const { mutateAsync: createActivity, isPending } = useCreateActivity();

  const [form, setForm] = useState({
    title: "",
    description: "",
    activityType: ActivityType.reading,
    difficulty: DifficultyLevel.easy,
    rewardPoints: "50",
    isActive: true,
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      toast.error("Preencha o título e a descrição.");
      return;
    }
    try {
      await createActivity({
        activityType: form.activityType,
        title: form.title.trim(),
        description: form.description.trim(),
        rewardPoints: BigInt(Number.parseInt(form.rewardPoints) || 50),
        difficulty: form.difficulty,
        isActive: form.isActive,
      });
      toast.success("✅ Atividade criada com sucesso!");
      setForm({
        title: "",
        description: "",
        activityType: ActivityType.reading,
        difficulty: DifficultyLevel.easy,
        rewardPoints: "50",
        isActive: true,
      });
    } catch (err) {
      toast.error("Erro ao criar atividade.");
      console.error(err);
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Create Form */}
      <Card className="border border-border">
        <CardHeader>
          <CardTitle className="font-display text-lg flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Nova Atividade
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="act-title">Título</Label>
              <Input
                id="act-title"
                value={form.title}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="Nome da atividade"
                className="h-11"
                data-ocid="admin.activity.title.input"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="act-desc">Descrição</Label>
              <Textarea
                id="act-desc"
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="Descreva a atividade..."
                rows={3}
                data-ocid="admin.activity.description.textarea"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-2">
                <Label>Tipo</Label>
                <Select
                  value={form.activityType}
                  onValueChange={(v) =>
                    setForm((prev) => ({
                      ...prev,
                      activityType: v as ActivityType,
                    }))
                  }
                >
                  <SelectTrigger
                    className="h-11"
                    data-ocid="admin.activity.type.select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(ActivityType).map((t) => (
                      <SelectItem key={t} value={t}>
                        {getActivityTypeIcon(t)} {getActivityTypeLabel(t)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Dificuldade</Label>
                <Select
                  value={form.difficulty}
                  onValueChange={(v) =>
                    setForm((prev) => ({
                      ...prev,
                      difficulty: v as DifficultyLevel,
                    }))
                  }
                >
                  <SelectTrigger
                    className="h-11"
                    data-ocid="admin.activity.difficulty.select"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(DifficultyLevel).map((d) => (
                      <SelectItem key={d} value={d}>
                        {getDifficultyLabel(d)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="act-pts">Pontos de Recompensa</Label>
              <Input
                id="act-pts"
                type="number"
                min="1"
                value={form.rewardPoints}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, rewardPoints: e.target.value }))
                }
                className="h-11"
                data-ocid="admin.activity.points.input"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="act-active">Ativa</Label>
              <Switch
                id="act-active"
                checked={form.isActive}
                onCheckedChange={(v) =>
                  setForm((prev) => ({ ...prev, isActive: v }))
                }
                data-ocid="admin.activity.active.switch"
              />
            </div>
            <Button
              type="submit"
              disabled={isPending}
              className="h-11 rounded-xl font-semibold"
              data-ocid="admin.activity.submit_button"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Criando...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 mr-2" />
                  Criar Atividade
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* List */}
      <div className="flex flex-col gap-3">
        <h3 className="font-display font-bold text-base text-foreground">
          Atividades Cadastradas
        </h3>
        {isLoading ? (
          <div
            className="flex flex-col gap-2"
            data-ocid="admin.activities.loading_state"
          >
            {Array.from({ length: 4 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholder
              <Skeleton key={i} className="h-14 rounded-xl" />
            ))}
          </div>
        ) : !activities || activities.length === 0 ? (
          <div
            className="text-center py-8 text-muted-foreground"
            data-ocid="admin.activities.empty_state"
          >
            <BookOpen className="w-10 h-10 mx-auto mb-2 opacity-25" />
            <p className="text-sm">Nenhuma atividade cadastrada.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2 max-h-[400px] overflow-y-auto pr-1">
            {activities.map((act, idx) => (
              <div
                key={String(act.id)}
                className="flex items-center gap-3 p-3 rounded-xl bg-muted/40"
                data-ocid={`admin.activities.item.${idx + 1}`}
              >
                <div className="text-xl w-9 h-9 flex items-center justify-center rounded-lg bg-primary/10 shrink-0">
                  {getActivityTypeIcon(act.activityType)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-foreground truncate">
                    {act.title}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {getDifficultyLabel(act.difficulty)} ·{" "}
                    {formatPoints(act.rewardPoints)} pts
                  </div>
                </div>
                <Badge
                  className={
                    act.isActive
                      ? "bg-success/10 text-success border-0"
                      : "bg-muted text-muted-foreground border-0"
                  }
                >
                  {act.isActive ? "Ativa" : "Inativa"}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Rewards Tab ───────────────────────────────────────────────────────────────

function RewardsAdminTab() {
  const { data: rewards, isLoading } = useGetStudentRewards();
  const { mutateAsync: approveReward, isPending } = useApproveReward();
  const [approvingId, setApprovingId] = useState<bigint | null>(null);

  const pending =
    rewards?.filter((r) => r.status === RewardStatus.pending) ?? [];
  const others =
    rewards?.filter((r) => r.status !== RewardStatus.pending) ?? [];

  const handleApprove = async (rewardId: bigint) => {
    setApprovingId(rewardId);
    try {
      await approveReward(rewardId);
      toast.success("✅ Recompensa aprovada!");
    } catch (err) {
      toast.error("Erro ao aprovar recompensa.");
      console.error(err);
    } finally {
      setApprovingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="font-display font-bold text-base text-foreground mb-3 flex items-center gap-2">
          <Badge className="bg-warning/10 text-warning border-0">
            {pending.length} pendentes
          </Badge>
          Resgates Pendentes
        </h3>
        {isLoading ? (
          <div
            className="flex flex-col gap-2"
            data-ocid="admin.rewards.loading_state"
          >
            {Array.from({ length: 3 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholder
              <Skeleton key={i} className="h-16 rounded-xl" />
            ))}
          </div>
        ) : pending.length === 0 ? (
          <div
            className="text-center py-8 text-muted-foreground"
            data-ocid="admin.rewards.pending.empty_state"
          >
            <CheckCircle2 className="w-10 h-10 mx-auto mb-2 opacity-25" />
            <p className="text-sm">Nenhum resgate pendente.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {pending.map((reward, idx) => (
              <div
                key={String(reward.id)}
                className="flex items-center gap-4 p-4 rounded-xl bg-warning/5 border border-warning/20"
                data-ocid={`admin.rewards.pending.item.${idx + 1}`}
              >
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-foreground">
                    {reward.rewardType} — {formatCurrency(reward.valueCents)}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(
                      Number(reward.requestDate) / 1_000_000,
                    ).toLocaleDateString("pt-BR")}
                  </div>
                </div>
                <Button
                  size="sm"
                  onClick={() => handleApprove(reward.id)}
                  disabled={isPending && approvingId === reward.id}
                  className="rounded-xl shrink-0"
                  data-ocid={`admin.rewards.approve.button.${idx + 1}`}
                >
                  {isPending && approvingId === reward.id ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      Aprovar
                    </>
                  )}
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {others.length > 0 && (
        <div>
          <h3 className="font-display font-bold text-base text-foreground mb-3">
            Histórico
          </h3>
          <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
            {others.map((reward, idx) => (
              <div
                key={String(reward.id)}
                className="flex items-center gap-3 p-3 rounded-xl bg-muted/40"
                data-ocid={`admin.rewards.history.item.${idx + 1}`}
              >
                <div className="flex-1 text-sm font-medium text-foreground">
                  {reward.rewardType} — {formatCurrency(reward.valueCents)}
                </div>
                <Badge
                  className={
                    reward.status === RewardStatus.approved
                      ? "bg-info/10 text-info border-0"
                      : "bg-success/10 text-success border-0"
                  }
                >
                  {reward.status === RewardStatus.approved
                    ? "Aprovado"
                    : "Pago"}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Achievements Tab ──────────────────────────────────────────────────────────

function AchievementsAdminTab() {
  const { data: achievements, isLoading } = useGetAllAchievements();
  const { mutateAsync: createAchievement, isPending } = useCreateAchievement();

  const [form, setForm] = useState({
    title: "",
    description: "",
    requiredPoints: "100",
    icon: "🏆",
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      toast.error("Preencha o título e a descrição.");
      return;
    }
    try {
      await createAchievement({
        title: form.title.trim(),
        description: form.description.trim(),
        requiredPoints: BigInt(Number.parseInt(form.requiredPoints) || 100),
        icon: form.icon || "🏆",
      });
      toast.success("✅ Conquista criada!");
      setForm({
        title: "",
        description: "",
        requiredPoints: "100",
        icon: "🏆",
      });
    } catch (err) {
      toast.error("Erro ao criar conquista.");
      console.error(err);
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Card className="border border-border">
        <CardHeader>
          <CardTitle className="font-display text-lg flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Nova Conquista
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="flex flex-col gap-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor="ach-icon">Ícone (emoji)</Label>
                <Input
                  id="ach-icon"
                  value={form.icon}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, icon: e.target.value }))
                  }
                  placeholder="🏆"
                  className="h-11 text-2xl text-center"
                  data-ocid="admin.achievement.icon.input"
                />
              </div>
              <div className="col-span-2 flex flex-col gap-2">
                <Label htmlFor="ach-title">Título</Label>
                <Input
                  id="ach-title"
                  value={form.title}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="Nome da conquista"
                  className="h-11"
                  data-ocid="admin.achievement.title.input"
                />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="ach-desc">Descrição</Label>
              <Textarea
                id="ach-desc"
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, description: e.target.value }))
                }
                placeholder="Critério para desbloquear..."
                rows={2}
                data-ocid="admin.achievement.description.textarea"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="ach-pts">Pontos Necessários</Label>
              <Input
                id="ach-pts"
                type="number"
                min="1"
                value={form.requiredPoints}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    requiredPoints: e.target.value,
                  }))
                }
                className="h-11"
                data-ocid="admin.achievement.points.input"
              />
            </div>
            <Button
              type="submit"
              disabled={isPending}
              className="h-11 rounded-xl font-semibold"
              data-ocid="admin.achievement.submit_button"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Criando...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 mr-2" />
                  Criar Conquista
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3">
        <h3 className="font-display font-bold text-base text-foreground">
          Conquistas Cadastradas
        </h3>
        {isLoading ? (
          <div
            className="flex flex-col gap-2"
            data-ocid="admin.achievements.loading_state"
          >
            {Array.from({ length: 4 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholder
              <Skeleton key={i} className="h-12 rounded-xl" />
            ))}
          </div>
        ) : !achievements || achievements.length === 0 ? (
          <div
            className="text-center py-8 text-muted-foreground"
            data-ocid="admin.achievements.empty_state"
          >
            <Trophy className="w-10 h-10 mx-auto mb-2 opacity-25" />
            <p className="text-sm">Nenhuma conquista cadastrada.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2 max-h-[400px] overflow-y-auto pr-1">
            {achievements.map((ach, idx) => (
              <div
                key={String(ach.id)}
                className="flex items-center gap-3 p-3 rounded-xl bg-muted/40"
                data-ocid={`admin.achievements.item.${idx + 1}`}
              >
                <div className="text-2xl w-9 h-9 flex items-center justify-center rounded-lg bg-amber-custom/10 shrink-0">
                  {ach.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-foreground">
                    {ach.title}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {formatPoints(ach.requiredPoints)} pts necessários
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Admin Page ───────────────────────────────────────────────────────────

export default function AdminPage() {
  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();

  if (adminLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <ShieldAlert className="w-16 h-16 text-destructive mb-4 opacity-70" />
        <h2 className="font-display text-2xl font-bold text-foreground mb-2">
          Acesso Negado
        </h2>
        <p className="text-muted-foreground">
          Você não tem permissão para acessar o painel de administração.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
          Painel Admin ⚙️
        </h1>
        <p className="text-muted-foreground">
          Gerencie alunos, atividades, recompensas e conquistas.
        </p>
      </motion.div>

      <Tabs defaultValue="students" className="w-full">
        <TabsList className="h-11 rounded-xl" data-ocid="admin.tabs.list">
          <TabsTrigger
            value="students"
            className="rounded-lg gap-2 h-9"
            data-ocid="admin.students.tab"
          >
            <Users className="w-4 h-4" />
            Alunos
          </TabsTrigger>
          <TabsTrigger
            value="activities"
            className="rounded-lg gap-2 h-9"
            data-ocid="admin.activities.tab"
          >
            <BookOpen className="w-4 h-4" />
            Atividades
          </TabsTrigger>
          <TabsTrigger
            value="rewards"
            className="rounded-lg gap-2 h-9"
            data-ocid="admin.rewards.tab"
          >
            <Gift className="w-4 h-4" />
            Recompensas
          </TabsTrigger>
          <TabsTrigger
            value="achievements"
            className="rounded-lg gap-2 h-9"
            data-ocid="admin.achievements.tab"
          >
            <Trophy className="w-4 h-4" />
            Conquistas
          </TabsTrigger>
        </TabsList>

        <TabsContent value="students" className="mt-6">
          <StudentsTab />
        </TabsContent>
        <TabsContent value="activities" className="mt-6">
          <ActivitiesTab />
        </TabsContent>
        <TabsContent value="rewards" className="mt-6">
          <RewardsAdminTab />
        </TabsContent>
        <TabsContent value="achievements" className="mt-6">
          <AchievementsAdminTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
