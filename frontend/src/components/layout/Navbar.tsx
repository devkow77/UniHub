import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import {
  GraduationCap,
  UserRound,
  LogOut,
  Menu,
  X,
  Users,
  ChevronDown,
  UserRoundPlus,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { logoutUser } from "../../services/auth.service";
import { useAuthStore } from "../../stores/auth.store";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const navLinkClass =
  "flex items-center gap-2 text-sm font-medium text-foreground transition hover:text-violet-400";

function Navbar() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const clearUser = useAuthStore((state) => state.clearUser);

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const isMenuOpenRef = useRef(false);

  useEffect(() => {
    isMenuOpenRef.current = isMenuOpen;
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isMenuOpen]);

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;

    const onScroll = () => {
      if (frame) return;

      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        const delta = y - lastY;

        if (isMenuOpenRef.current || y < 24) {
          setIsHidden(false);
        } else if (delta > 8) {
          setIsHidden(true);
        } else if (delta < -8) {
          setIsHidden(false);
        }

        lastY = y;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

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
    <>
      <div aria-hidden className="h-23 sm:h-24" />
      <div className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-3 sm:top-4 sm:px-4">
        <header
          inert={isHidden ? true : undefined}
          className={`pointer-events-auto w-full max-w-7xl transition-transform duration-300 ease-out motion-reduce:transition-none ${
            isHidden ? "-translate-y-[calc(100%+1.25rem)]" : "translate-y-0"
          }`}
        >
          <div className="overflow-hidden rounded-[1.75rem] border border-border bg-secondary/85 shadow-[0_10px_30px_rgba(23,24,43,0.12)] backdrop-blur-2xl dark:shadow-[0_10px_40px_rgba(0,0,0,0.35)]">
            <div className="mx-auto flex h-20 items-center justify-between px-4 sm:px-6">
              {/* Logo */}
              <Link
                to="/profile"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3"
              >
                <div className="flex size-11 items-center justify-center rounded-full bg-linear-to-r from-violet-500 to-blue-500 text-white">
                  <GraduationCap size={24} />
                </div>
              </Link>

              <div className="flex items-center gap-2 md:gap-6">
                {/* Menu desktopowe */}
                <nav
                  aria-label="Nawigacja"
                  className="hidden items-center gap-6 md:flex"
                >
                  <NavLink to="/users" className={() => navLinkClass}>
                    <Users size={18} />
                    Znajomi
                  </NavLink>

                  <NavLink
                    to="/friends/requests"
                    className={() => navLinkClass}
                  >
                    <UserRoundPlus size={18} />
                    Zaproszenia
                  </NavLink>

                  <DropdownMenu>
                    <DropdownMenuTrigger className="flex items-center gap-2 border-0 bg-transparent p-0 text-sm! font-medium! text-foreground! transition hover:text-violet-500!">
                      <UserRound size={18} />
                      Mój profil
                      <ChevronDown
                        size={16}
                        className="transition-transform in-data-open:rotate-180 in-data-[state=open]:rotate-180"
                      />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      sideOffset={8}
                      className="w-52! rounded-xl border border-border bg-card p-2 text-muted-foreground shadow-xl ring-0"
                    >
                      <DropdownMenuItem
                        asChild
                        className="gap-3 rounded-lg px-3 py-2.5 text-muted-foreground focus:bg-violet-500/10 focus:text-violet-400 cursor-pointer"
                      >
                        <Link to="/profile">
                          <UserRound className="size-4.25" />
                          Mój profil
                        </Link>
                      </DropdownMenuItem>

                      <DropdownMenuSeparator className="mx-0 bg-foreground/10" />

                      <DropdownMenuItem
                        variant="destructive"
                        disabled={isLoggingOut}
                        onSelect={() => {
                          void handleLogout();
                        }}
                        className="gap-3 rounded-lg px-3 py-2.5 text-red-400 focus:bg-red-500/10 focus:text-red-400 data-[variant=destructive]:text-red-400 data-[variant=destructive]:focus:bg-red-500/10 data-[variant=destructive]:focus:text-red-400 dark:data-[variant=destructive]:focus:bg-red-500/10 cursor-pointer"
                      >
                        <LogOut className="size-4.25" />
                        {isLoggingOut ? "Wylogowywanie..." : "Wyloguj się"}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </nav>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsMenuOpen((prev) => !prev)}
                  aria-label={isMenuOpen ? "Zamknij menu" : "Otwórz menu"}
                  aria-expanded={isMenuOpen}
                  aria-controls="mobile-nav"
                  className="size-11 rounded-xl border-border bg-transparent p-0 text-foreground shadow-none hover:bg-foreground/5 hover:text-foreground active:translate-y-0 active:not-aria-[haspopup]:translate-y-0 md:hidden dark:bg-transparent dark:hover:bg-foreground/5"
                >
                  {isMenuOpen ? (
                    <X className="size-6" />
                  ) : (
                    <Menu className="size-6" />
                  )}
                </Button>
              </div>
            </div>

            {/* Rozwijane menu mobile */}
            <div
              id="mobile-nav"
              inert={!isMenuOpen ? true : undefined}
              className={`grid overflow-hidden transition-all duration-300 ease-in-out md:hidden ${
                isMenuOpen
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="min-h-0">
                <nav
                  aria-label="Nawigacja"
                  className="space-y-2 border-t border-border px-4 py-4 sm:px-6"
                >
                  <NavLink
                    to="/users"
                    onClick={() => setIsMenuOpen(false)}
                    className={() => navLinkClass}
                  >
                    <Users size={18} />
                    Znajomi
                  </NavLink>
                  <NavLink
                    to="/friends/requests"
                    onClick={() => setIsMenuOpen(false)}
                    className={() => navLinkClass}
                  >
                    <UserRoundPlus size={18} />
                    Zaproszenia
                  </NavLink>
                  <Link
                    to="/profile"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-foreground transition hover:bg-violet-500/10 hover:text-violet-400"
                  >
                    <UserRound size={20} />
                    Mój profil
                  </Link>

                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="h-auto w-full justify-start gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-muted-foreground hover:bg-red-500/10 hover:text-red-400 active:translate-y-0 active:not-aria-[haspopup]:translate-y-0 disabled:opacity-50 dark:hover:bg-red-500/10"
                  >
                    <LogOut className="size-5" />
                    {isLoggingOut ? "Wylogowywanie..." : "Wyloguj się"}
                  </Button>
                </nav>
              </div>
            </div>

            {errorMessage && (
              <p
                role="alert"
                className="px-4 pb-3 text-center text-sm text-red-400"
              >
                {errorMessage}
              </p>
            )}
          </div>
        </header>
      </div>
    </>
  );
}

export default Navbar;
