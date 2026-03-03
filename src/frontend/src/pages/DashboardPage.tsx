import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Coins,
  Gift,
  Loader2,
  TrendingUp,
  Trophy,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { ActivityType } from "../backend.d";
import {
  useConvertPointsToBalance,
  useGetCallerUserProfile,
  useGetUnlockedAchievements,
} from "../hooks/useQueries";
import {
  formatCurrency,
  formatPoints,
  getActivityTypeIcon,
} from "../lib/sampleData";

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
  index,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ElementType;
  color: string;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <Card className="border border-border card-elevated">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className={`p-3 rounded-xl ${color}`}>
              <Icon className="w-6 h-6" />
            </div>
          </div>
          <div className="font-display text-3xl font-bold text-foreground mb-1">
            {value}
          </div>
          <div className="font-semibold text-sm text-foreground mb-0.5">
            {title}
          </div>
          <div className="text-xs text-muted-foreground">{subtitle}</div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function DashboardPage() {
  const { data: profile, isLoading: profileLoading } =
    useGetCallerUserProfile();
  const { data: unlockedAchievements, isLoading: achievementsLoading } =
    useGetUnlockedAchievements();
  const { mutateAsync: convertPoints, isPending: converting } =
    useConvertPointsToBalance();

  const [convertAmount, setConvertAmount] = useState("");
  const [convertError, setConvertError] = useState("");

  const handleConvert = async () => {
    const amt = Number.parseInt(convertAmount, 10);
    if (Number.isNaN(amt) || amt <= 0) {
      setConvertError("Insira um número de pontos válido");
      return;
    }
    if (profile && BigInt(amt) > profile.points) {
      setConvertError("Pontos insuficientes");
      return;
    }
    if (amt < 100) {
      setConvertError("Mínimo de 100 pontos para converter");
      return;
    }
    setConvertError("");
    try {
      await convertPoints(BigInt(amt));
      const reais = formatCurrency(BigInt(amt));
      toast.success(
        `🎉 ${formatPoints(BigInt(amt))} pontos convertidos em ${reais}!`,
      );
      setConvertAmount("");
    } catch (err) {
      toast.error("Erro ao converter pontos. Tente novamente.");
      console.error(err);
    }
  };

  const completedActivitiesCount = profile?.completedActivities?.length ?? 0;
  const recentActivities =
    profile?.completedActivities?.slice(-3).reverse() ?? [];

  return (
    <div className="flex flex-col gap-8 max-w-5xl mx-auto">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground">
            {profileLoading ? (
              <Skeleton className="w-52 h-10" />
            ) : (
              <>Olá, {profile?.name?.split(" ")[0] ?? "Aluno"} 👋</>
            )}
          </h1>
          <p className="text-muted-foreground mt-1">
            {profile?.course && profile?.university
              ? `${profile.course} — ${profile.university}`
              : "Bem-vindo ao DislexiaEdu"}
          </p>
        </div>
        <div className="flex gap-3">
          <Button
            asChild
            variant="outline"
            className="rounded-xl"
            data-ocid="dashboard.activities.button"
          >
            <Link to="/activities">
              <BookOpen className="w-4 h-4 mr-2" />
              Atividades
            </Link>
          </Button>
          <Button
            asChild
            className="rounded-xl"
            data-ocid="dashboard.rewards.primary_button"
          >
            <Link to="/rewards">
              <Gift className="w-4 h-4 mr-2" />
              Recompensas
            </Link>
          </Button>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {profileLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholder
            <Card key={i} className="border border-border">
              <CardContent className="p-6">
                <Skeleton className="w-12 h-12 rounded-xl mb-4" />
                <Skeleton className="w-24 h-8 mb-2" />
                <Skeleton className="w-32 h-4" />
              </CardContent>
            </Card>
          ))
        ) : (
          <>
            <StatCard
              title="Pontos Acumulados"
              value={formatPoints(profile?.points ?? BigInt(0))}
              subtitle="100 pts = R$ 1,00"
              icon={Zap}
              color="bg-primary/10 text-primary"
              index={0}
            />
            <StatCard
              title="Saldo Disponível"
              value={formatCurrency(profile?.balanceCents ?? BigInt(0))}
              subtitle="Pronto para resgatar"
              icon={Coins}
              color="bg-amber-custom/10 text-amber-custom"
              index={1}
            />
            <StatCard
              title="Atividades Feitas"
              value={String(completedActivitiesCount)}
              subtitle="Continue assim!"
              icon={BookOpen}
              color="bg-success/10 text-success"
              index={2}
            />
            <StatCard
              title="Conquistas"
              value={String(unlockedAchievements?.length ?? 0)}
              subtitle="Desbloqueadas"
              icon={Trophy}
              color="bg-coral/10 text-coral"
              index={3}
            />
          </>
        )}
      </div>

      {/* Convert Points */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="border border-border bg-gradient-to-r from-primary/5 to-accent/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-display text-xl">
              <TrendingUp className="w-5 h-5 text-primary" />
              Converter Pontos em Saldo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <Label
                  htmlFor="convert-input"
                  className="text-sm font-medium mb-2 block"
                >
                  Quantos pontos deseja converter? (mínimo: 100)
                </Label>
                <Input
                  id="convert-input"
                  type="number"
                  min="100"
                  step="100"
                  placeholder="Ex: 500 pontos = R$ 5,00"
                  value={convertAmount}
                  onChange={(e) => {
                    setConvertAmount(e.target.value);
                    if (convertError) setConvertError("");
                  }}
                  className="h-12 text-base"
                  data-ocid="dashboard.convert.input"
                />
                {convertError && (
                  <p
                    className="text-sm text-destructive mt-1"
                    data-ocid="dashboard.convert.error_state"
                  >
                    {convertError}
                  </p>
                )}
                {convertAmount &&
                  !convertError &&
                  Number.parseInt(convertAmount) >= 100 && (
                    <p className="text-sm text-success mt-1">
                      = {formatCurrency(BigInt(Number.parseInt(convertAmount)))}{" "}
                      no saldo
                    </p>
                  )}
              </div>
              <div className="flex items-end">
                <Button
                  onClick={handleConvert}
                  disabled={converting || !convertAmount}
                  className="h-12 px-6 font-semibold rounded-xl whitespace-nowrap"
                  data-ocid="dashboard.convert.primary_button"
                >
                  {converting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Convertendo...
                    </>
                  ) : (
                    <>
                      <Coins className="w-4 h-4 mr-2" />
                      Converter
                    </>
                  )}
                </Button>
              </div>
            </div>
            {profile && (
              <p className="text-xs text-muted-foreground mt-3">
                Você tem{" "}
                <strong className="text-foreground">
                  {formatPoints(profile.points)} pontos
                </strong>{" "}
                disponíveis para converter.
              </p>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Recent Activities */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="border border-border h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="font-display text-xl flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                Atividades Recentes
              </CardTitle>
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="text-primary"
                data-ocid="dashboard.activities.link"
              >
                <Link to="/activities">
                  Ver mais
                  <ArrowRight className="w-3 h-3 ml-1" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {profileLoading ? (
                <div className="flex flex-col gap-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholder
                    <Skeleton key={i} className="h-14 rounded-xl" />
                  ))}
                </div>
              ) : recentActivities.length === 0 ? (
                <div
                  className="text-center py-8 text-muted-foreground"
                  data-ocid="dashboard.activities.empty_state"
                >
                  <BookOpen className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p>Nenhuma atividade concluída ainda.</p>
                  <Button
                    asChild
                    size="sm"
                    className="mt-3 rounded-xl"
                    data-ocid="dashboard.start-activities.button"
                  >
                    <Link to="/activities">Começar agora</Link>
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {recentActivities.map((activity, idx) => {
                    const activityTypeValues = Object.values(ActivityType);
                    const typeIcon = getActivityTypeIcon(
                      activityTypeValues[
                        Number(activity.activityId) % activityTypeValues.length
                      ] as ActivityType,
                    );
                    return (
                      <div
                        key={`${String(activity.activityId)}-${idx}`}
                        className="flex items-center gap-3 p-3 rounded-xl bg-muted/40"
                        data-ocid={`dashboard.activity.item.${idx + 1}`}
                      >
                        <div className="text-2xl w-10 h-10 flex items-center justify-center rounded-lg bg-primary/10">
                          {typeIcon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-foreground">
                            Atividade #{String(activity.activityId)}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {new Date(
                              Number(activity.completionDate) / 1_000_000,
                            ).toLocaleDateString("pt-BR")}
                          </div>
                        </div>
                        <Badge className="bg-primary/10 text-primary border-0 shrink-0">
                          +{formatPoints(activity.pointsEarned)} pts
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Achievements Preview */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="border border-border h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <CardTitle className="font-display text-xl flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-custom" />
                Minhas Conquistas
              </CardTitle>
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="text-primary"
                data-ocid="dashboard.achievements.link"
              >
                <Link to="/achievements">
                  Ver todas
                  <ArrowRight className="w-3 h-3 ml-1" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {achievementsLoading ? (
                <div className="grid grid-cols-3 gap-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholder
                    <Skeleton key={i} className="h-20 rounded-xl" />
                  ))}
                </div>
              ) : (unlockedAchievements?.length ?? 0) === 0 ? (
                <div
                  className="text-center py-8 text-muted-foreground"
                  data-ocid="dashboard.achievements.empty_state"
                >
                  <Trophy className="w-10 h-10 mx-auto mb-2 opacity-30" />
                  <p>Complete atividades para desbloquear conquistas.</p>
                  <Button
                    asChild
                    size="sm"
                    className="mt-3 rounded-xl"
                    data-ocid="dashboard.start-achievements.button"
                  >
                    <Link to="/achievements">Ver conquistas</Link>
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  {unlockedAchievements?.slice(0, 6).map((ach, idx) => (
                    <div
                      key={String(ach.id)}
                      className="flex flex-col items-center text-center p-3 rounded-xl bg-amber-light border border-amber-custom/20"
                      data-ocid={`dashboard.achievement.item.${idx + 1}`}
                    >
                      <div className="text-2xl mb-1">{ach.icon}</div>
                      <div className="text-xs font-medium text-foreground leading-tight">
                        {ach.title}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Quick Access */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <Card className="border border-border">
          <CardHeader>
            <CardTitle className="font-display text-xl flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-custom" />
              Acesso Rápido
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                {
                  icon: BookOpen,
                  label: "Atividades",
                  href: "/activities" as const,
                  color: "bg-primary/10 hover:bg-primary/20 text-primary",
                  ocid: "dashboard.quickaccess.activities.button",
                },
                {
                  icon: Gift,
                  label: "Recompensas",
                  href: "/rewards" as const,
                  color:
                    "bg-amber-custom/10 hover:bg-amber-custom/20 text-amber-custom",
                  ocid: "dashboard.quickaccess.rewards.button",
                },
                {
                  icon: Trophy,
                  label: "Conquistas",
                  href: "/achievements" as const,
                  color: "bg-coral/10 hover:bg-coral/20 text-coral",
                  ocid: "dashboard.quickaccess.achievements.button",
                },
                {
                  icon: BarChart3,
                  label: "Ranking",
                  href: "/ranking" as const,
                  color: "bg-success/10 hover:bg-success/20 text-success",
                  ocid: "dashboard.quickaccess.ranking.button",
                },
              ].map(({ icon: Icon, label, href, color, ocid }) => (
                <Link
                  key={href}
                  to={href}
                  className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl transition-colors ${color}`}
                  data-ocid={ocid}
                >
                  <Icon className="w-7 h-7" />
                  <span className="text-sm font-semibold">{label}</span>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
