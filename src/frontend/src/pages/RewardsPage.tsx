import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowDownCircle,
  Banknote,
  CheckCircle2,
  Clock,
  Coins,
  Gift,
  Loader2,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { type Reward, RewardStatus, RewardType } from "../backend.d";
import {
  useGetCallerUserProfile,
  useGetStudentRewards,
  useRequestReward,
} from "../hooks/useQueries";
import { formatCurrency } from "../lib/sampleData";

function getStatusBadge(status: RewardStatus) {
  switch (status) {
    case RewardStatus.pending:
      return (
        <Badge className="bg-warning/10 text-warning border-0 gap-1">
          <Clock className="w-3 h-3" />
          Pendente
        </Badge>
      );
    case RewardStatus.approved:
      return (
        <Badge className="bg-info/10 text-info border-0 gap-1">
          <CheckCircle2 className="w-3 h-3" />
          Aprovado
        </Badge>
      );
    case RewardStatus.paid:
      return (
        <Badge className="bg-success/10 text-success border-0 gap-1">
          <Coins className="w-3 h-3" />
          Pago
        </Badge>
      );
  }
}

function RewardRow({ reward, index }: { reward: Reward; index: number }) {
  const isWithdrawal = reward.rewardType === RewardType.withdrawal;
  return (
    <div
      className="flex items-center gap-4 p-4 rounded-xl bg-muted/40 hover:bg-muted/60 transition-colors"
      data-ocid={`rewards.item.${index + 1}`}
    >
      <div
        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
          isWithdrawal
            ? "bg-primary/10 text-primary"
            : "bg-amber-custom/10 text-amber-custom"
        }`}
      >
        {isWithdrawal ? (
          <ArrowDownCircle className="w-5 h-5" />
        ) : (
          <Gift className="w-5 h-5" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-sm text-foreground">
          {isWithdrawal ? "Saque" : "Cashback"}
        </div>
        <div className="text-xs text-muted-foreground">
          {new Date(Number(reward.requestDate) / 1_000_000).toLocaleDateString(
            "pt-BR",
            { day: "2-digit", month: "short", year: "numeric" },
          )}
        </div>
      </div>
      <div className="flex flex-col items-end gap-1 shrink-0">
        <span className="font-bold text-foreground">
          {formatCurrency(reward.valueCents)}
        </span>
        {getStatusBadge(reward.status)}
      </div>
    </div>
  );
}

export default function RewardsPage() {
  const { data: profile, isLoading: profileLoading } =
    useGetCallerUserProfile();
  const { data: rewards, isLoading: rewardsLoading } = useGetStudentRewards();
  const { mutateAsync: requestReward, isPending: requesting } =
    useRequestReward();

  const [rewardType, setRewardType] = useState<RewardType>(
    RewardType.withdrawal,
  );
  const [valueReais, setValueReais] = useState("");
  const [valueError, setValueError] = useState("");

  const balance = profile?.balanceCents ?? BigInt(0);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const valor = Number.parseFloat(valueReais);
    if (Number.isNaN(valor) || valor <= 0) {
      setValueError("Insira um valor válido");
      return;
    }
    const centavos = BigInt(Math.round(valor * 100));
    if (centavos > balance) {
      setValueError("Saldo insuficiente");
      return;
    }
    if (centavos < BigInt(500)) {
      setValueError("Valor mínimo para resgate: R$ 5,00");
      return;
    }
    setValueError("");
    try {
      await requestReward({ valueCents: centavos, rewardType });
      toast.success(
        `✅ Solicitação de ${rewardType === RewardType.withdrawal ? "saque" : "cashback"} de ${formatCurrency(centavos)} enviada!`,
      );
      setValueReais("");
    } catch (err) {
      toast.error("Erro ao solicitar recompensa. Tente novamente.");
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col gap-8 max-w-3xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
          Recompensas 💰
        </h1>
        <p className="text-muted-foreground">
          Resgate seu saldo como saque bancário ou cashback.
        </p>
      </div>

      {/* Balance Card */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="border border-border bg-gradient-to-br from-primary/5 to-accent/5 overflow-hidden">
          <CardContent className="p-8">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-14 h-14 rounded-2xl bg-amber-custom/15 flex items-center justify-center">
                <Coins className="w-7 h-7 text-amber-custom" />
              </div>
              <div>
                <div className="text-sm font-medium text-muted-foreground mb-0.5">
                  Saldo disponível para resgate
                </div>
                {profileLoading ? (
                  <Skeleton className="w-36 h-10" />
                ) : (
                  <div
                    className="font-display text-4xl font-bold text-foreground"
                    data-ocid="rewards.balance.card"
                  >
                    {formatCurrency(balance)}
                  </div>
                )}
              </div>
            </div>
            <Separator className="my-4" />
            <p className="text-sm text-muted-foreground">
              Converta pontos em saldo na tela de{" "}
              <a href="/dashboard" className="text-primary hover:underline">
                Dashboard
              </a>
              . 100 pts = R$ 1,00.
            </p>
          </CardContent>
        </Card>
      </motion.div>

      {/* Request Form */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <Card className="border border-border">
          <CardHeader>
            <CardTitle className="font-display text-xl flex items-center gap-2">
              <Gift className="w-5 h-5 text-primary" />
              Solicitar Resgate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRequest} className="flex flex-col gap-6">
              {/* Type */}
              <div className="flex flex-col gap-3">
                <Label className="text-base font-medium">Tipo de Resgate</Label>
                <RadioGroup
                  value={rewardType}
                  onValueChange={(v) => setRewardType(v as RewardType)}
                  className="grid sm:grid-cols-2 gap-3"
                  data-ocid="rewards.type.select"
                >
                  <label
                    htmlFor="withdrawal"
                    className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      rewardType === RewardType.withdrawal
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/40"
                    }`}
                  >
                    <RadioGroupItem
                      value={RewardType.withdrawal}
                      id="withdrawal"
                      className="mt-1"
                      data-ocid="rewards.withdrawal.radio"
                    />
                    <div>
                      <span className="text-base font-semibold flex items-center gap-2">
                        <Banknote className="w-4 h-4 text-primary" />
                        Saque
                      </span>
                      <p className="text-xs text-muted-foreground mt-1">
                        Transfira para sua conta bancária (Pix ou TED)
                      </p>
                    </div>
                  </label>
                  <label
                    htmlFor="cashback"
                    className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      rewardType === RewardType.cashback
                        ? "border-amber-custom bg-amber-light"
                        : "border-border hover:border-amber-custom/40"
                    }`}
                  >
                    <RadioGroupItem
                      value={RewardType.cashback}
                      id="cashback"
                      className="mt-1"
                      data-ocid="rewards.cashback.radio"
                    />
                    <div>
                      <span className="text-base font-semibold flex items-center gap-2">
                        <Gift className="w-4 h-4 text-amber-custom" />
                        Cashback
                      </span>
                      <p className="text-xs text-muted-foreground mt-1">
                        Use o saldo para descontos em cursos e materiais
                      </p>
                    </div>
                  </label>
                </RadioGroup>
              </div>

              {/* Value */}
              <div className="flex flex-col gap-2">
                <Label htmlFor="reward-value" className="text-base font-medium">
                  Valor a Resgatar (R$)
                </Label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                    R$
                  </span>
                  <Input
                    id="reward-value"
                    type="number"
                    step="0.01"
                    min="5"
                    placeholder="0,00"
                    value={valueReais}
                    onChange={(e) => {
                      setValueReais(e.target.value);
                      if (valueError) setValueError("");
                    }}
                    className="h-12 text-base pl-10"
                    data-ocid="rewards.value.input"
                  />
                </div>
                {valueError ? (
                  <p
                    className="text-sm text-destructive"
                    data-ocid="rewards.value.error_state"
                  >
                    {valueError}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Mínimo: R$ 5,00 — Máximo: {formatCurrency(balance)}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                disabled={requesting || !valueReais || Number(balance) === 0}
                className="h-13 text-base font-bold rounded-xl"
                data-ocid="rewards.request.submit_button"
              >
                {requesting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processando...
                  </>
                ) : (
                  <>
                    <Coins className="w-4 h-4 mr-2" />
                    Solicitar Resgate
                  </>
                )}
              </Button>

              {Number(balance) === 0 && !profileLoading && (
                <p
                  className="text-center text-sm text-muted-foreground"
                  data-ocid="rewards.no-balance.error_state"
                >
                  Seu saldo está zerado. Complete atividades e converta pontos
                  para resgatar.
                </p>
              )}
            </form>
          </CardContent>
        </Card>
      </motion.div>

      {/* History */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
      >
        <Card className="border border-border">
          <CardHeader>
            <CardTitle className="font-display text-xl flex items-center gap-2">
              <Clock className="w-5 h-5 text-muted-foreground" />
              Histórico de Resgates
            </CardTitle>
          </CardHeader>
          <CardContent>
            {rewardsLoading ? (
              <div
                className="flex flex-col gap-3"
                data-ocid="rewards.history.loading_state"
              >
                {Array.from({ length: 3 }).map((_, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholder
                  <Skeleton key={i} className="h-16 rounded-xl" />
                ))}
              </div>
            ) : !rewards || rewards.length === 0 ? (
              <div
                className="text-center py-10 text-muted-foreground"
                data-ocid="rewards.history.empty_state"
              >
                <Gift className="w-12 h-12 mx-auto mb-3 opacity-25" />
                <p className="font-medium">Nenhum resgate solicitado ainda.</p>
                <p className="text-sm mt-1">
                  Acumule pontos e converta em saldo para realizar seu primeiro
                  resgate!
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {rewards.map((reward, idx) => (
                  <RewardRow
                    key={String(reward.id)}
                    reward={reward}
                    index={idx}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
