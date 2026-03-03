import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Coins,
  GraduationCap,
  Loader2,
  Star,
  Trophy,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const features = [
  {
    icon: "📖",
    title: "Atividades Adaptadas",
    description:
      "Exercícios de leitura, escrita, memória e atenção criados especificamente para universitários com dislexia.",
    color: "bg-teal/10 text-teal",
  },
  {
    icon: "💰",
    title: "Recompensas em Dinheiro",
    description:
      "Converta seus pontos em saldo real. A cada 100 pontos = R$ 1,00. Saque ou use como cashback.",
    color: "bg-amber-custom/10 text-amber-custom",
  },
  {
    icon: "🏆",
    title: "Conquistas e Ranking",
    description:
      "Desbloqueie conquistas, suba no ranking e mostre seu progresso. Cada avanço é uma vitória.",
    color: "bg-coral/10 text-coral",
  },
  {
    icon: "🧠",
    title: "Tipografia Acessível",
    description:
      "Fonte sem serifa, espaçamento generoso e alto contraste. Interface projetada para facilitar a leitura.",
    color: "bg-success/10 text-success",
  },
];

const stats = [
  { label: "Alunos Ativos", value: "2.400+", icon: GraduationCap },
  { label: "Atividades Disponíveis", value: "120+", icon: BookOpen },
  { label: "Recompensas Pagas", value: "R$ 48k+", icon: Coins },
  { label: "Conquistas Desbloqueadas", value: "8.900+", icon: Trophy },
];

const testimonials = [
  {
    name: "Ana Beatriz Costa",
    course: "Psicologia — USP",
    text: "Nunca tinha encontrado uma plataforma que realmente entendesse minhas dificuldades. As atividades são claras e o sistema de recompensas me motiva muito!",
    rating: 5,
    emoji: "👩‍🎓",
  },
  {
    name: "Rafael Mendes",
    course: "Engenharia — UNICAMP",
    text: "Já resgatei mais de R$ 80 em recompensas. Além de aprender, ainda ganho dinheiro. Incrível para quem está na faculdade!",
    rating: 5,
    emoji: "👨‍💻",
  },
  {
    name: "Larissa Alves",
    course: "Direito — PUC-SP",
    text: "A fonte e o espaçamento fazem toda a diferença. Consigo ler muito mais sem me cansar. Recomendo para todos os colegas com dislexia.",
    rating: 5,
    emoji: "⚖️",
  },
];

const sampleActivities = [
  {
    type: "Leitura",
    icon: "📖",
    pts: 50,
    label: "Leitura com Apoio Visual",
    difficulty: "Fácil",
  },
  {
    type: "Memória",
    icon: "🧠",
    pts: 80,
    label: "Jogo de Memória de Palavras",
    difficulty: "Médio",
  },
  {
    type: "Escrita",
    icon: "✍️",
    pts: 100,
    label: "Escrita Livre Guiada",
    difficulty: "Médio",
  },
  {
    type: "Atenção",
    icon: "🎯",
    pts: 120,
    label: "Foco e Sequência Lógica",
    difficulty: "Difícil",
  },
];

