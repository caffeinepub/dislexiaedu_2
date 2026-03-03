import {
  type Achievement,
  type Activity,
  ActivityType,
  DifficultyLevel,
} from "../backend.d";

export const SAMPLE_ACTIVITIES: Activity[] = [
  {
    id: BigInt(1),
    title: "Leitura com Apoio Visual",
    activityType: ActivityType.reading,
    difficulty: DifficultyLevel.easy,
    rewardPoints: BigInt(50),
    description:
      "Leia um trecho curto com ilustrações e responda 3 perguntas de compreensão. As imagens ajudam a fixar o contexto do texto.",
    isActive: true,
  },
  {
    id: BigInt(2),
    title: "Jogo de Memória de Palavras",
    activityType: ActivityType.memory,
    difficulty: DifficultyLevel.medium,
    rewardPoints: BigInt(80),
    description:
      "Relacione pares de palavras com seus significados em um jogo de memória adaptado. Melhora o vocabulário de forma lúdica.",
    isActive: true,
  },
  {
    id: BigInt(3),
    title: "Escrita Livre Guiada",
    activityType: ActivityType.writing,
    difficulty: DifficultyLevel.medium,
    rewardPoints: BigInt(100),
    description:
      "Escreva um parágrafo com auxílio de sugestões de palavras. Sem avaliação ortográfica — o foco é a expressão de ideias.",
    isActive: true,
  },
  {
    id: BigInt(4),
    title: "Foco e Sequência Lógica",
    activityType: ActivityType.attention,
    difficulty: DifficultyLevel.hard,
    rewardPoints: BigInt(120),
    description:
      "Organize uma sequência de eventos em ordem correta. Exercita a atenção e raciocínio lógico com pistas visuais.",
    isActive: true,
  },
];

export const SAMPLE_ACHIEVEMENTS: Achievement[] = [
  {
    id: BigInt(1),
    title: "Primeiro Passo",
    icon: "🌱",
    description: "Complete sua primeira atividade",
    requiredPoints: BigInt(50),
  },
  {
    id: BigInt(2),
    title: "Leitor Dedicado",
    icon: "📚",
    description: "Acumule 300 pontos completando atividades",
    requiredPoints: BigInt(300),
  },
  {
    id: BigInt(3),
    title: "Mestre do Conhecimento",
    icon: "🏆",
    description: "Alcance 1.000 pontos e desbloqueie recompensas premium",
    requiredPoints: BigInt(1000),
  },
  {
    id: BigInt(4),
    title: "Explorador",
    icon: "🔭",
    description: "Complete atividades de todos os tipos diferentes",
    requiredPoints: BigInt(500),
  },
  {
    id: BigInt(5),
    title: "Consistência",
    icon: "🔥",
    description: "Complete 10 atividades no total",
    requiredPoints: BigInt(750),
  },
  {
    id: BigInt(6),
    title: "Superestrela",
    icon: "⭐",
    description: "Alcance o Top 3 no ranking geral",
    requiredPoints: BigInt(2000),
  },
];

export function formatCurrency(cents: bigint): string {
  const reais = Number(cents) / 100;
  return reais.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatPoints(points: bigint): string {
  return Number(points).toLocaleString("pt-BR");
}

export function getActivityTypeLabel(type: ActivityType): string {
  const labels: Record<ActivityType, string> = {
    [ActivityType.reading]: "Leitura",
    [ActivityType.memory]: "Memória",
    [ActivityType.writing]: "Escrita",
    [ActivityType.attention]: "Atenção",
  };
  return labels[type] ?? type;
}

export function getDifficultyLabel(level: DifficultyLevel): string {
  const labels: Record<DifficultyLevel, string> = {
    [DifficultyLevel.easy]: "Fácil",
    [DifficultyLevel.medium]: "Médio",
    [DifficultyLevel.hard]: "Difícil",
  };
  return labels[level] ?? level;
}

export function getActivityTypeIcon(type: ActivityType): string {
  const icons: Record<ActivityType, string> = {
    [ActivityType.reading]: "📖",
    [ActivityType.memory]: "🧠",
    [ActivityType.writing]: "✍️",
    [ActivityType.attention]: "🎯",
  };
  return icons[type] ?? "📌";
}

export function getDifficultyColor(level: DifficultyLevel): string {
  const colors: Record<DifficultyLevel, string> = {
    [DifficultyLevel.easy]: "text-success bg-success/10",
    [DifficultyLevel.medium]: "text-warning bg-warning/10",
    [DifficultyLevel.hard]: "text-destructive bg-destructive/10",
  };
  return colors[level] ?? "";
}
