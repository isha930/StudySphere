import { apiClient } from "@/services/api/client";
import type { AuthResponse, LoginPayload, RegisterPayload } from "@/types/auth";

type ApiEnvelope<T> = {
  success: boolean;
  message: string;
  data: T;
};

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse | ApiEnvelope<AuthResponse>>("/auth/register", payload);
  return "data" in data ? data.data : data;
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse | ApiEnvelope<AuthResponse>>("/auth/login", payload);
  return "data" in data ? data.data : data;
}
