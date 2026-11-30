import { api } from "../lib/api";

export interface FriendUser {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  university?: string | null;
  fieldOfStudy?: string | null;
}

export interface FriendRequest {
  id: string;
  createdAt: string;
  sender?: FriendUser;
  receiver?: FriendUser;
}

export const friendsService = {
  sendRequest: async (userId: string) => {
    const response = await api.post(`/friends/requests/${userId}`);
    return response.data;
  },

  getReceivedRequests: async (): Promise<FriendRequest[]> => {
    const response = await api.get("/friends/requests/received");
    return response.data;
  },

  getSentRequests: async (): Promise<FriendRequest[]> => {
    const response = await api.get("/friends/requests/sent");
    return response.data;
  },

  acceptRequest: async (requestId: string) => {
    const response = await api.patch(`/friends/requests/${requestId}/accept`);
    return response.data;
  },

  rejectRequest: async (requestId: string) => {
    const response = await api.delete(`/friends/requests/${requestId}/reject`);
    return response.data;
  },

  getFriends: async (): Promise<FriendUser[]> => {
    const response = await api.get("/friends");
    return response.data;
  },

  removeFriend: async (friendId: string) => {
    const response = await api.delete(`/friends/${friendId}`);
    return response.data;
  },

  cancelRequest: async (requestId: string) => {
    const response = await api.delete(`/friends/requests/${requestId}/cancel`);
    return response.data;
  },
};
