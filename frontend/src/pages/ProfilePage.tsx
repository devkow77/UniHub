import { useProfile } from "../features/profile/hooks/useProfile";
import { GraduationCap, Mail, User } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import type { ProfileFormData } from "../features/profile/schemas/profile.schema";
import { useState } from "react";
import { EditProfileForm } from "../features/profile/components/EditProfileForm";
import { Button } from "@/components/ui/button";
import { resolveMediaUrl } from "../lib/media";

function ProfilePage() {
  const { data: user, isLoading, isError } = useProfile();
  const [isEditing, setIsEditing] = useState(false);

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
        Nie udało się pobrać profilu.
      </main>
    );
  }

  const initialFormData: ProfileFormData = {
    firstName: user.firstName,
    lastName: user.lastName,
    username: user.username,
    bio: user.bio ?? "",
    university: user.university ?? "",
    fieldOfStudy: user.fieldOfStudy ?? "",
    studyYear: user.studyYear ?? null,
    avatarUrl: user.avatarUrl ?? "",
    coverUrl: user.coverUrl ?? "",
  };

  const initials =
    `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase();

  const avatarSrc = resolveMediaUrl(user.avatarUrl);
  const coverSrc = resolveMediaUrl(user.coverUrl);

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background px-4 py-8 text-foreground sm:px-6 sm:py-12">
        <div className="mx-auto max-w-4xl">
          {isEditing ? (
            <div className="overflow-hidden rounded-3xl border border-border bg-card p-5 sm:p-8">
              <h1
                id="edit-profile-heading"
                className="mb-6 text-2xl font-bold"
              >
                Edytuj profil
              </h1>

              <EditProfileForm
                initialData={initialFormData}
                onCancel={() => setIsEditing(false)}
              />
            </div>
          ) : (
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

                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold sm:text-3xl">
                      {user.firstName} {user.lastName}
                    </h1>

                    <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                      @{user.username}
                    </p>
                  </div>

                  <Button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="h-auto rounded-xl border-0 bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700 active:translate-y-0 active:not-aria-[haspopup]:translate-y-0"
                  >
                    Edytuj profil
                  </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <dl className="contents">
                    <div className="flex items-center gap-3 rounded-xl border border-border bg-background p-4">
                      <Mail className="text-violet-400" size={22} />
                      <div>
                        <dt className="text-xs text-muted-foreground">Adres e-mail</dt>
                        <dd className="text-sm">{user.email}</dd>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 rounded-xl border border-border bg-background p-4">
                      <GraduationCap className="text-blue-400" size={22} />
                      <div>
                        <dt className="text-xs text-muted-foreground">Rola</dt>
                        <dd className="text-sm">{user.role}</dd>
                      </div>
                    </div>
                  </dl>

                  <div className="mt-6 space-y-4">
                    {user.bio && (
                      <section aria-labelledby="profile-bio-heading">
                        <h2
                          id="profile-bio-heading"
                          className="mb-2 text-sm font-semibold text-muted-foreground"
                        >
                          O mnie
                        </h2>
                        <p className="text-sm leading-relaxed text-foreground">
                          {user.bio}
                        </p>
                      </section>
                    )}

                    {(user.university ||
                      user.fieldOfStudy ||
                      user.studyYear) && (
                      <section
                        aria-labelledby="profile-studies-heading"
                        className="rounded-xl border border-border bg-background p-5"
                      >
                        <h2
                          id="profile-studies-heading"
                          className="mb-4 text-sm font-semibold text-muted-foreground"
                        >
                          Informacje o studiach
                        </h2>

                        <dl className="text-sm">
                          {user.university && (
                            <div className="mb-2">
                              <dt className="inline text-muted-foreground">
                                Uczelnia:{" "}
                              </dt>
                              <dd className="inline">{user.university}</dd>
                            </div>
                          )}

                          {user.fieldOfStudy && (
                            <div className="mb-2">
                              <dt className="inline text-muted-foreground">
                                Kierunek:{" "}
                              </dt>
                              <dd className="inline">{user.fieldOfStudy}</dd>
                            </div>
                          )}

                          {user.studyYear && (
                            <div>
                              <dt className="inline text-muted-foreground">
                                Rok studiów:{" "}
                              </dt>
                              <dd className="inline">{user.studyYear}</dd>
                            </div>
                          )}
                        </dl>
                      </section>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}

export default ProfilePage;
