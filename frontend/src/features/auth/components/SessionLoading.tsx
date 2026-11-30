import { GraduationCap } from "lucide-react";

export function SessionLoading() {
  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background text-foreground"
      role="status"
      aria-live="polite"
    >
      <div className="pointer-events-none absolute -left-24 top-16 h-80 w-80 rounded-full bg-violet-600/25 blur-[110px]" />
      <div className="pointer-events-none absolute -right-16 bottom-8 h-80 w-80 rounded-full bg-blue-600/20 blur-[110px]" />

      <div className="relative flex flex-col items-center px-6">
        <div className="relative mb-8 flex h-28 w-28 items-center justify-center">
          <span className="absolute inset-0 animate-spin rounded-full border-2 border-border border-t-violet-400 border-r-blue-400" />
          <span className="flex h-18 w-18 items-center justify-center rounded-[1.35rem] bg-linear-to-br from-violet-500 to-blue-600 text-white shadow-xl shadow-violet-900/50">
            <GraduationCap size={36} strokeWidth={1.75} />
          </span>
        </div>

        <p className="text-xl font-semibold tracking-tight">UniHub</p>
        <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
          Sprawdzanie sesji
          <span className="inline-flex gap-1" aria-hidden="true">
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400 [animation-delay:-0.3s]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-300 [animation-delay:-0.15s]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-400" />
          </span>
        </p>
      </div>
    </div>
  );
}
