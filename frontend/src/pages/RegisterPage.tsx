import { Link, useNavigate, Navigate } from "react-router";
import {
  ArrowRight,
  GraduationCap,
  Users,
  Sparkles,
  Eye,
  EyeOff,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  registerSchema,
  type RegisterFormData,
} from "../features/auth/schemas/register.schema";
import { registerUser } from "../services/auth.service";
import axios from "axios";
import { useState } from "react";
import { useCurrentUser } from "../features/auth/hooks/useCurrentUser";
import { toast } from "sonner";
import { SessionLoading } from "../features/auth/components/SessionLoading";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const registerFieldClassName =
  "h-auto rounded-xl border-border bg-card px-4 py-3 text-base text-foreground transition placeholder:text-muted-foreground focus:border-violet-500 focus:ring-0 focus-visible:border-violet-500 focus-visible:ring-0 aria-invalid:border-border aria-invalid:ring-0 focus:aria-invalid:border-violet-500 focus:aria-invalid:ring-0 focus-visible:aria-invalid:border-violet-500 focus-visible:aria-invalid:ring-0 md:text-base disabled:bg-card";

const passwordToggleClassName =
  "absolute top-1/2 right-4 h-auto w-auto -translate-y-1/2 rounded-none border-0 bg-transparent p-0 text-muted-foreground hover:bg-transparent hover:text-foreground active:-translate-y-1/2 active:not-aria-[haspopup]:-translate-y-1/2 dark:hover:bg-transparent";

