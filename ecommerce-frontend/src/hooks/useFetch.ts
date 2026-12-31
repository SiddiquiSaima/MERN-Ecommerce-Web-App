import { useCallback, useEffect, useState } from "react";
import { api, errorMessage } from "../utils/api";

// Keeps showing the previous data while a new address loads, so lists
// don't flicker when a filter changes.
export const useFetch = <T>(path: string) => {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    api<T>(path, { signal: controller.signal })
      .then((result) => {
        setData(result);
        setError("");
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(errorMessage(err));
      });

    return () => controller.abort();
  }, [path, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return { data, error, reload };
};
