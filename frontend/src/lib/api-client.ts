import type { CreateClientConfig } from "../client/client.gen";

const clientBaseUrl = "/api/proxy";

export function getApiBaseUrl(): string {
  return typeof window === "undefined"
    ? process.env.BACKEND_API_URL ?? "http://localhost:8000"
    : clientBaseUrl;
}

export const createClientConfig: CreateClientConfig = (override) => ({
  ...override,
  baseUrl: override?.baseUrl ?? getApiBaseUrl(),
  credentials: override?.credentials ?? "include",
});
