import { useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  GraduationCap,
  UserRound,
  LogOut,
  Menu,
  X,
  Users,
  ChevronDown,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { logoutUser } from "../../services/auth.service";
import { useAuthStore } from "../../stores/auth.store";

function Navbar() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const clearUser = useAuthStore((state) => state.clearUser);

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    setErrorMessage("");

    try {
      await logoutUser();

      clearUser();

      queryClient.removeQueries({ queryKey: ["currentUser"] });
      queryClient.removeQueries({ queryKey: ["profile"] });

      navigate("/login", { replace: true });
    } catch {
      setErrorMessage("Nie udało się wylogować. Spróbuj ponownie.");
    } finally {
      setIsLoggingOut(false);
      setIsMenuOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#121525]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link
          to="/profile"
          onClick={() => setIsMenuOpen(false)}
          className="flex items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600">
            <GraduationCap size={24} />
          </div>

          <span className="text-xl font-bold tracking-tight text-white">
            UniHub
          </span>
        </Link>

        {/* Menu desktopowe */}
        <nav className="hidden items-center gap-6 md:flex">
          <Link
            to="/users"
            className="flex items-center gap-2 text-sm font-medium text-gray-300 transition hover:text-violet-400"
          >
            <Users size={18} />
            Nowi znajomi
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setIsProfileMenuOpen(true)}
            onMouseLeave={() => setIsProfileMenuOpen(false)}
          >
            <button
              type="button"
              onClick={() => setIsProfileMenuOpen((prev) => !prev)}
              className="flex items-center gap-2 text-sm font-medium text-gray-300 transition hover:text-violet-400"
            >
              <UserRound size={18} />
              Mój profil
              <ChevronDown
                size={16}
                className={`transition-transform ${
                  isProfileMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isProfileMenuOpen && (
              <div className="absolute right-0 top-full z-50 w-52 rounded-xl border border-white/10 bg-[#171b2e] p-2 shadow-xl">
                <Link
                  to="/profile"
                  onClick={() => setIsProfileMenuOpen(false)}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-300 transition hover:bg-violet-500/10 hover:text-violet-400"
                >
                  <UserRound size={17} />
                  Mój profil
                </Link>

                <div className="my-1 border-t border-white/10" />

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                >
                  <LogOut size={17} />
                  {isLoggingOut ? "Wylogowywanie..." : "Wyloguj się"}
                </button>
              </div>
            )}
          </div>
        </nav>

        {/* Przycisk hamburgera - mobile */}
        <button
          type="button"
          onClick={() => setIsMenuOpen((prev) => !prev)}
          aria-label={isMenuOpen ? "Zamknij menu" : "Otwórz menu"}
          aria-expanded={isMenuOpen}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 text-gray-300 transition hover:bg-white/5 hover:text-white md:hidden"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Rozwijane menu mobile */}
      <div
        className={`grid overflow-hidden transition-all duration-300 ease-in-out md:hidden ${
          isMenuOpen
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0">
          <nav className="space-y-2 border-t border-white/10 px-4 py-4 sm:px-6">
            <Link
              to="/users"
              className="flex items-center gap-2 text-sm font-medium text-gray-300 transition hover:text-violet-400"
            >
              <Users size={18} />
              Nowi znajomi
            </Link>
            <Link
              to="/profile"
              onClick={() => setIsMenuOpen(false)}
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-300 transition hover:bg-violet-500/10 hover:text-violet-400"
            >
              <UserRound size={20} />
              Mój profil
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-gray-300 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
            >
              <LogOut size={20} />
              {isLoggingOut ? "Wylogowywanie..." : "Wyloguj się"}
            </button>
          </nav>
        </div>
      </div>

      {errorMessage && (
        <p className="px-4 pb-3 text-center text-sm text-red-400">
          {errorMessage}
        </p>
      )}
    </header>
  );
}

export default Navbar;
