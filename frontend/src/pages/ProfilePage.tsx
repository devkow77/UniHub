import { useProfile } from "../features/profile/hooks/useProfile";
import { GraduationCap, Mail, User } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import type { ProfileFormData } from "../features/profile/schemas/profile.schema";
import { useState } from "react";
import { EditProfileForm } from "../features/profile/components/EditProfileForm";

function ProfilePage() {
  const { data: user, isLoading, isError } = useProfile();
  const [isEditing, setIsEditing] = useState(false);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b0d17] text-gray-400">
        Ładowanie profilu...
      </div>
    );
  }

  if (isError || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b0d17] text-red-400">
        Nie udało się pobrać profilu.
      </div>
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
  };

  const initials =
    `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase();

  const avatarSrc = user.avatarUrl
    ? user.avatarUrl.startsWith("/uploads/")
      ? `${import.meta.env.VITE_API_URL}${user.avatarUrl}`
      : user.avatarUrl
    : "";

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#0b0d17] px-4 py-8 text-white sm:px-6 sm:py-12">
        <div className="mx-auto max-w-4xl">
          {isEditing ? (
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#171b2e] p-5 sm:p-8">
              <h2 className="mb-6 text-2xl font-bold">Edytuj profil</h2>

              <EditProfileForm
                initialData={initialFormData}
                onCancel={() => setIsEditing(false)}
              />
            </div>
          ) : (
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#171b2e]">
              <div className="h-32 bg-linear-to-r from-violet-600/60 via-blue-600/40 to-violet-500/30 sm:h-48" />

              <div className="px-5 pb-6 sm:px-8 sm:pb-8">
                <div className="-mt-16 mb-6 flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-[#171b2e] bg-linear-to-br from-violet-500 to-blue-600 text-4xl font-bold shadow-xl">
                  {avatarSrc ? (
                    <img
                      src={avatarSrc}
                      alt={`${user.firstName} ${user.lastName}`}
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

                    <p className="mt-2 text-sm text-gray-400 sm:text-base">
                      @{user.username}
                    </p>
                  </div>

                  <button
                    onClick={() => setIsEditing(true)}
                    className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold transition hover:bg-violet-700"
                  >
                    Edytuj profil
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-[#20243a] p-4">
                    <Mail className="text-violet-400" size={22} />
                    <div>
                      <p className="text-xs text-gray-500">Adres e-mail</p>
                      <p className="text-sm">{user.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-xl border border-white/5 bg-[#20243a] p-4">
                    <GraduationCap className="text-blue-400" size={22} />
                    <div>
                      <p className="text-xs text-gray-500">Rola</p>
                      <p className="text-sm">{user.role}</p>
                    </div>
                  </div>

                  <div className="mt-6 space-y-4">
                    {user.bio && (
                      <div>
                        <h3 className="mb-2 text-sm font-semibold text-gray-400">
                          O mnie
                        </h3>
                        <p className="text-sm leading-relaxed text-gray-200">
                          {user.bio}
                        </p>
                      </div>
                    )}

                    {(user.university ||
                      user.fieldOfStudy ||
                      user.studyYear) && (
                      <div className="rounded-xl border border-white/5 bg-[#20243a] p-5">
                        <h3 className="mb-4 text-sm font-semibold text-gray-400">
                          Informacje o studiach
                        </h3>

                        {user.university && (
                          <p className="mb-2 text-sm">
                            <span className="text-gray-500">Uczelnia: </span>
                            {user.university}
                          </p>
                        )}

                        {user.fieldOfStudy && (
                          <p className="mb-2 text-sm">
                            <span className="text-gray-500">Kierunek: </span>
                            {user.fieldOfStudy}
                          </p>
                        )}

                        {user.studyYear && (
                          <p className="text-sm">
                            <span className="text-gray-500">Rok studiów: </span>
                            {user.studyYear}
                          </p>
                        )}
                      </div>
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
