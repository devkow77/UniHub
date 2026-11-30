import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  User,
  Search,
  X,
  UserPlus,
  MoreVertical,
  MessageCircle,
  UserMinus,
} from "lucide-react";
import axios from "axios";
import Navbar from "../components/layout/Navbar";
import { useUsers } from "../features/users/hooks/useUsers";
import { friendsService } from "../services/friends.service";
import { toast } from "sonner";
import { useCurrentUser } from "../features/auth/hooks/useCurrentUser";
import type { FriendUser } from "../services/friends.service";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";

function UsersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [sendingRequest, setSendingRequest] = useState<string | null>(null);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [sentRequests, setSentRequests] = useState<Record<string, string>>({});
  const [receivedRequests, setReceivedRequests] = useState<
    Record<string, string>
  >({});
  const [friendIds, setFriendIds] = useState<string[]>([]);
  const [friends, setFriends] = useState<FriendUser[]>([]);

  const { data: currentUser } = useCurrentUser();

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);

    return () => clearTimeout(timeout);
  }, [search]);

  // Pobieranie relacji ze znajomymi
  useEffect(() => {
    const fetchRelationships = async () => {
      try {
        const [sent, received, friendsList] = await Promise.all([
          friendsService.getSentRequests(),
          friendsService.getReceivedRequests(),
          friendsService.getFriends(),
        ]);

        const sentMap: Record<string, string> = {};
        sent.forEach((request) => {
          if (request.receiver?.id) {
            sentMap[request.receiver.id] = request.id;
          }
        });

        const receivedMap: Record<string, string> = {};
        received.forEach((request) => {
          if (request.sender?.id) {
            receivedMap[request.sender.id] = request.id;
          }
        });

        setSentRequests(sentMap);
        setReceivedRequests(receivedMap);
        setFriends(friendsList);
        setFriendIds(friendsList.map((friend) => friend.id));
      } catch {
        toast.error("Nie udało się pobrać relacji ze znajomymi.");
      } finally {
        setLoadingRequests(false);
      }
    };

    fetchRelationships();
  }, []);

  const { data, isLoading, isError, isFetching } = useUsers(
    page,
    20,
    debouncedSearch,
  );

  const handleSendRequest = async (
    event: React.MouseEvent<HTMLButtonElement>,
    userId: string,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    setSendingRequest(userId);

    try {
      const requestId = sentRequests[userId];

      if (requestId) {
        await friendsService.cancelRequest(requestId);

        setSentRequests((previous) => {
          const updated = { ...previous };
          delete updated[userId];
          return updated;
        });

        toast.success("Zaproszenie anulowane.");
      } else {
        const response = await friendsService.sendRequest(userId);

        setSentRequests((previous) => ({
          ...previous,
          [userId]: response.id,
        }));

        toast.success("Zaproszenie wysłane!", {
          description: "Zaproszenie do znajomych zostało wysłane.",
        });
      }
    } catch (error: unknown) {
      const responseMessage = axios.isAxiosError(error)
        ? error.response?.data?.message
        : undefined;

      const message = Array.isArray(responseMessage)
        ? responseMessage.join(", ")
        : typeof responseMessage === "string"
          ? responseMessage
          : "Nie udało się wykonać operacji.";

      toast.error("Wystąpił błąd", {
        description: message,
      });
    } finally {
      setSendingRequest(null);
    }
  };

  const handleAcceptRequest = async (
    event: React.MouseEvent<HTMLButtonElement>,
    userId: string,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    const requestId = receivedRequests[userId];
    if (!requestId) return;

    setSendingRequest(userId);

    try {
      await friendsService.acceptRequest(requestId);

      setReceivedRequests((previous) => {
        const updated = { ...previous };
        delete updated[userId];
        return updated;
      });

      const updatedFriends = await friendsService.getFriends();

      setFriends(updatedFriends);
      setFriendIds(updatedFriends.map((friend) => friend.id));

      toast.success("Zaproszenie zaakceptowane!");
    } catch {
      toast.error("Nie udało się zaakceptować zaproszenia.");
    } finally {
      setSendingRequest(null);
    }
  };

  const handleRejectRequest = async (
    event: React.MouseEvent<HTMLButtonElement>,
    userId: string,
  ) => {
    event.preventDefault();
    event.stopPropagation();

    const requestId = receivedRequests[userId];
    if (!requestId) return;

    setSendingRequest(userId);

    try {
      await friendsService.rejectRequest(requestId);

      setReceivedRequests((previous) => {
        const updated = { ...previous };
        delete updated[userId];
        return updated;
      });

      toast.success("Zaproszenie odrzucone.");
    } catch {
      toast.error("Nie udało się odrzucić zaproszenia.");
    } finally {
      setSendingRequest(null);
    }
  };

  // Usuwanie znajomego
  const handleRemoveFriend = async (friendId: string) => {
    try {
      await friendsService.removeFriend(friendId);

      setFriends((previous) =>
        previous.filter((friend) => friend.id !== friendId),
      );

      setFriendIds((previous) => previous.filter((id) => id !== friendId));

      toast.success("Usunięto ze znajomych.");
    } catch {
      toast.error("Nie udało się usunąć znajomego.");
    }
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-background px-4 py-8 text-foreground sm:px-6 sm:py-12">
        <section
          aria-labelledby="friends-heading"
          className="mx-auto mb-10 max-w-5xl"
        >
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p
                id="friends-heading"
                className="text-lg font-medium text-muted-foreground"
              >
                Moi znajomi
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Osoby, z którymi jesteś już połączony
              </p>
            </div>

            <p className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
              <span className="sr-only">Liczba znajomych: </span>
              {friends.length}
            </p>
          </div>

          {friends.length === 0 ? (
            <div className="rounded-xl border border-dashed  p-8 text-center border-border">
              <p className="text-muted-foreground">
                Nie masz jeszcze znajomych. Możesz znaleźć ich poniżej!
              </p>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {friends.map((friend) => {
                const avatarSrc = friend.avatarUrl
                  ? friend.avatarUrl.startsWith("/uploads/")
                    ? `${import.meta.env.VITE_API_URL}${friend.avatarUrl}`
                    : friend.avatarUrl
                  : "";

                const friendName = `${friend.firstName} ${friend.lastName}`;

                return (
                  <li key={friend.id}>
                    <article className="relative flex items-center gap-3 rounded-xl border border-border bg-card p-4 transition hover:border-violet-500/50 hover:bg-muted">
                      {avatarSrc ? (
                        <img
                          src={avatarSrc}
                          alt=""
                          className="h-12 w-12 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-violet-600/20 text-violet-400">
                          <User size={22} />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-foreground">
                          <Link
                            to={`/users/${friend.id}`}
                            className="after:absolute after:inset-0 after:rounded-xl"
                          >
                            {friendName}
                          </Link>
                        </p>
                        <p className="truncate text-sm text-muted-foreground">
                          @{friend.username}
                        </p>
                      </div>

                      <div className="relative z-10">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              type="button"
                              variant="ghost"
                              className="size-9 rounded-lg p-0 text-muted-foreground hover:bg-foreground/10 hover:text-foreground aria-expanded:bg-transparent aria-expanded:text-muted-foreground active:translate-y-0 active:not-aria-[haspopup]:translate-y-0 dark:hover:bg-foreground/10"
                              aria-label={`Opcje znajomego: ${friendName}`}
                            >
                              <MoreVertical className="size-5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            sideOffset={8}
                            className="w-52! rounded-xl border border-border bg-card p-2 text-muted-foreground shadow-xl ring-0"
                          >
                            <DropdownMenuItem
                              onSelect={() =>
                                toast.info("Czat będzie dostępny wkrótce!")
                              }
                              className="gap-3 rounded-lg cursor-pointer px-3 py-2.5 text-muted-foreground focus:bg-violet-500/10 focus:text-violet-400"
                            >
                              <MessageCircle className="size-4.25" />
                              Wiadomość
                            </DropdownMenuItem>

                            <DropdownMenuSeparator className="mx-0 bg-foreground/10" />

                            <DropdownMenuItem
                              variant="destructive"
                              onSelect={() => {
                                void handleRemoveFriend(friend.id);
                              }}
                              className="gap-3 rounded-lg cursor-pointer px-3 py-2.5 text-red-400 focus:bg-red-500/10 focus:text-red-400 data-[variant=destructive]:text-red-400 data-[variant=destructive]:focus:bg-red-500/10 data-[variant=destructive]:focus:text-red-400 dark:data-[variant=destructive]:focus:bg-red-500/10"
                            >
                              <UserMinus className="size-4.25" />
                              Usuń ze znajomych
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </article>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section
          aria-labelledby="discover-heading"
          className="mx-auto max-w-5xl"
        >
          <h1 id="discover-heading" className="mb-2 text-3xl font-bold">
            Poznaj studentów
          </h1>

          <p className="mb-8 text-muted-foreground">
            Odkrywaj profile innych użytkowników UniHub.
          </p>

          <div className="mb-8 flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 transition focus-within:border-violet-500/60">
            <Search size={20} className="shrink-0 text-muted-foreground" />

            <label htmlFor="user-search" className="sr-only">
              Szukaj po imieniu, nazwisku lub nazwie użytkownika
            </label>
            <Input
              id="user-search"
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Szukaj po imieniu, nazwisku lub nazwie użytkownika..."
              autoComplete="off"
              className="h-auto rounded-none border-0 bg-transparent px-0 py-0 text-sm text-foreground shadow-none focus:border-0 focus:ring-0 focus-visible:border-0 focus-visible:ring-0 md:text-sm dark:bg-transparent"
            />

            {search && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => setSearch("")}
                className="h-auto w-auto rounded-none p-0 text-muted-foreground hover:bg-transparent hover:text-foreground active:translate-y-0 active:not-aria-[haspopup]:translate-y-0 dark:hover:bg-transparent"
                aria-label="Wyczyść wyszukiwanie"
              >
                <X className="size-4.5" />
              </Button>
            )}
          </div>

          {/* Pierwsze ładowanie */}
          {(isLoading || loadingRequests) && (
            <div
              className="flex min-h-[50vh] items-center justify-center"
              role="status"
              aria-live="polite"
            >
              <div className="flex flex-col items-center gap-4">
                <div
                  className="h-12 w-12 animate-spin rounded-full border-4 border-violet-500/20 border-t-violet-500"
                  aria-hidden="true"
                />
                <p className="text-sm text-muted-foreground">
                  Ładowanie użytkowników...
                </p>
              </div>
            </div>
          )}

          {isError && (
            <div className="flex min-h-[30vh] items-center justify-center">
              <p role="alert" className="text-center text-red-400">
                Nie udało się pobrać listy użytkowników.
              </p>
            </div>
          )}

          {/* Wyniki */}
          {data && !loadingRequests && (
            <div className="relative">
              {isFetching && !isLoading && (
                <div
                  className="absolute inset-0 z-20 flex items-center justify-center rounded-2xl bg-background/70 backdrop-blur-sm"
                  role="status"
                  aria-live="polite"
                >
                  <div className="flex flex-col items-center gap-3">
                    <div
                      className="h-12 w-12 animate-spin rounded-full border-4 border-violet-500/20 border-t-violet-500"
                      aria-hidden="true"
                    />
                    <p className="text-sm font-medium text-muted-foreground">
                      Szukam studentów...
                    </p>
                  </div>
                </div>
              )}

              {data.data.length === 0 ? (
                <div className="flex min-h-[30vh] items-center justify-center">
                  <p
                    role="status"
                    className="text-center text-muted-foreground"
                  >
                    Nie znaleziono użytkowników
                    {debouncedSearch && ` dla frazy „${debouncedSearch}”`}.
                  </p>
                </div>
              ) : (
                <>
                  <ul className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {data.data
                      .filter((user) => user.id !== currentUser?.id)
                      .map((user) => {
                        const initials =
                          `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase();

                        const avatarSrc = user.avatarUrl
                          ? user.avatarUrl.startsWith("/uploads/")
                            ? `${import.meta.env.VITE_API_URL}${user.avatarUrl}`
                            : user.avatarUrl
                          : "";

                        const isSending = sendingRequest === user.id;
                        const requestSent = Boolean(sentRequests[user.id]);
                        const requestReceived = Boolean(
                          receivedRequests[user.id],
                        );
                        const isFriend = friendIds.includes(user.id);
                        const userName = `${user.firstName} ${user.lastName}`;

                        return (
                          <li key={user.id} className="min-w-0">
                            <article className="relative flex h-65 min-w-0 flex-col rounded-2xl border border-border bg-card p-5 transition hover:border-violet-500/50 hover:bg-muted">
                              <div className="mb-4 flex shrink-0 items-center gap-4">
                                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-linear-to-br from-violet-500 to-blue-600 text-xl font-bold text-white">
                                  {avatarSrc ? (
                                    <img
                                      src={avatarSrc}
                                      alt=""
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    initials || <User size={28} />
                                  )}
                                </div>

                                <div className="min-w-0">
                                  <h2 className="truncate font-bold">
                                    <Link
                                      to={`/users/${user.id}`}
                                      className="after:absolute after:inset-0 after:rounded-2xl"
                                    >
                                      {userName}
                                    </Link>
                                  </h2>

                                  <p className="truncate text-sm text-muted-foreground">
                                    @{user.username}
                                  </p>
                                </div>
                              </div>

                              <p className="mb-1 line-clamp-2 text-sm text-muted-foreground">
                                {user.university || "Uczelnia nie podana"}
                              </p>

                              <p className="line-clamp-2 text-sm text-muted-foreground">
                                {user.fieldOfStudy || "Kierunek nie podany"}
                              </p>

                              <div className="relative z-10 mt-auto flex w-full gap-2">
                                {isSending ? (
                                  <Button
                                    type="button"
                                    disabled
                                    aria-busy="true"
                                    className="h-auto w-full gap-2 rounded-xl border-0 bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white active:translate-y-0 active:not-aria-[haspopup]:translate-y-0 disabled:opacity-60"
                                  >
                                    <span
                                      className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                                      aria-hidden="true"
                                    />
                                    Przetwarzanie...
                                  </Button>
                                ) : isFriend ? (
                                  <p className="w-full rounded-xl bg-emerald-600/20 px-4 py-2.5 text-center text-sm font-semibold text-emerald-400">
                                    Znajomi
                                  </p>
                                ) : requestReceived ? (
                                  <>
                                    <Button
                                      type="button"
                                      onClick={(event) =>
                                        handleAcceptRequest(event, user.id)
                                      }
                                      aria-label={`Akceptuj zaproszenie od ${userName}`}
                                      className="h-auto flex-1 rounded-xl border-0 bg-violet-600 px-3 py-2.5 text-sm font-semibold text-white hover:bg-violet-500 active:translate-y-0 active:not-aria-[haspopup]:translate-y-0"
                                    >
                                      Akceptuj
                                    </Button>

                                    <Button
                                      type="button"
                                      variant="outline"
                                      onClick={(event) =>
                                        handleRejectRequest(event, user.id)
                                      }
                                      aria-label={`Odrzuć zaproszenie od ${userName}`}
                                      className="h-auto flex-1 rounded-xl border-border bg-transparent px-3 py-2.5 text-sm font-semibold text-muted-foreground shadow-none hover:bg-foreground/5 active:translate-y-0 active:not-aria-[haspopup]:translate-y-0 dark:bg-transparent dark:hover:bg-foreground/5"
                                    >
                                      Odrzuć
                                    </Button>
                                  </>
                                ) : (
                                  <Button
                                    type="button"
                                    onClick={(event) =>
                                      handleSendRequest(event, user.id)
                                    }
                                    aria-label={
                                      requestSent
                                        ? `Anuluj zaproszenie do ${userName}`
                                        : `Dodaj ${userName} do znajomych`
                                    }
                                    className={`h-auto w-full gap-2 rounded-xl border-0 px-4 py-2.5 text-sm font-semibold active:translate-y-0 active:not-aria-[haspopup]:translate-y-0 ${
                                      requestSent
                                        ? "bg-red-500/15 text-red-600 hover:bg-red-500/25 dark:text-red-300 dark:hover:bg-red-500/35"
                                        : "bg-violet-600 text-white hover:bg-violet-500"
                                    }`}
                                  >
                                    {requestSent ? (
                                      <>
                                        <X className="size-4.25" />
                                        Anuluj zaproszenie
                                      </>
                                    ) : (
                                      <>
                                        <UserPlus className="size-4.25" />
                                        Dodaj do znajomych
                                      </>
                                    )}
                                  </Button>
                                )}
                              </div>
                            </article>
                          </li>
                        );
                      })}
                  </ul>

                  {data.meta.totalPages > 1 && (
                    <nav
                      aria-label="Paginacja"
                      className="mt-8 flex items-center justify-center gap-4"
                    >
                      <Button
                        type="button"
                        variant="outline"
                        disabled={page <= 1 || isFetching}
                        onClick={() => setPage((current) => current - 1)}
                        className="h-auto rounded-xl border-border bg-transparent px-5 py-2 text-foreground shadow-none hover:bg-foreground/5 active:translate-y-0 active:not-aria-[haspopup]:translate-y-0 disabled:pointer-events-auto disabled:cursor-not-allowed disabled:opacity-40 dark:bg-transparent dark:hover:bg-foreground/5"
                      >
                        Poprzednia
                      </Button>

                      <p className="text-sm text-muted-foreground">
                        Strona {data.meta.page} z {data.meta.totalPages}
                      </p>

                      <Button
                        type="button"
                        variant="outline"
                        disabled={page >= data.meta.totalPages || isFetching}
                        onClick={() => setPage((current) => current + 1)}
                        className="h-auto rounded-xl border-border bg-transparent px-5 py-2 text-foreground shadow-none hover:bg-foreground/5 active:translate-y-0 active:not-aria-[haspopup]:translate-y-0 disabled:pointer-events-auto disabled:cursor-not-allowed disabled:opacity-40 dark:bg-transparent dark:hover:bg-foreground/5"
                      >
                        Następna
                      </Button>
                    </nav>
                  )}
                </>
              )}
            </div>
          )}
        </section>
      </main>
    </>
  );
}

export default UsersPage;
