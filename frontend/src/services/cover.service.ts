import { api } from "../lib/api";

export async function uploadCover(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("cover", file);

  const response = await api.post<{ coverUrl: string }>(
    "/users/me/cover",
    formData,
  );

  return response.data.coverUrl;
}
