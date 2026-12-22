"use client";

import { useEffect, useState, useCallback } from "react";
import type { AppState } from "./domain/types";

export function useSquadState() {
  const [state, setState] = useState<AppState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      if (!res.ok) throw new Error(`Failed to load state (${res.status})`);
      const data = (await res.json()) as AppState;
      setState(data);
      setError(null);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Network error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    const es = new EventSource("/api/stream");

    es.onmessage = (ev) => {
      if (!mounted) return;
      try {
        const payload = JSON.parse(ev.data) as {
          type: "init" | "update";
          state: AppState;
        };
        if (payload.state) {
          setState(payload.state);
          setLoading(false);
          setError(null);
        }
      } catch {
        // Ignore malformed pings
      }
    };

    es.onerror = () => {
      if (mounted) {
        refresh();
      }
    };

    return () => {
      mounted = false;
      es.close();
    };
  }, [refresh]);

  const demoAction = useCallback(async (body: Record<string, unknown>) => {
    const res = await fetch("/api/demo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(err.error ?? "Demo action failed");
    }
    const data = (await res.json()) as { state: AppState };
    setState(data.state);
    return data.state;
  }, []);

  return { state, loading, error, refresh, demoAction };
}

