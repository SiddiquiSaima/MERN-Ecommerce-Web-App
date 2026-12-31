type Options = { method?: string; body?: unknown; signal?: AbortSignal };

export const api = async <T>(
  path: string,
  { method = "GET", body, signal }: Options = {}
): Promise<T> => {
  const isForm = body instanceof FormData;

  const res = await fetch(`/api${path}`, {
    method,
    signal,
    headers: body && !isForm ? { "Content-Type": "application/json" } : {},
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  });

  // The proxy answers with plain text when the backend isn't running.
  const data = await res.json().catch(() => null);
  if (!res.ok || !data)
    throw new Error(data?.message ?? "Can't reach the server. Please try again.");
  return data;
};

export const errorMessage = (err: unknown) =>
  err instanceof Error ? err.message : "Something went wrong";
