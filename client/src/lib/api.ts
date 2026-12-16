export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

type ApiErrorBody = { error?: { code?: string; message?: string } };
export class ApiError extends Error {
  constructor(message: string, public readonly status: number, public readonly code?: string) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/v1${path}`, {
      method: "GET",
      credentials: "include",
      headers: { Accept: "application/json" },
      signal,
    });
  } catch {
    throw new ApiError("The FitLife API could not be reached. Check the server and API URL.", 0, "NETWORK_ERROR");
  }

  const body = await response.json().catch(() => null) as ({ data?: T } & ApiErrorBody) | null;
  if (!response.ok) {
    throw new ApiError(body?.error?.message ?? `Request failed (${response.status})`, response.status, body?.error?.code);
  }
  if (!body || !("data" in body)) throw new ApiError("The API returned an unexpected response.", response.status, "INVALID_RESPONSE");
  return body.data as T;
}
