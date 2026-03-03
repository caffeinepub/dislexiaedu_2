import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GraduationCap, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { StudentProfile } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useSaveCallerUserProfile } from "../hooks/useQueries";

export default function OnboardingModal() {
  const { identity } = useInternetIdentity();
  const { mutateAsync: saveProfile, isPending } = useSaveCallerUserProfile();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [course, setCourse] = useState("");
  const [university, setUniversity] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Por favor, insira seu nome";
    if (!email.trim() || !email.includes("@")) errs.email = "E-mail inválido";
    if (!course.trim()) errs.course = "Por favor, insira seu curso";
    if (!university.trim())
      errs.university = "Por favor, insira sua universidade";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !identity) return;

    try {
      const profile: StudentProfile = {
        id: identity.getPrincipal(),
        name: name.trim(),
        email: email.trim(),
        course: course.trim(),
        university: university.trim(),
        points: BigInt(0),
        balanceCents: BigInt(0),
        completedActivities: [],
      };
      await saveProfile(profile);
      toast.success("Perfil criado! Bem-vindo ao DislexiaEdu 🎉");
    } catch (err) {
      toast.error("Erro ao criar perfil. Tente novamente.");
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div
        className="bg-card text-card-foreground rounded-2xl shadow-2xl w-full max-w-lg p-8"
        data-ocid="onboarding.modal"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <GraduationCap className="w-8 h-8 text-primary" />
          </div>
          <h1 className="font-display text-3xl font-bold text-foreground mb-2">
            Bem-vindo! 🎓
          </h1>
          <p className="text-muted-foreground text-base leading-relaxed">
            Vamos configurar seu perfil para personalizar sua experiência de
            aprendizado.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Name */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="name" className="text-base font-medium">
              Seu nome completo
            </Label>
            <Input
              id="name"
              type="text"
              placeholder="Ex: Maria Silva"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: "" }));
              }}
              className="h-12 text-base"
              autoComplete="name"
              data-ocid="onboarding.name.input"
            />
            {errors.name && (
              <p
                className="text-sm text-destructive"
                data-ocid="onboarding.name.error_state"
              >
                {errors.name}
              </p>
            )}
          </div>

          {/* Email */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="email" className="text-base font-medium">
              E-mail universitário
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="Ex: maria@universidade.edu.br"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: "" }));
              }}
              className="h-12 text-base"
              autoComplete="email"
              data-ocid="onboarding.email.input"
            />
            {errors.email && (
              <p
                className="text-sm text-destructive"
                data-ocid="onboarding.email.error_state"
              >
                {errors.email}
              </p>
            )}
          </div>

          {/* Course */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="course" className="text-base font-medium">
              Curso
            </Label>
            <Input
              id="course"
              type="text"
              placeholder="Ex: Engenharia de Software"
              value={course}
              onChange={(e) => {
                setCourse(e.target.value);
                if (errors.course)
                  setErrors((prev) => ({ ...prev, course: "" }));
              }}
              className="h-12 text-base"
              data-ocid="onboarding.course.input"
            />
            {errors.course && (
              <p
                className="text-sm text-destructive"
                data-ocid="onboarding.course.error_state"
              >
                {errors.course}
              </p>
            )}
          </div>

          {/* University */}
          <div className="flex flex-col gap-2">
            <Label htmlFor="university" className="text-base font-medium">
              Universidade
            </Label>
            <Input
              id="university"
              type="text"
              placeholder="Ex: Universidade de São Paulo"
              value={university}
              onChange={(e) => {
                setUniversity(e.target.value);
                if (errors.university)
                  setErrors((prev) => ({ ...prev, university: "" }));
              }}
              className="h-12 text-base"
              data-ocid="onboarding.university.input"
            />
            {errors.university && (
              <p
                className="text-sm text-destructive"
                data-ocid="onboarding.university.error_state"
              >
                {errors.university}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isPending}
            className="h-14 text-lg font-bold rounded-xl mt-2"
            data-ocid="onboarding.submit_button"
          >
            {isPending ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Salvando...
              </>
            ) : (
              "Começar Jornada 🚀"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
