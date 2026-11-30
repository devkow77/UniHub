import { useEffect, useState, useRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileSchema, type ProfileFormData } from "../schemas/profile.schema";
import { useUpdateProfile } from "../hooks/useUpdateProfile";
import axios from "axios";
import { User, ImagePlus, ChevronDown } from "lucide-react";
import { uploadAvatar } from "../../../services/avatar.service";
import { uploadCover } from "../../../services/cover.service";
import { resolveMediaUrl } from "../../../lib/media";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";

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
  const [failedCoverSrc, setFailedCoverSrc] = useState<string | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [selectedCoverFile, setSelectedCoverFile] = useState<File | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const avatarPreviewRef = useRef<string | null>(null);
  const coverPreviewRef = useRef<string | null>(null);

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
  const coverUrl = useWatch({ control, name: "coverUrl" });
  const previewSrc = avatarPreview ?? resolveMediaUrl(avatarUrl);
  const coverPreviewSrc = coverPreview ?? resolveMediaUrl(coverUrl);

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

  const clearCoverPreview = () => {
    if (coverPreviewRef.current) {
      URL.revokeObjectURL(coverPreviewRef.current);
      coverPreviewRef.current = null;
    }

    setCoverPreview(null);
  };

  const showCoverPreview = (file: File) => {
    clearCoverPreview();

    const previewUrl = URL.createObjectURL(file);
    coverPreviewRef.current = previewUrl;
    setCoverPreview(previewUrl);
    setFailedCoverSrc(null);
  };

  const removeCover = () => {
    clearCoverPreview();
    setSelectedCoverFile(null);
    setFailedCoverSrc(null);
    setValue("coverUrl", "", { shouldDirty: true, shouldValidate: true });

    if (coverInputRef.current) {
      coverInputRef.current.value = "";
    }
  };

  useEffect(() => {
    return () => {
      if (avatarPreviewRef.current) {
        URL.revokeObjectURL(avatarPreviewRef.current);
      }

      if (coverPreviewRef.current) {
        URL.revokeObjectURL(coverPreviewRef.current);
      }
    };
  }, []);

  const onSubmit = async (data: ProfileFormData) => {
    setErrorMessage("");

    try {
      let avatarUrl = data.avatarUrl;
      let coverUrl = data.coverUrl;

      if (selectedAvatarFile) {
        avatarUrl = await uploadAvatar(selectedAvatarFile);
      }

      if (selectedCoverFile) {
        coverUrl = await uploadCover(selectedCoverFile);
      }

      await updateProfile.mutateAsync({ ...data, avatarUrl, coverUrl });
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

  const profileFieldClassName =
    "h-auto rounded-xl border-border bg-card px-4 py-3.5 text-base text-foreground transition placeholder:text-muted-foreground focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 focus-visible:border-violet-500 focus-visible:ring-2 focus-visible:ring-violet-500/20 aria-invalid:border-border aria-invalid:ring-0 focus:aria-invalid:border-violet-500 focus:aria-invalid:ring-2 focus-visible:aria-invalid:border-violet-500 focus-visible:aria-invalid:ring-2 md:text-base disabled:bg-card";

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      aria-labelledby="edit-profile-heading"
      className="space-y-6"
    >
      <FieldSet className="min-w-0 gap-0 border-0 p-0">
        <FieldLegend className="mb-4 text-base font-semibold text-foreground">
          Podstawowe informacje
        </FieldLegend>

        <FieldGroup className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Field className="gap-0">
            <FieldLabel
              htmlFor="firstName"
              className="mb-2 text-muted-foreground"
            >
              Imię
            </FieldLabel>
            <Input
              id="firstName"
              autoComplete="given-name"
              aria-required="true"
              aria-invalid={!!errors.firstName}
              aria-describedby={
                errors.firstName ? "firstName-error" : undefined
              }
              {...register("firstName")}
              placeholder="Twoje imię"
              className={profileFieldClassName}
            />
            <FieldError
              id="firstName-error"
              errors={errors.firstName ? [errors.firstName] : undefined}
              className="mt-1.5 text-red-400"
            />
          </Field>

          <Field className="gap-0">
            <FieldLabel
              htmlFor="lastName"
              className="mb-2 text-muted-foreground"
            >
              Nazwisko
            </FieldLabel>
            <Input
              id="lastName"
              autoComplete="family-name"
              aria-required="true"
              aria-invalid={!!errors.lastName}
              aria-describedby={errors.lastName ? "lastName-error" : undefined}
              {...register("lastName")}
              placeholder="Twoje nazwisko"
              className={profileFieldClassName}
            />
            <FieldError
              id="lastName-error"
              errors={errors.lastName ? [errors.lastName] : undefined}
              className="mt-1.5 text-red-400"
            />
          </Field>

          <Field className="gap-0">
            <FieldLabel
              htmlFor="username"
              className="mb-2 text-muted-foreground"
            >
              Nazwa użytkownika
            </FieldLabel>
            <Input
              id="username"
              autoComplete="username"
              aria-required="true"
              aria-invalid={!!errors.username}
              aria-describedby={errors.username ? "username-error" : undefined}
              {...register("username")}
              placeholder="Np. jan_kowalski"
              className={profileFieldClassName}
            />
            <FieldError
              id="username-error"
              errors={errors.username ? [errors.username] : undefined}
              className="mt-1.5 text-red-400"
            />
          </Field>

          <Field className="gap-0">
            <FieldLabel
              htmlFor="studyYear"
              className="mb-2 text-muted-foreground"
            >
              Rok studiów
            </FieldLabel>
            <div className="relative">
              <select
                id="studyYear"
                aria-invalid={!!errors.studyYear}
                aria-describedby={
                  errors.studyYear ? "studyYear-error" : undefined
                }
                {...register("studyYear", {
                  setValueAs: (value) => (value === "" ? null : Number(value)),
                })}
                className={cn(
                  profileFieldClassName,
                  "w-full appearance-none border border-solid bg-card pr-12 shadow-none outline-none scheme-light dark:bg-muted dark:scheme-dark",
                )}
              >
                <option value="" className="bg-popover text-popover-foreground">
                  Nie wybrano
                </option>
                {[1, 2, 3, 4, 5, 6].map((year) => (
                  <option
                    key={year}
                    value={year}
                    className="bg-popover text-popover-foreground"
                  >
                    {year}. rok
                  </option>
                ))}
              </select>
              <ChevronDown
                size={18}
                className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-muted-foreground"
              />
            </div>
            <FieldError
              id="studyYear-error"
              errors={errors.studyYear ? [errors.studyYear] : undefined}
              className="mt-1.5 text-red-400"
            />
          </Field>
        </FieldGroup>
      </FieldSet>

      <FieldSet className="min-w-0 gap-0 border-0 p-0">
        <FieldLegend className="mb-4 text-base font-semibold text-foreground">
          Informacje o studiach
        </FieldLegend>

        <FieldGroup className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <Field className="gap-0">
            <FieldLabel
              htmlFor="university"
              className="mb-2 text-muted-foreground"
            >
              Uczelnia
            </FieldLabel>
            <Input
              id="university"
              autoComplete="organization"
              aria-invalid={!!errors.university}
              aria-describedby={
                errors.university ? "university-error" : undefined
              }
              {...register("university")}
              placeholder="Nazwa uczelni"
              className={profileFieldClassName}
            />
            <FieldError
              id="university-error"
              errors={errors.university ? [errors.university] : undefined}
              className="mt-1.5 text-red-400"
            />
          </Field>

          <Field className="gap-0">
            <FieldLabel
              htmlFor="fieldOfStudy"
              className="mb-2 text-muted-foreground"
            >
              Kierunek studiów
            </FieldLabel>
            <Input
              id="fieldOfStudy"
              aria-invalid={!!errors.fieldOfStudy}
              aria-describedby={
                errors.fieldOfStudy ? "fieldOfStudy-error" : undefined
              }
              {...register("fieldOfStudy")}
              placeholder="Np. Informatyka"
              className={profileFieldClassName}
            />
            <FieldError
              id="fieldOfStudy-error"
              errors={errors.fieldOfStudy ? [errors.fieldOfStudy] : undefined}
              className="mt-1.5 text-red-400"
            />
          </Field>
        </FieldGroup>
      </FieldSet>

      <FieldSet className="min-w-0 gap-0 border-0 p-0">
        <FieldLegend className="mb-4 text-base font-semibold text-foreground">
          O mnie
        </FieldLegend>

        <Field className="gap-0">
          <FieldLabel htmlFor="bio" className="mb-2 text-muted-foreground">
            Opis profilu
          </FieldLabel>
          <Textarea
            id="bio"
            rows={4}
            maxLength={500}
            aria-invalid={!!errors.bio}
            aria-describedby={errors.bio ? "bio-error bio-hint" : "bio-hint"}
            {...register("bio")}
            placeholder="Napisz kilka słów o sobie..."
            className={cn(
              profileFieldClassName,
              "field-sizing-fixed min-h-0 resize-none",
            )}
          />
          <div className="mt-1.5 flex items-center justify-between gap-3">
            <FieldError
              id="bio-error"
              errors={errors.bio ? [errors.bio] : undefined}
              className="text-red-400"
            />
            <span
              id="bio-hint"
              className="ml-auto text-xs text-muted-foreground"
            >
              Maksymalnie 500 znaków
            </span>
          </div>
        </Field>
      </FieldSet>

      <FieldSet className="min-w-0 gap-0 border-0 p-0">
        <FieldLegend className="mb-4 text-base font-semibold text-foreground">
          Zdjęcie w tle
        </FieldLegend>

        <div className="rounded-2xl border border-border bg-background p-4 sm:p-5">
          <div className="mb-5 overflow-hidden rounded-xl border border-border">
            <div className="relative h-36 bg-linear-to-r from-violet-600/60 via-blue-600/40 to-violet-500/30 sm:h-44">
              {coverPreviewSrc && failedCoverSrc !== coverPreviewSrc ? (
                <img
                  src={coverPreviewSrc}
                  alt="Podgląd tła profilu"
                  className="h-full w-full object-cover"
                  onError={() => setFailedCoverSrc(coverPreviewSrc)}
                />
              ) : null}
            </div>
          </div>

          <p className="mb-1 font-medium text-foreground">Tło profilu</p>

          <p className="mb-4 text-sm text-muted-foreground">
            Wybierz zdjęcie z komputera lub wklej adres URL. Najlepiej sprawdzi
            się szeroki obraz.
          </p>

          <input
            ref={coverInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];

              if (!file) return;

              if (!file.type.match(/^image\/(jpeg|png|webp)$/)) {
                setErrorMessage("Wybierz plik JPG, PNG albo WebP.");
                event.target.value = "";
                return;
              }

              if (file.size > 8 * 1024 * 1024) {
                setErrorMessage("Zdjęcie w tle może mieć maksymalnie 8 MB.");
                event.target.value = "";
                return;
              }

              setErrorMessage("");
              showCoverPreview(file);
              setSelectedCoverFile(file);
            }}
          />

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => coverInputRef.current?.click()}
              className="h-auto gap-2 rounded-xl border-border bg-foreground/5 px-4 py-2.5 text-sm font-semibold text-muted-foreground shadow-none hover:border-violet-500/40 hover:bg-violet-500/10 hover:text-foreground"
            >
              <ImagePlus className="size-4.25" />
              Wybierz zdjęcie
            </Button>

            {(coverPreviewSrc || selectedCoverFile) && (
              <Button
                type="button"
                variant="outline"
                onClick={removeCover}
                className="h-auto rounded-xl border-border bg-foreground/5 px-4 py-2.5 text-sm font-semibold text-muted-foreground shadow-none hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-400"
              >
                Usuń tło
              </Button>
            )}
          </div>

          <Separator className="my-5 bg-foreground/10" />

          <Field className="gap-0">
            <FieldLabel
              htmlFor="coverUrl"
              className="mb-2 text-muted-foreground"
            >
              Adres URL tła
            </FieldLabel>
            <Input
              id="coverUrl"
              type="text"
              autoComplete="url"
              aria-invalid={!!errors.coverUrl}
              aria-describedby={errors.coverUrl ? "coverUrl-error" : undefined}
              {...register("coverUrl")}
              onChange={(event) => {
                setValue("coverUrl", event.target.value, {
                  shouldValidate: true,
                  shouldDirty: true,
                });

                clearCoverPreview();
                setSelectedCoverFile(null);
                setFailedCoverSrc(null);

                if (coverInputRef.current) {
                  coverInputRef.current.value = "";
                }
              }}
              placeholder="https://example.com/tlo.jpg"
              className={profileFieldClassName}
            />
            <FieldError
              id="coverUrl-error"
              errors={errors.coverUrl ? [errors.coverUrl] : undefined}
              className="mt-1.5 text-red-400"
            />
          </Field>
        </div>
      </FieldSet>

      <FieldSet className="min-w-0 gap-0 border-0 p-0">
        <FieldLegend className="mb-4 text-base font-semibold text-foreground">
          Zdjęcie profilowe
        </FieldLegend>

        <div className="rounded-2xl border border-border bg-background p-4 sm:p-5">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            {/* Podgląd zdjęcia */}
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl  bg-linear-to-br from-violet-500 to-blue-600 text-2xl font-bold text-white">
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
              <p className="mb-1 font-medium text-foreground">
                Twoje zdjęcie profilowe
              </p>

              <p className="mb-4 text-sm text-muted-foreground">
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

              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="h-auto gap-2 rounded-xl border-border bg-foreground/5 px-4 py-2.5 text-sm font-semibold text-muted-foreground shadow-none hover:border-violet-500/40 hover:bg-violet-500/10 hover:text-foreground"
              >
                <ImagePlus className="size-4.25" />
                Wybierz zdjęcie
              </Button>
            </div>
          </div>

          <Separator className="my-5 bg-foreground/10" />

          <Field className="gap-0">
            <FieldLabel
              htmlFor="avatarUrl"
              className="mb-2 text-muted-foreground"
            >
              Adres URL zdjęcia
            </FieldLabel>
            <Input
              id="avatarUrl"
              type="text"
              autoComplete="url"
              aria-invalid={!!errors.avatarUrl}
              aria-describedby={
                errors.avatarUrl ? "avatarUrl-error" : undefined
              }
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
              className={profileFieldClassName}
            />
            <FieldError
              id="avatarUrl-error"
              errors={errors.avatarUrl ? [errors.avatarUrl] : undefined}
              className="mt-1.5 text-red-400"
            />
          </Field>
        </div>
      </FieldSet>

      {errorMessage && (
        <p
          role="alert"
          className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
        >
          {errorMessage}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="h-auto rounded-xl border-border bg-foreground/5 px-6 py-3 text-sm font-semibold text-muted-foreground shadow-none duration-200 hover:border-foreground/20 hover:bg-foreground/10 hover:text-foreground"
        >
          Anuluj
        </Button>

        <Button
          type="submit"
          disabled={isSubmitting || updateProfile.isPending}
          className="h-auto rounded-xl border-0 bg-linear-to-r from-violet-600 to-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-900/20 duration-200 hover:-translate-y-0.5 hover:bg-transparent hover:from-violet-500 hover:to-blue-500 hover:shadow-violet-900/40 active:-translate-y-0.5 active:not-aria-[haspopup]:-translate-y-0.5 disabled:pointer-events-auto disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
        >
          {updateProfile.isPending ? "Zapisywanie..." : "Zapisz zmiany"}
        </Button>
      </div>
    </form>
  );
}
