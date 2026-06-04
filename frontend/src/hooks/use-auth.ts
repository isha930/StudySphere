import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { login, register } from "@/services/api/auth-service";
import { useAuthStore } from "@/store/auth-store";
import type { LoginPayload, RegisterPayload } from "@/types/auth";

type ApiError = {
  error?: string;
  message?: string;
};

function getErrorMessage(error: unknown) {
  const axiosError = error as AxiosError<ApiError>;
  return axiosError.response?.data?.error ?? axiosError.response?.data?.message ?? "Request failed. Please try again.";
}

export function useLogin() {
  const setSession = useAuthStore((state) => state.setSession);
  return useMutation({
    mutationFn: (payload: LoginPayload) => login(payload),
    onSuccess: (data) => setSession(data),
    meta: { getErrorMessage },
  });
}

export function useRegister() {
  const setSession = useAuthStore((state) => state.setSession);
  return useMutation({
    mutationFn: (payload: RegisterPayload) => register(payload),
    onSuccess: (data) => setSession(data),
    meta: { getErrorMessage },
  });
}

export { getErrorMessage };
