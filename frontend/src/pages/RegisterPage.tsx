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

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b0d17] text-white">
        <p className="text-gray-400">Sprawdzanie sesji...</p>
      </div>
    );
  }

  if (isSuccess) {
    return <Navigate to="/profile" replace />;
  }

  return (
    <main className="min-h-screen bg-[#0b0d17] text-white lg:grid lg:grid-cols-2">
      {/* Lewa strona - branding */}
      <section className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-[#121525] p-12 lg:flex">
        <div className="absolute -left-32 top-20 h-96 w-96 rounded-full bg-violet-600/20 blur-[120px]" />
        <div className="absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-blue-600/20 blur-[120px]" />

        <Link to="/login" className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-600">
            <GraduationCap size={25} />
          </div>
          <span className="text-2xl font-bold tracking-tight">UniHub</span>
        </Link>

        <div className="relative z-10 mx-auto max-w-lg text-center">
          <div className="relative mx-auto mb-10 flex h-72 w-72 items-center justify-center rounded-full border border-violet-400/20 bg-linear-to-br from-violet-500/20 to-blue-500/10 shadow-2xl shadow-violet-950/50">
            <div className="absolute inset-8 rounded-full border border-white/10" />
            <div className="absolute inset-16 rounded-full border border-white/10" />

            <div className="flex h-32 w-32 items-center justify-center rounded-full bg-linear-to-br from-violet-500 to-blue-600 shadow-2xl shadow-violet-900/50">
              <GraduationCap size={64} strokeWidth={1.5} />
            </div>

            <div className="absolute -right-4 top-12 rounded-full border border-white/10 bg-[#20243a] p-4 shadow-xl">
              <Users size={25} className="text-blue-400" />
            </div>

            <div className="absolute -bottom-2 left-0 rounded-full border border-white/10 bg-[#20243a] p-4 shadow-xl">
              <Sparkles size={25} className="text-violet-400" />
            </div>
          </div>

          <h1 className="mb-5 text-4xl font-bold leading-tight">
            Dołącz do naszej
            <span className="block bg-linear-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
              społeczności.
            </span>
          </h1>

          <p className="text-lg leading-relaxed text-gray-400">
            Poznawaj studentów, rozwijaj swoje pomysły i twórz wyjątkowe
            projekty razem z innymi.
          </p>
        </div>

        <p className="relative z-10 text-center text-sm text-gray-500">
          © 2026 Platforma UniHub - twoja społeczność studentów.
        </p>
      </section>

      {/* Prawa strona - formularz */}
      <section className="flex min-h-screen items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-10 lg:hidden">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-600">
                <GraduationCap size={25} />
              </div>
              <span className="text-2xl font-bold">UniHub</span>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="mb-3 text-3xl font-bold tracking-tight">
              Stwórz konto
            </h2>
            <p className="text-gray-400">
              Dołącz do społeczności studentów UniHub.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="firstName"
                  className="mb-2 block text-sm font-medium text-gray-300"
                >
                  Imię
                </label>
                <input
                  id="firstName"
                  {...register("firstName")}
                  placeholder="Jan"
                  className="w-full rounded-xl border border-white/10 bg-[#171b2e] px-4 py-3 text-white outline-none transition placeholder:text-gray-600 focus:border-violet-500"
                />
                {errors.firstName && (
                  <p className="mt-2 text-sm text-red-500">
                    {errors.firstName.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="lastName"
                  className="mb-2 block text-sm font-medium text-gray-300"
                >
                  Nazwisko
                </label>
                <input
                  id="lastName"
                  {...register("lastName")}
                  placeholder="Kowalski"
                  className="w-full rounded-xl border border-white/10 bg-[#171b2e] px-4 py-3 text-white outline-none transition placeholder:text-gray-600 focus:border-violet-500"
                />
                {errors.lastName && (
                  <p className="mt-2 text-sm text-red-500">
                    {errors.lastName.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="username"
                className="mb-2 block text-sm font-medium text-gray-300"
              >
                Nazwa użytkownika
              </label>
              <input
                id="username"
                {...register("username")}
                placeholder="jan_kowalski"
                className="w-full rounded-xl border border-white/10 bg-[#171b2e] px-4 py-3 text-white outline-none transition placeholder:text-gray-600 focus:border-violet-500"
              />
              {errors.username && (
                <p className="mt-2 text-sm text-red-500">
                  {errors.username.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-gray-300"
              >
                Adres e-mail
              </label>
              <input
                id="email"
                type="email"
                {...register("email")}
                placeholder="student@example.com"
                className="w-full rounded-xl border border-white/10 bg-[#171b2e] px-4 py-3 text-white outline-none transition placeholder:text-gray-600 focus:border-violet-500"
              />
              {errors.email && (
                <p className="mt-2 text-sm text-red-500">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-gray-300"
              >
                Hasło
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  {...register("password")}
                  placeholder="Minimum 8 znaków"
                  className="w-full rounded-xl border border-white/10 bg-[#171b2e] px-4 py-3 text-white outline-none transition placeholder:text-gray-600 focus:border-violet-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                  aria-label={showPassword ? "Ukryj hasło" : "Pokaż hasło"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-2 text-sm text-red-500">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-medium text-gray-300"
              >
                Powtórz hasło
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  {...register("confirmPassword")}
                  placeholder="Wpisz ponownie hasło"
                  className="w-full rounded-xl border border-white/10 bg-[#171b2e] px-4 py-3 text-white outline-none transition placeholder:text-gray-600 focus:border-violet-500"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                  aria-label={
                    showConfirmPassword ? "Ukryj hasło" : "Pokaż hasło"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-2 text-sm text-red-500">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-blue-600 py-3.5 font-semibold transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Tworzenie konta..." : "Zarejestruj się"}
              {!isSubmitting && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-400">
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
