import axios, { AxiosError } from "axios";
import type { ApiErrorBody } from "../types";

let oidcIdToken: string | null = null;

export function setApiAuthToken(token: string | null): void {
  oidcIdToken = token;
}

export const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "https://mypg9zg1zi.execute-api.eu-north-1.amazonaws.com",
  headers: {
    "Content-Type": "application/json"
  }
});

API.interceptors.request.use(async (config) => {
  if (oidcIdToken) {
    config.headers.Authorization = `Bearer ${oidcIdToken}`;
  }
  return config;
});

export function getFriendlyApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiErrorBody>;
    return axiosError.response?.data?.detail || axiosError.response?.data?.message || axiosError.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}
