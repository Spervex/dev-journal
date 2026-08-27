import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

export function useSummaries() {
  const navigate = useNavigate();
  const query = useQuery({
    queryKey: ["summaries"],
    queryFn: api.getSummaries,
    retry: false,
  });

  useEffect(() => {
    if (query.isError && query.error?.message?.includes("401")) {
      navigate("/login");
    }
  }, [query.isError, query.error, navigate]);

  return query;
}

export function useGenerateSummary() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (weekStart: string) => api.generateSummary(weekStart),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["summaries"] }),
  });
}

export function useDeleteSummary() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (summaryId: string) => api.deleteSummary(summaryId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["summaries"] }),
  });
}
