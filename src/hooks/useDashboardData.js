"use client";

import { useCallback, useEffect, useState } from "react";
import useDashboardAccess from "@/hooks/useDashboardAccess";
import { apiRequest } from "@/lib/client-auth";

export default function useDashboardData(path) {
  const { allowed } = useDashboardAccess();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(path));
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!path || !allowed) return undefined;
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const result = await apiRequest(path);
        if (!active) return;
        setData(result);
        setError("");
      } catch (err) {
        if (!active) return;
        setError(err?.message || "Failed to load data.");
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [path, tick, allowed]);

  const refresh = useCallback(() => {
    setLoading(true);
    setTick((value) => value + 1);
  }, []);

  return { data, loading, error, refresh, setData, setError };
}
