import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Award, BarChart3, Medal, Trophy } from "lucide-react";
import { motion } from "motion/react";
import type { StudentProfile } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetCallerUserProfile, useGetRanking } from "../hooks/useQueries";
import { formatPoints } from "../lib/sampleData";

function getMedalIcon(position: number) {
  if (position === 1) return <Trophy className="w-5 h-5 text-amber-custom" />;
  if (position === 2)
    return <Medal className="w-5 h-5 text-muted-foreground" />;
  if (position === 3) return <Award className="w-5 h-5 text-amber-custom/70" />;
  return (
    <span className="text-sm font-bold text-muted-foreground w-5 text-center">
      {position}
    </span>
  );
}

function getMedalColor(position: number): string {
  if (position === 1) return "bg-amber-custom/10 border-amber-custom/30";
  if (position === 2) return "bg-muted/50 border-muted-foreground/20";
  if (position === 3) return "bg-amber-custom/5 border-amber-custom/15";
  return "bg-card border-border";
}

// Sample fallback ranking data
const SAMPLE_RANKING: StudentProfile[] = [
  {
    id: { toString: () => "sample-1", toText: () => "sample-1" } as never,
    name: "Ana Carolina Ferreira",
    email: "ana@uni.edu.br",
    course: "Psicologia",
    university: "USP",
    points: BigInt(2840),
    balanceCents: BigInt(2840),
    completedActivities: [],
  },
  {
    id: { toString: () => "sample-2", toText: () => "sample-2" } as never,
    name: "Ricardo Santos",
    email: "rica@uni.edu.br",
    course: "Engenharia",
    university: "UNICAMP",
    points: BigInt(2150),
    balanceCents: BigInt(2150),
    completedActivities: [],
  },
  {
    id: { toString: () => "sample-3", toText: () => "sample-3" } as never,
    name: "Beatriz Lima",
    email: "bea@uni.edu.br",
    course: "Direito",
    university: "PUC-SP",
    points: BigInt(1900),
    balanceCents: BigInt(1900),
    completedActivities: [],
  },
  {
    id: { toString: () => "sample-4", toText: () => "sample-4" } as never,
    name: "Thiago Oliveira",
    email: "thia@uni.edu.br",
    course: "Medicina",
    university: "UNIFESP",
    points: BigInt(1620),
    balanceCents: BigInt(1620),
    completedActivities: [],
  },
  {
    id: { toString: () => "sample-5", toText: () => "sample-5" } as never,
    name: "Camila Souza",
    email: "cami@uni.edu.br",
    course: "Arquitetura",
    university: "FAUUSP",
    points: BigInt(1340),
    balanceCents: BigInt(1340),
    completedActivities: [],
  },
];

