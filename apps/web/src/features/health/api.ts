import { healthSchema } from "@repo/shared";
import { queryOptions, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

/**
 * Feature API pattern: query keys + queryOptions live next to the feature,
 * components consume the hook. One place to change an endpoint.
 */
export const healthKeys = {
  all: ["health"] as const,
  ready: () => [...healthKeys.all, "ready"] as const,
};

export const healthReadyQuery = () =>
  queryOptions({
    queryKey: healthKeys.ready(),
    queryFn: () => api.get("/health/ready", { schema: healthSchema }),
    staleTime: 15_000,
    retry: false,
  });

export const useHealth = () => useQuery(healthReadyQuery());
