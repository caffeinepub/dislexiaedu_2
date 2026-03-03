import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Lock, Trophy, Zap } from "lucide-react";
import { motion } from "motion/react";
import {
  useGetAllAchievements,
  useGetCallerUserProfile,
  useGetUnlockedAchievements,
} from "../hooks/useQueries";
import { SAMPLE_ACHIEVEMENTS, formatPoints } from "../lib/sampleData";

export default function AchievementsPage() {
  const { data: allAchievements, isLoading: achievementsLoading } =
    useGetAllAchievements();
  const { data: unlocked, isLoading: unlockedLoading } =
    useGetUnlockedAchievements();
  const { data: profile } = useGetCallerUserProfile();

  const displayAchievements =
    allAchievements && allAchievements.length > 0
      ? allAchievements
      : SAMPLE_ACHIEVEMENTS;

  const unlockedIds = new Set(unlocked?.map((a) => String(a.id)) ?? []);
  const userPoints = profile?.points ?? BigInt(0);
  const isLoading = achievementsLoading || unlockedLoading;

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
          Conquistas 🏆
        </h1>
        <p className="text-muted-foreground">
          Desbloqueie conquistas completando atividades e acumulando pontos.
        </p>
      </div>

      {/* Progress Summary */}
      {!isLoading && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-primary/8 to-amber-custom/8 border border-border rounded-2xl p-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-custom/15 flex items-center justify-center">
                <Trophy className="w-6 h-6 text-amber-custom" />
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-foreground">
                  {unlockedIds.size} / {displayAchievements.length}
                </div>
                <div className="text-sm text-muted-foreground">
                  Conquistas Desbloqueadas
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-foreground">
                {formatPoints(userPoints)} pontos
              </span>
            </div>
          </div>
          <Progress
            value={
              displayAchievements.length > 0
                ? (unlockedIds.size / displayAchievements.length) * 100
                : 0
            }
            className="h-3 rounded-full"
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-2">
            <span>0</span>
            <span>{displayAchievements.length} conquistas</span>
          </div>
        </motion.div>
      )}

      {/* Achievements Grid */}
      {isLoading ? (
        <div
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"
          data-ocid="achievements.loading_state"
        >
          {Array.from({ length: 6 }).map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholder
            <Card key={i} className="border border-border">
              <CardContent className="p-6 flex flex-col gap-3">
                <Skeleton className="w-16 h-16 rounded-2xl mx-auto" />
                <Skeleton className="w-3/4 h-6 mx-auto" />
                <Skeleton className="w-full h-12" />
                <Skeleton className="w-full h-3 rounded-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : displayAchievements.length === 0 ? (
        <div
          className="text-center py-16 text-muted-foreground"
          data-ocid="achievements.empty_state"
        >
          <Trophy className="w-16 h-16 mx-auto mb-4 opacity-25" />
          <p className="text-lg font-medium">Nenhuma conquista cadastrada.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayAchievements
            .slice()
            .sort((a, b) => Number(a.requiredPoints) - Number(b.requiredPoints))
            .map((achievement, idx) => {
              const isUnlocked = unlockedIds.has(String(achievement.id));
              const progress = Math.min(
                100,
                (Number(userPoints) / Number(achievement.requiredPoints)) * 100,
              );

              return (
                <motion.div
                  key={String(achievement.id)}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.07 }}
                  data-ocid={`achievements.item.${idx + 1}`}
                >
                  <Card
                    className={`border h-full transition-all duration-300 ${
                      isUnlocked
                        ? "border-amber-custom/40 bg-gradient-to-br from-amber-light to-card shadow-glow-amber"
                        : "border-border bg-card opacity-75"
                    }`}
                  >
                    <CardContent className="p-6 flex flex-col items-center text-center gap-4">
                      {/* Icon */}
                      <div
                        className={`relative w-16 h-16 rounded-2xl flex items-center justify-center text-3xl transition-all ${
                          isUnlocked
                            ? "bg-amber-custom/15 shadow-lg"
                            : "bg-muted/50 grayscale"
                        }`}
                      >
                        {achievement.icon}
                        {isUnlocked && (
                          <div className="absolute -top-1 -right-1 w-5 h-5 bg-success rounded-full flex items-center justify-center">
                            <span className="text-success-foreground text-xs font-bold">
                              ✓
                            </span>
                          </div>
                        )}
                        {!isUnlocked && (
                          <div className="absolute -top-1 -right-1 w-5 h-5 bg-muted-foreground/40 rounded-full flex items-center justify-center">
                            <Lock className="w-2.5 h-2.5 text-muted" />
                          </div>
                        )}
                      </div>

                      {/* Text */}
                      <div>
                        <h3
                          className={`font-display text-lg font-bold mb-1 ${
                            isUnlocked
                              ? "text-foreground"
                              : "text-muted-foreground"
                          }`}
                        >
                          {achievement.title}
                        </h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {achievement.description}
                        </p>
                      </div>

                      {/* Badge / Progress */}
                      {isUnlocked ? (
                        <Badge className="bg-amber-custom/15 text-amber-custom border-0 font-bold px-3 py-1">
                          🏆 Desbloqueada!
                        </Badge>
                      ) : (
                        <div className="w-full flex flex-col gap-1.5">
                          <Progress
                            value={progress}
                            className="h-2.5 rounded-full"
                          />
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>{formatPoints(userPoints)} pts</span>
                            <span>
                              {formatPoints(achievement.requiredPoints)} pts
                            </span>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
        </div>
      )}
    </div>
  );
}
