import { api } from "../lib/api";
import type { ProfileFormData } from "../features/profile/schemas/profile.schema";
import type { AuthUser } from "./auth.service";

export async function updateProfile(data: ProfileFormData): Promise<AuthUser> {
  const payload = {
    ...data,
    studyYear: data.studyYear ?? undefined,
    avatarUrl: data.avatarUrl || null,
    coverUrl: data.coverUrl || null,
  };

  const response = await api.patch<AuthUser>("/users/me", payload);

  return response.data;
}