function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();
  const { isSuccess, isLoading } = useCurrentUser();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  // Obsługa formularza rejestracji
  const onSubmit = async (data: RegisterFormData) => {
    try {
      await registerUser({
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
        username: data.username,
        university: data.university,
        fieldOfStudy: data.fieldOfStudy,
        studyYear: data.studyYear,
      });

      toast.success("Konto zostało utworzone!", {
        description: "Możesz się teraz zalogować do UniHub.",
      });

      navigate("/login", { replace: true });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        const message = error.response?.data?.message;

        if (status === 409) {
          const serverMessage = Array.isArray(message)
            ? message.join(" ")
            : String(message ?? "");
          if (serverMessage.toLowerCase().includes("email")) {
            toast.error("Ten adres e-mail jest już zajęty.");
          } else if (serverMessage.toLowerCase().includes("username")) {
            toast.error("Ta nazwa użytkownika jest już zajęta.");
          } else {
            toast.error("Konto z podanymi danymi już istnieje.");
          }
        } else if (status === 400) {
          toast.error(
            Array.isArray(message)
              ? message.join(", ")
              : typeof message === "string"
                ? message
                : "Sprawdź poprawność wprowadzonych danych.",
          );
        } else {
          toast.error("Wystąpił nieoczekiwany błąd. Spróbuj ponownie.");
        }
      } else {
        toast.error("Wystąpił nieoczekiwany błąd. Spróbuj ponownie.");
      }
    }
  };

  // Jeśli trwa ładowanie sesji, wyświetl komunikat
  if (isLoading) {
    return <SessionLoading />;
  }

  // Jeśli użytkownik jest zalogowany, przekierowuj do strony profilu
  if (isSuccess) {
    return <Navigate to="/profile" replace />;
  }

  return (
    <main className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-2">
      {/* Lewa strona - branding */}
      <section className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-secondary p-12 lg:flex">
        <div className="absolute -left-32 top-20 h-96 w-96 rounded-full bg-violet-600/20 blur-[120px]" />
        <div className="absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-blue-600/20 blur-[120px]" />

        <Link to="/login" className="relative z-10 flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-full bg-linear-to-r from-violet-500 to-blue-500">
            <GraduationCap size={25} className="text-white" />
          </div>
          <span className="text-2xl font-bold tracking-tight">UniHub</span>
        </Link>

        <div className="relative z-10 mx-auto max-w-lg text-center">
          <div className="relative mx-auto mb-10 flex h-72 w-72 items-center justify-center rounded-full border border-violet-400/20 bg-linear-to-br from-violet-500/20 to-blue-500/10 shadow-2xl shadow-violet-950/50">
            <div className="absolute inset-8 rounded-full border border-border" />
            <div className="absolute inset-16 rounded-full border border-border" />

            <div className="flex h-32 w-32 items-center justify-center rounded-full bg-linear-to-br from-violet-500 to-blue-600 text-white shadow-2xl shadow-violet-900/50">
              <GraduationCap size={64} strokeWidth={1.5} />
            </div>

            <div className="absolute -right-4 top-12 rounded-full border border-border bg-muted p-4 shadow-xl">
              <Users size={25} className="text-blue-400" />
            </div>

            <div className="absolute -bottom-2 left-0 rounded-full border border-border bg-muted p-4 shadow-xl">
              <Sparkles size={25} className="text-violet-400" />
            </div>
          </div>

          <p className="mb-5 text-4xl font-bold leading-tight">
            Dołącz do naszej
            <span className="block bg-linear-to-r from-violet-500 to-blue-500 bg-clip-text text-transparent">
              społeczności.
            </span>
          </p>

          <p className="text-lg leading-relaxed text-muted-foreground">
            Poznawaj studentów, rozwijaj swoje pomysły i twórz wyjątkowe
            projekty razem z innymi.
          </p>
        </div>

        <p className="relative z-10 text-center text-sm text-muted-foreground">
          © 2026 Platforma UniHub - twoja społeczność studentów.
        </p>
      </section>

      {/* Prawa strona - formularz */}
      <section className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-lg">
          <div className="mb-10 lg:hidden">
            <Link to="/login" className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-600">
                <GraduationCap size={25} />
              </div>
              <span className="text-2xl font-bold">UniHub</span>
            </Link>
          </div>

          <div className="mb-8">
            <h1
              id="register-heading"
              className="mb-3 text-3xl font-bold tracking-tight"
            >
              Stwórz konto
            </h1>
            <p className="text-muted-foreground">
              Dołącz do społeczności studentów UniHub.
            </p>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            aria-labelledby="register-heading"
          >
            <FieldGroup className="gap-4">
              <div className="grid grid-cols-2 gap-4">
                <Field>
                  <FieldLabel
                    htmlFor="firstName"
                    className="text-muted-foreground"
                  >
                    Imię
                  </FieldLabel>
                  <Input
                    id="firstName"
                    autoComplete="given-name"
                    aria-required="true"
                    aria-invalid={!!errors.firstName}
                    aria-describedby={
                      errors.firstName ? "firstName-error" : undefined
                    }
                    {...register("firstName")}
                    placeholder="Jan"
                    className={registerFieldClassName}
                  />
                  <FieldError
                    id="firstName-error"
                    errors={errors.firstName ? [errors.firstName] : undefined}
                    className="text-red-500"
                  />
                </Field>

                <Field>
                  <FieldLabel
                    htmlFor="lastName"
                    className="text-muted-foreground"
                  >
                    Nazwisko
                  </FieldLabel>
                  <Input
                    id="lastName"
                    autoComplete="family-name"
                    aria-required="true"
                    aria-invalid={!!errors.lastName}
                    aria-describedby={
                      errors.lastName ? "lastName-error" : undefined
                    }
                    {...register("lastName")}
                    placeholder="Kowalski"
                    className={registerFieldClassName}
                  />
                  <FieldError
                    id="lastName-error"
                    errors={errors.lastName ? [errors.lastName] : undefined}
                    className="text-red-500"
                  />
                </Field>
              </div>

              <Field>
                <FieldLabel
                  htmlFor="username"
                  className="text-muted-foreground"
                >
                  Nazwa użytkownika
                </FieldLabel>
                <Input
                  id="username"
                  autoComplete="username"
                  aria-required="true"
                  aria-invalid={!!errors.username}
                  aria-describedby={
                    errors.username ? "username-error" : undefined
                  }
                  {...register("username")}
                  placeholder="jan_kowalski"
                  className={registerFieldClassName}
                />
                <FieldError
                  id="username-error"
                  errors={errors.username ? [errors.username] : undefined}
                  className="text-red-500"
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="email" className="text-muted-foreground">
                  Adres e-mail
                </FieldLabel>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  aria-required="true"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  {...register("email")}
                  placeholder="student@example.com"
                  className={registerFieldClassName}
                />
                <FieldError
                  id="email-error"
                  errors={errors.email ? [errors.email] : undefined}
                  className="text-red-500"
                />
              </Field>

              <Field>
                <FieldLabel
                  htmlFor="password"
                  className="text-muted-foreground"
                >
                  Hasło
                </FieldLabel>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    aria-required="true"
                    aria-invalid={!!errors.password}
                    aria-describedby={
                      errors.password ? "password-error" : undefined
                    }
                    {...register("password")}
                    placeholder="Minimum 8 znaków"
                    className={registerFieldClassName}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setShowPassword(!showPassword)}
                    className={passwordToggleClassName}
                    aria-label={showPassword ? "Ukryj hasło" : "Pokaż hasło"}
                    aria-pressed={showPassword}
                    aria-controls="password"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4.75" />
                    ) : (
                      <Eye className="size-4.75" />
                    )}
                  </Button>
                </div>
                <FieldError
                  id="password-error"
                  errors={errors.password ? [errors.password] : undefined}
                  className="text-red-500"
                />
              </Field>

              <Field>
                <FieldLabel
                  htmlFor="confirmPassword"
                  className="text-muted-foreground"
                >
                  Powtórz hasło
                </FieldLabel>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    aria-required="true"
                    aria-invalid={!!errors.confirmPassword}
                    aria-describedby={
                      errors.confirmPassword
                        ? "confirmPassword-error"
                        : undefined
                    }
                    {...register("confirmPassword")}
                    placeholder="Wpisz ponownie hasło"
                    className={registerFieldClassName}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className={passwordToggleClassName}
                    aria-label={
                      showConfirmPassword
                        ? "Ukryj powtórzone hasło"
                        : "Pokaż powtórzone hasło"
                    }
                    aria-pressed={showConfirmPassword}
                    aria-controls="confirmPassword"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="size-4.75" />
                    ) : (
                      <Eye className="size-4.75" />
                    )}
                  </Button>
                </div>
                <FieldError
                  id="confirmPassword-error"
                  errors={
                    errors.confirmPassword
                      ? [errors.confirmPassword]
                      : undefined
                  }
                  className="text-red-500"
                />
              </Field>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-auto w-full gap-2 rounded-xl border-0 bg-linear-to-r from-violet-600 to-blue-600 px-4 py-3.5 text-base font-semibold text-white transition hover:bg-linear-to-r hover:brightness-110 active:translate-y-0 active:not-aria-[haspopup]:translate-y-0 disabled:pointer-events-auto disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Tworzenie konta..." : "Zarejestruj się"}
                {!isSubmitting && <ArrowRight className="size-4.5" />}
              </Button>
            </FieldGroup>
          </form>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            Masz już konto?{" "}
            <Link
              to="/login"
              className="font-semibold text-violet-400 hover:text-violet-300"
            >
              Zaloguj się
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default RegisterPage;
