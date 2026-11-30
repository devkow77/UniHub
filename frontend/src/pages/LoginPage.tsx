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
  loginSchema,
  type LoginFormData,
} from "../features/auth/schemas/login.schema";
import { loginUser } from "../services/auth.service";
import axios from "axios";
import { useState } from "react";
import { useAuthStore } from "../stores/auth.store";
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

const loginFieldClassName =
  "h-auto rounded-xl border-border bg-card px-4 py-3.5 text-base text-foreground transition placeholder:text-muted-foreground focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 focus-visible:border-violet-500 focus-visible:ring-2 focus-visible:ring-violet-500/20 aria-invalid:border-border aria-invalid:ring-0 focus:aria-invalid:border-violet-500 focus:aria-invalid:ring-2 focus-visible:aria-invalid:border-violet-500 focus-visible:aria-invalid:ring-2 md:text-base disabled:bg-card";

function LoginPage() {
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const setUser = useAuthStore((state) => state.setUser);
  const navigate = useNavigate();
  const { isSuccess, isLoading } = useCurrentUser();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      const response = await loginUser(data);
      setUser(response.user);
      navigate("/profile");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 401) {
          toast.error("Nieprawidłowy adres e-mail lub hasło");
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

        <Link
          to="/login"
          aria-current="page"
          className="relative z-10 flex items-center gap-3"
        >
          <div className="flex size-12 items-center justify-center rounded-full bg-linear-to-r from-violet-500 to-blue-500 text-white">
            <GraduationCap size={25} />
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
            Stwórz swój wymarzony
            <span className="block bg-linear-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
              zespół.
            </span>
          </p>

          <p className="text-lg leading-relaxed text-muted-foreground">
            Poznawaj ludzi, rozwijaj swoje pomysły i twórz coś wyjątkowego razem
            ze społecznością studentów.
          </p>
        </div>

        <p className="relative z-10 text-sm text-muted-foreground text-center">
          © 2026 Platforma UniHub - twoja społeczność studentów.
        </p>
      </section>

      {/* Prawa strona - formularz */}
      <section className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-10 lg:hidden">
            <Link
              to="/login"
              aria-current="page"
              className="flex items-center gap-3"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-600">
                <GraduationCap size={25} />
              </div>
              <span className="text-2xl font-bold">UniHub</span>
            </Link>
          </div>

          <div className="mb-8">
            <h1
              id="login-heading"
              className="mb-3 text-3xl font-bold tracking-tight"
            >
              Witaj ponownie!
            </h1>
            <p className="text-muted-foreground">
              Zaloguj się i wróć do swojej zespołu.
            </p>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            aria-labelledby="login-heading"
          >
            <FieldGroup>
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
                  className={loginFieldClassName}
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
                    autoComplete="current-password"
                    aria-required="true"
                    aria-invalid={!!errors.password}
                    aria-describedby={
                      errors.password ? "password-error" : undefined
                    }
                    {...register("password")}
                    placeholder="Wpisz swoje hasło"
                    className={loginFieldClassName}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute top-1/2 right-4 h-auto w-auto -translate-y-1/2 rounded-none border-0 bg-transparent p-0 text-muted-foreground hover:bg-transparent hover:text-foreground active:-translate-y-1/2 active:not-aria-[haspopup]:-translate-y-1/2 dark:hover:bg-transparent"
                    aria-label={showPassword ? "Ukryj hasło" : "Pokaż hasło"}
                    aria-pressed={showPassword}
                    aria-controls="password"
                  >
                    {showPassword ? (
                      <EyeOff className="size-5" />
                    ) : (
                      <Eye className="size-5" />
                    )}
                  </Button>
                </div>
                <FieldError
                  id="password-error"
                  errors={errors.password ? [errors.password] : undefined}
                  className="text-red-500"
                />
              </Field>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-auto w-full gap-2 rounded-xl border-0 bg-linear-to-r from-violet-600 to-blue-600 px-4 py-3.5 text-base font-semibold text-white transition hover:brightness-110 hover:bg-linear-to-r active:translate-y-0 active:not-aria-[haspopup]:translate-y-0 disabled:opacity-100"
              >
                {isSubmitting ? "Logowanie..." : "Zaloguj się"}
                {!isSubmitting && <ArrowRight className="size-4.5" />}
              </Button>
            </FieldGroup>
          </form>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            Nie masz jeszcze konta?{" "}
            <Link
              to="/register"
              className="font-semibold text-violet-400 hover:text-violet-300"
            >
              Zarejestruj się
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default LoginPage;
