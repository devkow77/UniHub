import { useEffect, useState } from "react";
import { Link } from "react-router";
import { User, Search, X } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import { useUsers } from "../features/users/hooks/useUsers";

function UsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);

    return () => clearTimeout(timeout);
  }, [search]);

  const { data, isLoading, isError, isFetching } = useUsers(
    page,
    20,
    debouncedSearch,
  );

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#0b0d17] px-4 py-8 text-white sm:px-6 sm:py-12">
        <div className="mx-auto max-w-5xl">
          <h1 className="mb-2 text-3xl font-bold">Poznaj studentów</h1>

          <p className="mb-8 text-gray-400">
            Odkrywaj profile innych użytkowników UniHub.
          </p>

          {/* Wyszukiwarka */}
          <div className="mb-8 flex items-center gap-3 rounded-xl border border-white/10 bg-[#171b2e] px-4 py-3 transition focus-within:border-violet-500/60">
            <Search size={20} className="shrink-0 text-gray-400" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Szukaj po imieniu, nazwisku lub nazwie użytkownika..."
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-500"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="text-gray-400 transition hover:text-white"
                aria-label="Wyczyść wyszukiwanie"
              >
                <X size={18} />
              </button>
            )}
          </div>

          {/* Pierwsze ładowanie */}
          {isLoading && (
            <div className="flex min-h-[50vh] items-center justify-center">
              <div className="flex flex-col items-center gap-4">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-violet-500/20 border-t-violet-500" />

                <p className="text-sm text-gray-400">
                  Ładowanie użytkowników...
                </p>
              </div>
            </div>
          )}

          {/* Błąd pobierania */}
          {isError && (
            <div className="flex min-h-[30vh] items-center justify-center">
              <p className="text-center text-red-400">
                Nie udało się pobrać listy użytkowników.
              </p>
            </div>
          )}

          {/* Wyniki */}
          {data && (
            <div className="relative">
              {/* Loader podczas wyszukiwania */}
              {isFetching && !isLoading && (
                <div className="absolute inset-0 z-20 flex items-center justify-center rounded-2xl bg-[#0b0d17]/70 backdrop-blur-sm">
                  <div className="flex flex-col items-center gap-3">
                    <div className="h-12 w-12 animate-spin rounded-full border-4 border-violet-500/20 border-t-violet-500" />

                    <p className="text-sm font-medium text-gray-300">
                      Szukam studentów...
                    </p>
                  </div>
                </div>
              )}

              {/* Brak wyników */}
              {data.data.length === 0 ? (
                <div className="flex min-h-[30vh] items-center justify-center">
                  <p className="text-center text-gray-400">
                    Nie znaleziono użytkowników
                    {debouncedSearch && ` dla frazy „${debouncedSearch}”`}.
                  </p>
                </div>
              ) : (
                <>
                  {/* Karty użytkowników */}
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {data.data.map((user) => {
                      const initials =
                        `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase();

                      const avatarSrc = user.avatarUrl
                        ? user.avatarUrl.startsWith("/uploads/")
                          ? `${import.meta.env.VITE_API_URL}${user.avatarUrl}`
                          : user.avatarUrl
                        : "";

                      return (
                        <Link
                          key={user.id}
                          to={`/users/${user.id}`}
                          className="rounded-2xl border border-white/10 bg-[#171b2e] p-5 transition hover:border-violet-500/50 hover:bg-[#20243a]"
                        >
                          <div className="mb-4 flex items-center gap-4">
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-linear-to-br from-violet-500 to-blue-600 text-xl font-bold">
                              {avatarSrc ? (
                                <img
                                  src={avatarSrc}
                                  alt={`${user.firstName} ${user.lastName}`}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                initials || <User size={28} />
                              )}
                            </div>

                            <div className="min-w-0">
                              <h2 className="truncate font-bold">
                                {user.firstName} {user.lastName}
                              </h2>

                              <p className="truncate text-sm text-gray-400">
                                @{user.username}
                              </p>
                            </div>
                          </div>

                          {user.university && (
                            <p className="mb-1 text-sm text-gray-300">
                              {user.university}
                            </p>
                          )}

                          {user.fieldOfStudy && (
                            <p className="text-sm text-gray-500">
                              {user.fieldOfStudy}
                            </p>
                          )}
                        </Link>
                      );
                    })}
                  </div>

                  {/* Paginacja */}
                  {data.meta.totalPages > 1 && (
                    <div className="mt-8 flex items-center justify-center gap-4">
                      <button
                        disabled={page <= 1 || isFetching}
                        onClick={() => setPage((current) => current - 1)}
                        className="rounded-xl border border-white/10 px-5 py-2 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Poprzednia
                      </button>

                      <span className="text-sm text-gray-400">
                        Strona {data.meta.page} z {data.meta.totalPages}
                      </span>

                      <button
                        disabled={page >= data.meta.totalPages || isFetching}
                        onClick={() => setPage((current) => current + 1)}
                        className="rounded-xl border border-white/10 px-5 py-2 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Następna
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </main>
    </>
  );
}

export default UsersPage;
