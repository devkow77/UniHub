import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateProfile } from "../../../services/profile.service";
import type { ProfileFormData } from "../schemas/profile.schema";

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ProfileFormData) => updateProfile(data),
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(["profile"], updatedUser);
      queryClient.setQueryData(["currentUser"], updatedUser);
    },
  });
}