export default function RankingPage() {
  const { data: ranking, isLoading } = useGetRanking();
  const { data: profile } = useGetCallerUserProfile();
  const { identity } = useInternetIdentity();

  const displayRanking =
    ranking && ranking.length > 0 ? ranking : SAMPLE_RANKING;
  const top10 = displayRanking.slice(0, 10);

  const currentUserPrincipal = identity?.getPrincipal().toString();
  const userPosition =
    top10.findIndex((s) => s.id.toString() === currentUserPrincipal) + 1;
  const userInTop10 = userPosition > 0;

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  return (
    <div className="flex flex-col gap-8 max-w-3xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
          Ranking 🏅
        </h1>
        <p className="text-muted-foreground">
          Os alunos mais dedicados da plataforma. Você está no top 10?
        </p>
      </div>

      {/* User's own position if not in top 10 */}
      {!isLoading && !userInTop10 && profile && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-primary/5 border border-primary/20 rounded-2xl p-4 flex items-center gap-4"
        >
          <div className="text-sm font-medium text-primary">
            Sua posição atual
          </div>
          <div className="ml-auto flex items-center gap-3">
            <Avatar className="h-9 w-9">
              <AvatarFallback className="bg-primary/15 text-primary text-sm font-bold">
                {getInitials(profile.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="text-sm font-semibold">{profile.name}</div>
              <div className="text-xs text-muted-foreground">
                {formatPoints(profile.points)} pts
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Top 3 Podium */}
      {!isLoading && top10.length >= 3 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-3 items-end"
        >
          {/* 2nd place */}
          <div className="flex flex-col items-center gap-2 pt-8">
            <Avatar className="h-14 w-14 border-4 border-muted-foreground/30">
              <AvatarFallback className="bg-muted text-muted-foreground font-bold">
                {getInitials(top10[1]?.name ?? "?")}
              </AvatarFallback>
            </Avatar>
            <div className="text-center">
              <div className="text-xs font-bold text-foreground line-clamp-1">
                {top10[1]?.name?.split(" ")[0]}
              </div>
              <div className="text-xs text-muted-foreground">
                {formatPoints(top10[1]?.points ?? BigInt(0))} pts
              </div>
            </div>
            <div className="w-full bg-muted-foreground/20 text-muted-foreground rounded-t-lg flex items-center justify-center py-4 font-display font-bold text-xl">
              🥈
            </div>
          </div>
          {/* 1st place */}
          <div className="flex flex-col items-center gap-2">
            <div className="text-2xl animate-float">👑</div>
            <Avatar className="h-16 w-16 border-4 border-amber-custom/50">
              <AvatarFallback className="bg-amber-custom/15 text-amber-custom font-bold text-lg">
                {getInitials(top10[0]?.name ?? "?")}
              </AvatarFallback>
            </Avatar>
            <div className="text-center">
              <div className="text-sm font-bold text-foreground line-clamp-1">
                {top10[0]?.name?.split(" ")[0]}
              </div>
              <div className="text-xs text-muted-foreground">
                {formatPoints(top10[0]?.points ?? BigInt(0))} pts
              </div>
            </div>
            <div className="w-full bg-amber-custom/20 text-amber-custom rounded-t-lg flex items-center justify-center py-6 font-display font-bold text-2xl">
              🥇
            </div>
          </div>
          {/* 3rd place */}
          <div className="flex flex-col items-center gap-2 pt-10">
            <Avatar className="h-12 w-12 border-4 border-amber-custom/15">
              <AvatarFallback className="bg-muted text-muted-foreground font-bold text-sm">
                {getInitials(top10[2]?.name ?? "?")}
              </AvatarFallback>
            </Avatar>
            <div className="text-center">
              <div className="text-xs font-bold text-foreground line-clamp-1">
                {top10[2]?.name?.split(" ")[0]}
              </div>
              <div className="text-xs text-muted-foreground">
                {formatPoints(top10[2]?.points ?? BigInt(0))} pts
              </div>
            </div>
            <div className="w-full bg-amber-custom/10 text-amber-custom/70 rounded-t-lg flex items-center justify-center py-3 font-display font-bold text-lg">
              🥉
            </div>
          </div>
        </motion.div>
      )}

      {/* Full List */}
      <Card className="border border-border">
        <CardHeader>
          <CardTitle className="font-display text-xl flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            Top 10 Alunos
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div
              className="flex flex-col gap-3"
              data-ocid="ranking.loading_state"
            >
              {Array.from({ length: 5 }).map((_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholder
                <Skeleton key={i} className="h-16 rounded-xl" />
              ))}
            </div>
          ) : top10.length === 0 ? (
            <div
              className="text-center py-10 text-muted-foreground"
              data-ocid="ranking.empty_state"
            >
              <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-25" />
              <p>Nenhum aluno no ranking ainda.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {top10.map((student, idx) => {
                const position = idx + 1;
                const isCurrentUser =
                  currentUserPrincipal &&
                  student.id.toString() === currentUserPrincipal;

                return (
                  <motion.div
                    key={student.id.toString()}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.06 }}
                    className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${getMedalColor(
                      position,
                    )} ${isCurrentUser ? "ring-2 ring-primary/40" : ""}`}
                    data-ocid={`ranking.item.${position}`}
                  >
                    {/* Position */}
                    <div className="w-7 h-7 flex items-center justify-center shrink-0">
                      {getMedalIcon(position)}
                    </div>

                    {/* Avatar */}
                    <Avatar className="h-10 w-10 shrink-0">
                      <AvatarFallback
                        className={`font-bold text-sm ${
                          isCurrentUser
                            ? "bg-primary/15 text-primary"
                            : "bg-secondary text-secondary-foreground"
                        }`}
                      >
                        {getInitials(student.name)}
                      </AvatarFallback>
                    </Avatar>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-foreground truncate">
                          {student.name}
                        </span>
                        {isCurrentUser && (
                          <Badge className="bg-primary/10 text-primary border-0 text-xs shrink-0">
                            Você
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {student.course} — {student.university}
                      </div>
                    </div>

                    {/* Points */}
                    <div className="text-right shrink-0">
                      <div className="font-display font-bold text-foreground">
                        {formatPoints(student.points)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        pontos
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
