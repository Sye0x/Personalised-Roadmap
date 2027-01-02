import { useMutation, useQuery } from "@tanstack/react-query";
import * as auth from "../api/auth.js";
import { setSession } from "../api/client.js";
import { queryClient } from "../config/queryClient.js";
export function useAccount(enabled) {
  return useQuery({ queryKey: ["account"], queryFn: auth.me, enabled });
}
export function useSignIn() {
  return useMutation({
    gcTime: 0,
    mutationFn: ({ signup, ...body }) =>
      signup ? auth.register(body) : auth.login(body),
    onSuccess: (session) => {
      queryClient.clear();
      setSession(session);
      queryClient.setQueryData(["account"], session.user);
    },
  });
}
export function useSignOut() {
  return useMutation({
    mutationFn: auth.logout,
    onSuccess: () => {
      setSession(null);
      queryClient.clear();
    },
  });
}
export const useForgotPassword = () =>
  useMutation({ mutationFn: auth.forgotPassword, gcTime: 0 });
export const useResetPassword = () =>
  useMutation({ mutationFn: auth.resetPassword, gcTime: 0 });
export const useChangePassword = () =>
  useMutation({ mutationFn: auth.changePassword, gcTime: 0 });