export default function LandingPage() {
  const { login, loginStatus, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const isLoggingIn = loginStatus === "logging-in";

  const handleLogin = async () => {
    if (identity) {
      void navigate({ to: "/dashboard" });
      return;
    }
    try {
      await login();
    } catch (error: unknown) {
      const err = error as Error;
      if (err?.message === "User is already authenticated") {
        await queryClient.invalidateQueries();
        void navigate({ to: "/dashboard" });
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-sidebar shadow-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-display font-bold text-xl text-sidebar-foreground">
            <span className="text-2xl">🧠</span>
            <span>DislexiaEdu</span>
          </div>
          <Button
            onClick={handleLogin}
            disabled={isLoggingIn}
            className="h-10 px-6 font-semibold rounded-full"
            data-ocid="landing.login.button"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Entrando...
              </>
            ) : identity ? (
              "Ir para o Dashboard"
            ) : (
              "Entrar"
            )}
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-hero py-20 md:py-32">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col gap-6"
            >
              <Badge
                variant="secondary"
                className="self-start px-4 py-1.5 text-sm font-semibold rounded-full bg-primary/10 text-primary border-0"
              >
                <Zap className="w-3.5 h-3.5 mr-1.5 inline" />
                Plataforma para Universitários com Dislexia
              </Badge>

              <h1 className="font-display text-5xl md:text-6xl font-bold text-foreground leading-tight">
                Aprenda no
                <span className="text-gradient-teal block">seu ritmo</span>e{" "}
                <span className="text-gradient-amber">ganhe dinheiro</span>
              </h1>

              <p className="text-xl text-muted-foreground leading-relaxed max-w-lg">
                Atividades adaptadas para alunos com dislexia no ensino
                superior. Complete desafios, acumule pontos e converta em
                recompensas reais.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  size="lg"
                  onClick={handleLogin}
                  disabled={isLoggingIn}
                  className="h-14 px-8 text-lg font-bold rounded-xl shadow-glow"
                  data-ocid="landing.hero.primary_button"
                >
                  {isLoggingIn ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Conectando...
                    </>
                  ) : (
                    <>
                      Começar Grátis
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </>
                  )}
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-14 px-8 text-lg font-semibold rounded-xl border-2"
                  onClick={() =>
                    document
                      .getElementById("features")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  data-ocid="landing.hero.secondary_button"
                >
                  Como Funciona
                </Button>
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                {["100% Gratuito", "Acessível", "Recompensas Reais"].map(
                  (item) => (
                    <div
                      key={item}
                      className="flex items-center gap-1.5 text-sm text-muted-foreground"
                    >
                      <CheckCircle2 className="w-4 h-4 text-success" />
                      {item}
                    </div>
                  ),
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="hidden md:block"
            >
              <div className="relative">
                <img
                  src="/assets/generated/hero-dyslexia-edu.dim_1200x600.jpg"
                  alt="Plataforma DislexiaEdu"
                  className="rounded-2xl shadow-2xl w-full"
                />
                {/* Floating stat cards */}
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{
                    duration: 3,
                    repeat: Number.POSITIVE_INFINITY,
                    ease: "easeInOut",
                  }}
                  className="absolute -bottom-4 -left-4 bg-card rounded-xl px-4 py-3 shadow-lg border border-border"
                >
                  <div className="flex items-center gap-2">
                    <Coins className="w-5 h-5 text-amber-custom" />
                    <div>
                      <div className="font-bold text-sm">+R$ 25,00</div>
                      <div className="text-xs text-muted-foreground">
                        ganhos esse mês
                      </div>
                    </div>
                  </div>
                </motion.div>
                <motion.div
                  animate={{ y: [0, 8, 0] }}
                  transition={{
                    duration: 3.5,
                    repeat: Number.POSITIVE_INFINITY,
                    ease: "easeInOut",
                    delay: 0.5,
                  }}
                  className="absolute -top-4 -right-4 bg-card rounded-xl px-4 py-3 shadow-lg border border-border"
                >
                  <div className="flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-primary" />
                    <div>
                      <div className="font-bold text-sm">🎉 Conquista!</div>
                      <div className="text-xs text-muted-foreground">
                        Leitor Dedicado
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-sidebar">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map(({ label, value, icon: Icon }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="flex flex-col items-center text-center gap-2"
              >
                <Icon className="w-7 h-7 text-sidebar-primary" />
                <div className="font-display text-3xl font-bold text-sidebar-foreground">
                  {value}
                </div>
                <div className="text-sm text-sidebar-foreground/60">
                  {label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-14">
            <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
              Tudo que você precisa para
              <span className="text-gradient-teal block">
                aprender com confiança
              </span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Desenvolvido em parceria com especialistas em dislexia e educação
              inclusiva.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {features.map(({ icon, title, description, color }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card border border-border rounded-2xl p-6 card-hover"
              >
                <div
                  className={`inline-flex items-center justify-center w-12 h-12 rounded-xl text-2xl mb-4 ${color}`}
                >
                  {icon}
                </div>
                <h3 className="font-display text-xl font-bold mb-2 text-card-foreground">
                  {title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Sample Activities Preview */}
      <section className="py-20 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-display text-4xl font-bold text-foreground mb-4">
              Atividades Disponíveis
            </h2>
            <p className="text-lg text-muted-foreground">
              Exercícios de 4 tipos, adaptados para cada perfil de aprendizagem
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {sampleActivities.map((act, i) => (
              <motion.div
                key={act.label}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card border border-border rounded-xl p-5 flex flex-col gap-3 card-hover"
              >
                <div className="text-3xl">{act.icon}</div>
                <div>
                  <Badge variant="secondary" className="text-xs mb-2">
                    {act.type}
                  </Badge>
                  <h3 className="font-display text-base font-bold text-card-foreground leading-snug">
                    {act.label}
                  </h3>
                </div>
                <div className="flex items-center justify-between mt-auto">
                  <span className="text-xs text-muted-foreground">
                    {act.difficulty}
                  </span>
                  <Badge className="bg-primary/10 text-primary border-0 font-bold">
                    +{act.pts} pts
                  </Badge>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-10">
            <Button
              size="lg"
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="h-14 px-10 text-lg font-bold rounded-xl shadow-glow"
              data-ocid="landing.activities.primary_button"
            >
              {isLoggingIn ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  Ver Todas as Atividades
                  <ArrowRight className="w-5 h-5 ml-2" />
                </>
              )}
            </Button>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-display text-4xl font-bold text-foreground mb-4">
              O que dizem nossos alunos
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card border border-border rounded-2xl p-6 flex flex-col gap-4"
              >
                <div className="flex gap-0.5">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star
                      key={`star-${t.name}-${j}`}
                      className="w-4 h-4 fill-amber-custom text-amber-custom"
                    />
                  ))}
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  {t.text}
                </p>
                <div className="flex items-center gap-3 mt-auto pt-2 border-t border-border">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-xl">
                    {t.emoji}
                  </div>
                  <div>
                    <div className="font-semibold text-sm text-card-foreground">
                      {t.name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {t.course}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-sidebar">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-2xl mx-auto"
          >
            <div className="text-6xl mb-6">🎯</div>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-sidebar-foreground mb-6">
              Pronto para transformar
              <span className="block text-sidebar-primary">seus estudos?</span>
            </h2>
            <p className="text-xl text-sidebar-foreground/70 mb-8">
              Junte-se a milhares de universitários que já estão aprendendo com
              suporte e sendo recompensados pelo seu esforço.
            </p>
            <Button
              size="lg"
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="h-16 px-12 text-xl font-bold rounded-2xl shadow-glow-amber bg-amber-custom text-accent-foreground hover:bg-amber-custom/90"
              data-ocid="landing.cta.primary_button"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="w-6 h-6 mr-2 animate-spin" />
                  Conectando...
                </>
              ) : (
                <>
                  Criar Conta Gratuita
                  <Brain className="w-6 h-6 ml-2" />
                </>
              )}
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p className="mb-2">
            © {new Date().getFullYear()} DislexiaEdu — Inclusão e Educação para
            Todos
          </p>
          <p>
            Feito com <span className="text-destructive">❤</span> usando{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
