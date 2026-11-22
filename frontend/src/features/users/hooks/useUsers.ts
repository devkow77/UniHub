import { useQuery } from "@tanstack/react-query";
import { getUsers } from "../../../services/user.service";

export function useUsers(page = 1, limit = 20, search = "") {
  return useQuery({
    queryKey: ["users", page, limit, search],
    queryFn: () => getUsers(page, limit, search),
    retry: false,
  });
}
