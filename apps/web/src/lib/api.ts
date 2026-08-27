const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { credentials: "include", ...init });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.error ?? `Request failed (${res.status})`);
  }
  if (res.status === 204 || res.headers.get("content-length") === "0") {
    return undefined as T;
  }
  return res.json();
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface Repo {
  id: string;
  userId: string;
  fullName: string;
  isTracked: boolean;
}

export interface Commit {
  id: string;
  repoId: string;
  sha: string;
  message: string;
  authoredAt: string;
  url: string;
  journalEntry?: { id: string; commitId: string; note: string; createdAt: string } | null;
}

export interface Summary {
  id: string;
  userId: string;
  weekStart: string;
  weekEnd: string;
  content: string;
  generatedAt: string;
}

export interface GitHubRepo {
  fullName: string;
  description: string | null;
  language: string | null;
  updatedAt: string;
  isTracked: boolean;
  isPaused: boolean;
}

export const api = {
  getMe: () => request<{ id: string; username: string; avatarUrl: string }>("/auth/me"),
  logout: () => request("/auth/logout", { method: "POST" }),

  getGithubRepos: () => request<GitHubRepo[]>("/repos/github"),
  getRepos: (page = 1, limit = 20) =>
    request<PaginatedResponse<Repo>>(`/repos?page=${page}&limit=${limit}`),
  addRepo: (fullName: string) =>
    request<Repo>("/repos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName }),
    }),
  updateRepo: (repoId: string, isTracked: boolean) =>
    request(`/repos/${repoId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isTracked }),
    }),
  deleteRepo: (fullName: string) =>
    request(`/repos/${encodeURIComponent(fullName)}`, { method: "DELETE" }),
  syncRepo: (fullName: string) =>
    request<{ synced: number }>(`/repos/sync/${encodeURIComponent(fullName)}`, { method: "POST" }),

  getCommits: (page = 1, limit = 50) =>
    request<PaginatedResponse<Commit>>(`/commits?page=${page}&limit=${limit}`),
  addNote: (commitId: string, note: string) =>
    request(`/commits/${commitId}/note`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note }),
    }),

  getSummaries: () => request<Summary[]>("/summary"),
  generateSummary: (weekStart: string) =>
    request<Summary>("/summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weekStart }),
    }),
  deleteSummary: (summaryId: string) =>
    request(`/summary/${summaryId}`, { method: "DELETE" }),
};
