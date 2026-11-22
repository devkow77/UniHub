import { api } from "../lib/api";

export async function uploadAvatar(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("avatar", file);

  console.log("PLIK DO WYSŁANIA:", file);
  console.log("NAZWA:", file.name);
  console.log("TYP:", file.type);
  console.log("ROZMIAR:", file.size);

  const response = await api.post<{ avatarUrl: string }>(
    "/users/me/avatar",
    formData,
  );

  console.log("ODPOWIEDŹ UPLOADU:", response.data);

  return response.data.avatarUrl;
}
