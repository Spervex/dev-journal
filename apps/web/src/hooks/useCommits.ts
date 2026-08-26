import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

export function useCommits(page = 1) {
  const navigate = useNavigate();
  const query = useQuery({
    queryKey: ["commits", page],
    queryFn: () => api.getCommits(page),
    retry: false,
  });

  useEffect(() => {
    if (query.isError && query.error?.message?.includes("401")) {
      navigate("/login");
    }
  }, [query.isError, query.error, navigate]);

  return query;
}
