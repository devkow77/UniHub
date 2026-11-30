import { useParams } from "react-router";
import { GraduationCap, User } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import { usePublicProfile } from "../features/profile/hooks/usePublicProfile";
import { resolveMediaUrl } from "../lib/media";

function PublicProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { data: user, isLoading, isError } = usePublicProfile(id ?? "");

  if (isLoading) {
    return (
      <main
        className="flex min-h-screen items-center justify-center bg-background text-muted-foreground"
        role="status"
        aria-live="polite"
      >
        Ładowanie profilu...
      </main>
    );
  }

  if (isError || !user) {
    return (
      <main
        className="flex min-h-screen items-center justify-center bg-background text-red-400"
        role="alert"
      >
        Nie udało się znaleźć użytkownika.
      </main>
    );
  }

  const initials =
    `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase();

  const avatarSrc = resolveMediaUrl(user.avatarUrl);
  const coverSrc = resolveMediaUrl(user.coverUrl);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background px-4 py-8 text-foreground sm:px-6 sm:py-12">
        <div className="mx-auto max-w-4xl">
          <div className="overflow-hidden rounded-3xl border border-border bg-card">
            <div className="relative z-0 h-32 overflow-hidden bg-linear-to-r from-violet-600/60 via-blue-600/40 to-violet-500/30 sm:h-48">
              {coverSrc ? (
                <img
                  src={coverSrc}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : null}
            </div>

            <div className="relative z-10 px-5 pb-6 sm:px-8 sm:pb-8">
              <div className="relative z-10 -mt-16 mb-6 flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-card bg-linear-to-br from-violet-500 to-blue-600 text-4xl font-bold text-white shadow-xl">
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials || <User size={48} />
                )}
              </div>

              <div className="mb-8">
                <h1 className="text-2xl font-bold sm:text-3xl">
                  {user.firstName} {user.lastName}
                </h1>

                <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                  @{user.username}
                </p>
              </div>

              <div className="space-y-6">
                {user.bio && (
                  <section aria-labelledby="public-bio-heading">
                    <h2
                      id="public-bio-heading"
                      className="mb-2 text-sm font-semibold text-muted-foreground"
                    >
                      O mnie
                    </h2>
                    <p className="text-sm leading-relaxed text-foreground">
                      {user.bio}
                    </p>
                  </section>
                )}

                {(user.university || user.fieldOfStudy) && (
                  <section
                    aria-labelledby="public-studies-heading"
                    className="rounded-xl border border-border bg-muted p-5"
                  >
                    <h2
                      id="public-studies-heading"
                      className="mb-4 flex items-center gap-2 text-sm font-semibold text-muted-foreground"
                    >
                      <GraduationCap className="text-blue-400" size={20} />
                      Informacje o studiach
                    </h2>

                    <dl className="text-sm">
                      {user.university && (
                        <div className="mb-2">
                          <dt className="inline text-muted-foreground">Uczelnia: </dt>
                          <dd className="inline">{user.university}</dd>
                        </div>
                      )}

                      {user.fieldOfStudy && (
                        <div>
                          <dt className="inline text-muted-foreground">Kierunek: </dt>
                          <dd className="inline">{user.fieldOfStudy}</dd>
                        </div>
                      )}
                    </dl>
                  </section>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

export default PublicProfilePage;
