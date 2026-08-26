import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

export function useRepos(page = 1) {
  const navigate = useNavigate();
  const query = useQuery({
    queryKey: ["repos", page],
    queryFn: () => api.getRepos(page),
    retry: false,
  });

  useEffect(() => {
    if (query.isError && query.error?.message?.includes("401")) {
      navigate("/login");
    }
  }, [query.isError, query.error, navigate]);

  return query;
}

export function useGithubRepos() {
  const navigate = useNavigate();
  const query = useQuery({
    queryKey: ["githubRepos"],
    queryFn: api.getGithubRepos,
    retry: false,
  });

  useEffect(() => {
    if (query.isError && query.error?.message?.includes("401")) {
      navigate("/login");
    }
  }, [query.isError, query.error, navigate]);

  return query;
}

export function useAddRepo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (fullName: string) => api.addRepo(fullName),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["repos"] });
      queryClient.invalidateQueries({ queryKey: ["githubRepos"] });
    },
  });
}

export function useDeleteRepo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (repoId: string) => api.deleteRepo(repoId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["repos"] });
      queryClient.invalidateQueries({ queryKey: ["githubRepos"] });
    },
  });
}

export function useSyncRepo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (fullName: string) => api.syncRepo(fullName),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["commits"] }),
  });
}
