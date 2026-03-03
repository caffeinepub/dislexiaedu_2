import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { BookOpen, CheckCircle2, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { type Activity, ActivityType, DifficultyLevel } from "../backend.d";
import {
  useCompleteActivity,
  useGetActiveActivities,
  useGetCallerUserProfile,
} from "../hooks/useQueries";
import {
  SAMPLE_ACTIVITIES,
  formatPoints,
  getActivityTypeIcon,
  getActivityTypeLabel,
  getDifficultyColor,
  getDifficultyLabel,
} from "../lib/sampleData";

type FilterType = "all" | ActivityType;
type FilterDiff = "all" | DifficultyLevel;

function ActivityCard({
  activity,
  isCompleted,
  onComplete,
  isCompleting,
  index,
}: {
  activity: Activity;
  isCompleted: boolean;
  onComplete: () => void;
  isCompleting: boolean;
  index: number;
}) {
  const typeIcon = getActivityTypeIcon(activity.activityType);
  const difficultyClass = getDifficultyColor(activity.difficulty);
  const typeLabel = getActivityTypeLabel(activity.activityType);
  const diffLabel = getDifficultyLabel(activity.difficulty);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
      data-ocid={`activities.item.${index + 1}`}
    >
      <Card
        className={`border border-border h-full flex flex-col transition-all duration-300 ${
          isCompleted ? "opacity-70 bg-muted/30" : "card-hover bg-card"
        }`}
      >
        <CardContent className="p-6 flex flex-col gap-4 h-full">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="text-4xl w-14 h-14 flex items-center justify-center rounded-2xl bg-primary/8 shrink-0">
              {typeIcon}
            </div>
            <div className="flex flex-col gap-1 items-end">
              <Badge variant="secondary" className="text-xs font-semibold">
                {typeLabel}
              </Badge>
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded-full ${difficultyClass}`}
              >
                {diffLabel}
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1">
            <h3 className="font-display text-lg font-bold text-card-foreground mb-2 leading-snug">
              {activity.title}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {activity.description}
            </p>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between pt-3 border-t border-border/50 gap-3">
            <Badge className="bg-primary/10 text-primary border-0 font-bold text-sm py-1 px-3">
              +{formatPoints(activity.rewardPoints)} pts
            </Badge>
            {isCompleted ? (
              <div
                className="flex items-center gap-1.5 text-success text-sm font-medium"
                data-ocid={`activities.completed.item.${index + 1}`}
              >
                <CheckCircle2 className="w-4 h-4" />
                Concluída
              </div>
            ) : (
              <Button
                size="sm"
                onClick={onComplete}
                disabled={isCompleting}
                className="rounded-xl font-semibold"
                data-ocid={`activities.complete.button.${index + 1}`}
              >
                {isCompleting ? (
                  <>
                    <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />
                    Completando...
                  </>
                ) : (
                  "Completar ✓"
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function ActivitiesPage() {
  const { data: activities, isLoading } = useGetActiveActivities();
  const { data: profile } = useGetCallerUserProfile();
  const { mutateAsync: completeActivity, isPending: completing } =
    useCompleteActivity();

  const [typeFilter, setTypeFilter] = useState<FilterType>("all");
  const [diffFilter, setDiffFilter] = useState<FilterDiff>("all");
  const [completingId, setCompletingId] = useState<bigint | null>(null);

  const displayActivities =
    activities && activities.length > 0 ? activities : SAMPLE_ACTIVITIES;

  const completedIds = new Set(
    profile?.completedActivities?.map((a) => String(a.activityId)) ?? [],
  );

  const filtered = displayActivities.filter((a) => {
    const typeMatch = typeFilter === "all" || a.activityType === typeFilter;
    const diffMatch = diffFilter === "all" || a.difficulty === diffFilter;
    return typeMatch && diffMatch;
  });

  const handleComplete = async (activity: Activity) => {
    setCompletingId(activity.id);
    try {
      await completeActivity(activity.id);
      toast.success(
        `🎉 Atividade concluída! +${formatPoints(activity.rewardPoints)} pontos ganhos!`,
        { duration: 4000 },
      );
    } catch (err) {
      toast.error("Erro ao completar atividade. Tente novamente.");
      console.error(err);
    } finally {
      setCompletingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
          Atividades 📚
        </h1>
        <p className="text-muted-foreground">
          Complete atividades adaptadas e acumule pontos para recompensas.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Type filter */}
        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-foreground">Tipo</span>
          <ToggleGroup
            type="single"
            value={typeFilter}
            onValueChange={(v) => setTypeFilter((v || "all") as FilterType)}
            className="flex flex-wrap gap-2"
            data-ocid="activities.type.toggle"
          >
            <ToggleGroupItem
              value="all"
              className="rounded-full h-9 px-4 text-sm font-medium"
              data-ocid="activities.type.all.tab"
            >
              Todos
            </ToggleGroupItem>
            {Object.values(ActivityType).map((type) => (
              <ToggleGroupItem
                key={type}
                value={type}
                className="rounded-full h-9 px-4 text-sm font-medium gap-1.5"
                data-ocid={`activities.type.${type}.tab`}
              >
                {getActivityTypeIcon(type)} {getActivityTypeLabel(type)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        {/* Difficulty filter */}
        <div className="flex flex-col gap-2 sm:ml-auto">
          <span className="text-sm font-medium text-foreground">
            Dificuldade
          </span>
          <ToggleGroup
            type="single"
            value={diffFilter}
            onValueChange={(v) => setDiffFilter((v || "all") as FilterDiff)}
            className="flex flex-wrap gap-2"
            data-ocid="activities.difficulty.toggle"
          >
            <ToggleGroupItem
              value="all"
              className="rounded-full h-9 px-4 text-sm font-medium"
              data-ocid="activities.difficulty.all.tab"
            >
              Todas
            </ToggleGroupItem>
            {Object.values(DifficultyLevel).map((diff) => (
              <ToggleGroupItem
                key={diff}
                value={diff}
                className="rounded-full h-9 px-4 text-sm font-medium"
                data-ocid={`activities.difficulty.${diff}.tab`}
              >
                {getDifficultyLabel(diff)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>

      {/* Activity count */}
      <div className="text-sm text-muted-foreground">
        {isLoading ? (
          <Skeleton className="w-32 h-4" />
        ) : (
          <span>
            {filtered.length} atividade{filtered.length !== 1 ? "s" : ""}{" "}
            encontrada
            {filtered.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Activity Grid */}
      {isLoading ? (
        <div
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
          data-ocid="activities.loading_state"
        >
          {Array.from({ length: 6 }).map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholder
            <Card key={i} className="border border-border">
              <CardContent className="p-6 flex flex-col gap-4">
                <div className="flex items-start justify-between">
                  <Skeleton className="w-14 h-14 rounded-2xl" />
                  <div className="flex flex-col gap-2 items-end">
                    <Skeleton className="w-16 h-5" />
                    <Skeleton className="w-12 h-5" />
                  </div>
                </div>
                <Skeleton className="w-3/4 h-6" />
                <Skeleton className="w-full h-16" />
                <div className="flex justify-between pt-3 border-t border-border/50">
                  <Skeleton className="w-20 h-7" />
                  <Skeleton className="w-24 h-9 rounded-xl" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="text-center py-16 text-muted-foreground"
          data-ocid="activities.empty_state"
        >
          <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-25" />
          <p className="text-lg font-medium mb-2">
            Nenhuma atividade encontrada
          </p>
          <p className="text-sm">
            Tente outro filtro para ver mais atividades.
          </p>
          <Button
            variant="outline"
            className="mt-4 rounded-xl"
            onClick={() => {
              setTypeFilter("all");
              setDiffFilter("all");
            }}
            data-ocid="activities.clear-filter.button"
          >
            Limpar filtros
          </Button>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((activity, idx) => (
              <ActivityCard
                key={String(activity.id)}
                activity={activity}
                isCompleted={completedIds.has(String(activity.id))}
                onComplete={() => handleComplete(activity)}
                isCompleting={completing && completingId === activity.id}
                index={idx}
              />
            ))}
          </div>
        </AnimatePresence>
      )}
    </div>
  );
}
