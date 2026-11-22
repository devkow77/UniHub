import { api } from "../lib/api";

export interface PublicProfile {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  university: string | null;
  fieldOfStudy: string | null;
  avatarUrl: string | null;
  bio: string | null;
  createdAt: string;
}

export async function getUserProfile(id: string): Promise<PublicProfile> {
  const response = await api.get<PublicProfile>(`/users/${id}`);
  return response.data;
}
