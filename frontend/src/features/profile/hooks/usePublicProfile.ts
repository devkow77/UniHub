import { useQuery } from "@tanstack/react-query";
import { getUserProfile } from "../../../services/user.service";

export function usePublicProfile(id: string) {
  return useQuery({
    queryKey: ["publicProfile", id],
    queryFn: () => getUserProfile(id),
    enabled: !!id,
    retry: false,
  });
}
