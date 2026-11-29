import { useEffect, useState } from "react";
import { supabase, supabaseConfigured } from "./supabase";

export function usePublishedContent(table, fallback = [], options = {}) {
  const [data, setData] = useState(fallback);
  const [loading, setLoading] = useState(supabaseConfigured);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!supabaseConfigured || !supabase) {
      setData(fallback);
      setLoading(false);
      return;
    }
    let active = true;
    let query = supabase
      .from(table)
      .select(options.select || "*")
      .eq("status", "published");
    if (options.order)
      query = query.order(options.order, {
        ascending: options.ascending ?? false,
      });
    if (options.limit) query = query.limit(options.limit);
    query
      .then(({ data: rows, error: queryError }) => {
        if (!active) return;
        if (queryError) {
          setError(queryError.message);
          setData(fallback);
        } else {
          setError("");
          setData(rows || []);
        }
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError("Konten belum dapat dimuat.");
        setData(fallback);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [table, options.select, options.order, options.ascending, options.limit]);
  return { data, loading, error };
}
