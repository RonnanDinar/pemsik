import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getAllUsers, updateUser } from "@/Utils/Apis/UserApi";
import { toastSuccess, toastError } from "@/Utils/Helpers/ToastHelpers";

export const useUsers = (query = {}) =>
  useQuery({
    queryKey: ["user", query],
    queryFn: () => getAllUsers(query),
    select: (res) => ({
      data: res?.data ?? [],
      total: parseInt(res.headers["x-total-count"] ?? "0", 10),
    }),
    placeholderData: keepPreviousData,
  });

export const useUpdateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
      toastSuccess("Role dan permission user berhasil diperbarui");
    },
    onError: () => toastError("Gagal memperbarui role dan permission user"),
  });
};
