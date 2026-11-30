import { api } from "../lib/api";

export interface PublicProfile {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  university: string | null;
  fieldOfStudy: string | null;
  avatarUrl: string | null;
  coverUrl: string | null;
  bio: string | null;
  createdAt: string;
}

export async function getUserProfile(id: string): Promise<PublicProfile> {
  const response = await api.get<PublicProfile>(`/users/${id}`);
  return response.data;
}

export interface UsersResponse {
  data: PublicProfile[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export async function getUsers(
  page = 1,
  limit = 20,
  search = "",
): Promise<UsersResponse> {
  const response = await api.get<UsersResponse>("/users", {
    params: { page, limit, search },
  });

  return response.data;
}
