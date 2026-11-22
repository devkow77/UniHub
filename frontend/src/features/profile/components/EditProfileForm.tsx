import { useEffect, useState, useRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileSchema, type ProfileFormData } from "../schemas/profile.schema";
import { useUpdateProfile } from "../hooks/useUpdateProfile";
import axios from "axios";
import { User, ImagePlus, ChevronDown } from "lucide-react";
import { uploadAvatar } from "../../../services/avatar.service";

interface EditProfileFormProps {
  initialData: ProfileFormData;
  onCancel: () => void;
}

export function EditProfileForm({
  initialData,
  onCancel,
}: EditProfileFormProps) {
  const [errorMessage, setErrorMessage] = useState("");
  const [failedAvatarSrc, setFailedAvatarSrc] = useState<string | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [selectedAvatarFile, setSelectedAvatarFile] = useState<File | null>(
    null,
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarPreviewRef = useRef<string | null>(null);

  const updateProfile = useUpdateProfile();

  const {
    control,
    handleSubmit,
    register,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: initialData,
  });

  const avatarUrl = useWatch({ control, name: "avatarUrl" });
  const previewSrc = avatarPreview
    ? avatarPreview
    : avatarUrl
      ? avatarUrl.startsWith("/uploads/")
        ? `${import.meta.env.VITE_API_URL}${avatarUrl}`
        : avatarUrl
      : "";

  const clearAvatarPreview = () => {
    if (avatarPreviewRef.current) {
      URL.revokeObjectURL(avatarPreviewRef.current);
      avatarPreviewRef.current = null;
    }

    setAvatarPreview(null);
  };

  const showFilePreview = (file: File) => {
    clearAvatarPreview();

    const previewUrl = URL.createObjectURL(file);
    avatarPreviewRef.current = previewUrl;
    setAvatarPreview(previewUrl);
    setFailedAvatarSrc(null);
  };

  useEffect(() => {
    return () => {
      if (avatarPreviewRef.current) {
        URL.revokeObjectURL(avatarPreviewRef.current);
      }
    };
  }, []);

  const onSubmit = async (data: ProfileFormData) => {
    console.log("DANE Z FORMULARZA:", data);
    setErrorMessage("");

    try {
      let avatarUrl = data.avatarUrl;

      if (selectedAvatarFile) {
        avatarUrl = await uploadAvatar(selectedAvatarFile);
      }

      await updateProfile.mutateAsync({ ...data, avatarUrl });
      onCancel();
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const message = error.response?.data?.message;

        setErrorMessage(
          typeof message === "string"
            ? message
            : "Nie udało się zapisać zmian. Spróbuj ponownie.",
        );
      } else {
        setErrorMessage("Wystąpił nieoczekiwany błąd.");
      }
    }
  };

  const inputClassName =
    "w-full rounded-xl border border-white/10 bg-[#101426] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20";

  const labelClassName = "mb-2 block text-sm font-medium text-gray-300";

  const errorClassName = "mt-1.5 text-sm text-red-400";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Podstawowe informacje */}
      <div>
        <h3 className="mb-4 text-base font-semibold text-white">
          Podstawowe informacje
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Imię */}
          <div>
            <label htmlFor="firstName" className={labelClassName}>
              Imię
            </label>

            <input
              id="firstName"
              {...register("firstName")}
              placeholder="Twoje imię"
              className={inputClassName}
            />

            {errors.firstName && (
              <p className={errorClassName}>{errors.firstName.message}</p>
            )}
          </div>

          {/* Nazwisko */}
          <div>
            <label htmlFor="lastName" className={labelClassName}>
              Nazwisko
            </label>

            <input
              id="lastName"
              {...register("lastName")}
              placeholder="Twoje nazwisko"
              className={inputClassName}
            />

            {errors.lastName && (
              <p className={errorClassName}>{errors.lastName.message}</p>
            )}
          </div>

          {/* Nazwa użytkownika */}
          <div>
            <label htmlFor="username" className={labelClassName}>
              Nazwa użytkownika
            </label>

            <input
              id="username"
              {...register("username")}
              placeholder="Np. jan_kowalski"
              className={inputClassName}
            />

            {errors.username && (
              <p className={errorClassName}>{errors.username.message}</p>
            )}
          </div>

          {/* Rok studiów */}
          <div>
            <label htmlFor="studyYear" className={labelClassName}>
              Rok studiów
            </label>

            <div className="relative">
              <select
                id="studyYear"
                {...register("studyYear", {
                  setValueAs: (value) => (value === "" ? null : Number(value)),
                })}
                className={`${inputClassName} h-12.5 appearance-none py-4 pr-12`}
              >
                <option value="">Nie wybrano</option>

                {[1, 2, 3, 4, 5, 6].map((year) => (
                  <option key={year} value={year}>
                    {year}. rok
                  </option>
                ))}
              </select>

              <ChevronDown
                size={18}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>

            {errors.studyYear && (
              <p className={errorClassName}>{errors.studyYear.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* Informacje o studiach */}
      <div>
        <h3 className="mb-4 text-base font-semibold text-white">
          Informacje o studiach
        </h3>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* Uczelnia */}
          <div>
            <label htmlFor="university" className={labelClassName}>
              Uczelnia
            </label>

            <input
              id="university"
              {...register("university")}
              placeholder="Nazwa uczelni"
              className={inputClassName}
            />

            {errors.university && (
              <p className={errorClassName}>{errors.university.message}</p>
            )}
          </div>

          {/* Kierunek studiów */}
          <div>
            <label htmlFor="fieldOfStudy" className={labelClassName}>
              Kierunek studiów
            </label>

            <input
              id="fieldOfStudy"
              {...register("fieldOfStudy")}
              placeholder="Np. Informatyka"
              className={inputClassName}
            />

            {errors.fieldOfStudy && (
              <p className={errorClassName}>{errors.fieldOfStudy.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* O mnie */}
      <div>
        <h3 className="mb-4 text-base font-semibold text-white">O mnie</h3>

        <label htmlFor="bio" className={labelClassName}>
          Opis profilu
        </label>

        <textarea
          id="bio"
          {...register("bio")}
          rows={4}
          maxLength={500}
          placeholder="Napisz kilka słów o sobie..."
          className={`${inputClassName} resize-none`}
        />

        <div className="mt-1.5 flex items-center justify-between">
          {errors.bio ? (
            <p className={errorClassName}>{errors.bio.message}</p>
          ) : (
            <span />
          )}

          <span className="text-xs text-gray-500">Maksymalnie 500 znaków</span>
        </div>
      </div>

      {/* Zdjęcie profilowe */}
      <div>
        <h3 className="mb-4 text-base font-semibold text-white">
          Zdjęcie profilowe
        </h3>

        <div className="rounded-2xl border border-white/10 bg-[#101426] p-4 sm:p-5">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            {/* Podgląd zdjęcia */}
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-linear-to-br from-violet-500 to-blue-600 text-2xl font-bold">
              {previewSrc && failedAvatarSrc !== previewSrc ? (
                <img
                  src={previewSrc}
                  alt="Podgląd zdjęcia profilowego"
                  className="h-full w-full object-cover"
                  onError={() => setFailedAvatarSrc(previewSrc)}
                />
              ) : (
                <User size={36} className="text-white" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="mb-1 font-medium text-white">
                Twoje zdjęcie profilowe
              </p>

              <p className="mb-4 text-sm text-gray-400">
                Wybierz zdjęcie z komputera lub wklej adres URL.
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];

                  if (file) {
                    if (!file.type.startsWith("image/")) {
                      setErrorMessage("Wybierz prawidłowy plik graficzny.");
                      event.target.value = "";
                      return;
                    }

                    setErrorMessage("");
                    showFilePreview(file);
                    setSelectedAvatarFile(file);
                  }
                }}
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-gray-300 transition hover:border-violet-500/40 hover:bg-violet-500/10 hover:text-white"
              >
                <ImagePlus size={17} />
                Wybierz zdjęcie
              </button>
            </div>
          </div>

          <div className="my-5 border-t border-white/10" />

          <label htmlFor="avatarUrl" className={labelClassName}>
            Adres URL zdjęcia
          </label>

          <input
            id="avatarUrl"
            type="text"
            {...register("avatarUrl")}
            onChange={(event) => {
              setValue("avatarUrl", event.target.value, {
                shouldValidate: true,
                shouldDirty: true,
              });

              clearAvatarPreview();
              setFailedAvatarSrc(null);
            }}
            placeholder="https://example.com/avatar.jpg"
            className={inputClassName}
          />

          {errors.avatarUrl && (
            <p className={errorClassName}>{errors.avatarUrl.message}</p>
          )}
        </div>
      </div>

      {/* Komunikat błędu */}
      {errorMessage && (
        <p className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          {errorMessage}
        </p>
      )}

      {/* Przyciski */}
      <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-white/10 bg-white/5 px-6 py-3 text-sm font-semibold text-gray-300 transition duration-200 hover:border-white/20 hover:bg-white/10 hover:text-white"
        >
          Anuluj
        </button>

        <button
          type="submit"
          disabled={isSubmitting || updateProfile.isPending}
          className="rounded-xl bg-linear-to-r from-violet-600 to-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-900/20 transition duration-200 hover:-translate-y-0.5 hover:from-violet-500 hover:to-blue-500 hover:shadow-violet-900/40 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
        >
          {updateProfile.isPending ? "Zapisywanie..." : "Zapisz zmiany"}
        </button>
      </div>
    </form>
  );
}
