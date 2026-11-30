import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Users, UserPlus, Sparkles, Check, X } from "lucide-react";
import { cn } from "cn";
import Navbar from "../components/layout/Navbar";
import { friendsService } from "../services/friends.service";
import type { FriendRequest } from "../services/friends.service";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";

function FriendRequestsPage() {
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingRequest, setProcessingRequest] = useState<string | null>(
    null,
  );

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const data = await friendsService.getReceivedRequests();
        setRequests(data);
      } catch {
        toast.error("Nie udało się pobrać zaproszeń.");
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  const handleAccept = async (requestId: string) => {
    setProcessingRequest(requestId);

    try {
      await friendsService.acceptRequest(requestId);

      setRequests((previous) =>
        previous.filter((request) => request.id !== requestId),
      );

      toast.success("Zaproszenie zaakceptowane!");
    } catch {
      toast.error("Nie udało się zaakceptować zaproszenia.");
    } finally {
      setProcessingRequest(null);
    }
  };

  const handleReject = async (requestId: string) => {
    setProcessingRequest(requestId);

    try {
      await friendsService.rejectRequest(requestId);

      setRequests((previous) =>
        previous.filter((request) => request.id !== requestId),
      );

      toast.success("Zaproszenie odrzucone.");
    } catch {
      toast.error("Nie udało się odrzucić zaproszenia.");
    } finally {
      setProcessingRequest(null);
    }
  };

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-background px-4 py-8 text-foreground sm:px-6 sm:py-12">
        <div className="mx-auto max-w-4xl">
          <h1 className="mb-2 text-3xl font-bold">Zaproszenia do znajomych</h1>

          <p className="mb-8 text-muted-foreground">
            Osoby, które chcą dołączyć do grona Twoich znajomych.
          </p>

          {loading ? (
            <div
              className="flex justify-center py-16"
              role="status"
              aria-live="polite"
            >
              <div
                className="h-8 w-8 animate-spin rounded-full border-4 border-violet-500 border-t-transparent"
                aria-hidden="true"
              />
              <span className="sr-only">Ładowanie zaproszeń...</span>
            </div>
          ) : requests.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-border bg-card px-6 py-16 text-center">
              <div className="relative mb-8 flex h-36 w-36 items-center justify-center">
                <div className="absolute inset-0 rounded-full bg-violet-600/10 blur-2xl" />

                <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-violet-400/20 bg-violet-500/10">
                  <Users size={52} className="text-violet-400" />
                </div>

                <div className="absolute right-0 top-2 flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-muted shadow-lg">
                  <UserPlus size={22} className="text-blue-400" />
                </div>

                <div className="absolute bottom-2 left-0 flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-muted shadow-lg">
                  <Sparkles size={18} className="text-yellow-400" />
                </div>
              </div>

              <h2 className="mb-3 text-2xl font-bold">
                Na razie cisza w zaproszeniach!
              </h2>

              <p className="mb-7 max-w-md text-sm leading-relaxed text-muted-foreground">
                Nie otrzymałeś jeszcze żadnych zaproszeń do znajomych. Nie
                czekaj — poznaj innych studentów i rozbuduj swoją sieć kontaktów
                na UniHub!
              </p>

              <Link
                to="/users"
                className={cn(
                  buttonVariants(),
                  "h-auto gap-2 rounded-xl border-0 bg-violet-600 px-6 py-3 text-sm font-semibold text-white! hover:bg-violet-500 active:translate-y-0 active:not-aria-[haspopup]:translate-y-0",
                )}
              >
                <UserPlus className="size-4.5" />
                Poznaj studentów
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {requests.map((request) => {
                const sender = request.sender;
                const isProcessing = processingRequest === request.id;

                if (!sender) return null;

                const senderName = `${sender.firstName} ${sender.lastName}`;

                return (
                  <li
                    key={request.id}
                    className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      {sender.avatarUrl ? (
                        <img
                          src={sender.avatarUrl}
                          alt=""
                          className="h-14 w-14 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-violet-500/20 text-xl font-bold text-violet-300">
                          {sender.firstName?.[0]}
                          {sender.lastName?.[0]}
                        </div>
                      )}

                      <div className="min-w-0">
                        <h2 className="truncate font-semibold text-foreground">
                          {senderName}
                        </h2>

                        <p className="truncate text-sm text-muted-foreground">
                          @{sender.username}
                        </p>

                        {sender.university && (
                          <p className="mt-1 truncate text-xs text-muted-foreground">
                            {sender.university}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 gap-2">
                      <Button
                        type="button"
                        disabled={isProcessing}
                        aria-busy={isProcessing}
                        aria-label={`Akceptuj zaproszenie od ${senderName}`}
                        onClick={() => handleAccept(request.id)}
                        className="h-auto flex-1 gap-2 rounded-xl border-0 bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-500 active:translate-y-0 active:not-aria-[haspopup]:translate-y-0 disabled:pointer-events-auto disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                      >
                        {isProcessing ? (
                          <span
                            className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent"
                            aria-hidden="true"
                          />
                        ) : (
                          <Check className="size-4.25" />
                        )}
                        Akceptuj
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        disabled={isProcessing}
                        aria-label={`Odrzuć zaproszenie od ${senderName}`}
                        onClick={() => handleReject(request.id)}
                        className="h-auto flex-1 gap-2 rounded-xl border-border bg-foreground/5 px-4 py-2.5 text-sm font-semibold text-muted-foreground shadow-none hover:bg-red-500/10 hover:text-red-400 active:translate-y-0 active:not-aria-[haspopup]:translate-y-0 disabled:pointer-events-auto disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none dark:hover:bg-red-500/10"
                      >
                        <X className="size-4.25" />
                        Odrzuć
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </main>
    </>
  );
}

export default FriendRequestsPage;
