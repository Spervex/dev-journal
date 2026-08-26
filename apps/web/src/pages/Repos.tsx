import { useState } from "react";
import { useGithubRepos, useAddRepo, useDeleteRepo, useSyncRepo } from "../hooks/useRepos";
import { useToast } from "../components/Toast";
import { Link } from "react-router-dom";

export function Repos() {
  const { data: githubRepos, isLoading } = useGithubRepos();
  const addRepo = useAddRepo();
  const deleteRepo = useDeleteRepo();
  const syncRepo = useSyncRepo();
  const { showError, showSuccess } = useToast();
  const [search, setSearch] = useState("");

  const filtered = githubRepos?.filter(
    (r) =>
      r.fullName.toLowerCase().includes(search.toLowerCase()) ||
      r.description?.toLowerCase().includes(search.toLowerCase())
  );

  const handleTrack = (fullName: string) => {
    addRepo.mutate(fullName, {
      onSuccess: () => showSuccess(`Now tracking ${fullName}`),
      onError: (err: Error) => showError(err.message),
    });
  };

  const handleUntrack = (fullName: string) => {
    const repo = githubRepos?.find((r) => r.fullName === fullName);
    if (!repo || !repo.isTracked) return;
    deleteRepo.mutate(fullName, {
      onSuccess: () => showSuccess(`Stopped tracking ${fullName}`),
      onError: (err: Error) => showError(err.message),
    });
  };

  if (isLoading) return <p className="text-center py-8 text-gray-500">Loading...</p>;

  const trackedCount = githubRepos?.filter((r) => r.isTracked).length ?? 0;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Repositories</h1>
          <p className="text-sm text-gray-500">{trackedCount} tracked</p>
        </div>
        <nav className="flex gap-4 text-sm">
          <Link to="/dashboard" className="text-blue-600 hover:underline">Timeline</Link>
          <Link to="/summaries" className="text-blue-600 hover:underline">Summaries</Link>
        </nav>
      </div>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search repos..."
        className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm mb-6"
      />

      {filtered?.length === 0 && <p className="text-gray-500">No repos found.</p>}

      {filtered?.map((repo) => (
        <div
          key={repo.fullName}
          className={`flex items-center justify-between p-4 rounded-lg mb-2 border transition-colors ${
            repo.isTracked ? "border-blue-200 bg-blue-50" : "border-gray-200"
          }`}
        >
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-sm">{repo.fullName}</div>
            {repo.description && (
              <div className="text-xs text-gray-500 truncate">{repo.description}</div>
            )}
            <div className="flex gap-3 mt-1 text-xs text-gray-400">
              {repo.language && <span>{repo.language}</span>}
              <span>Updated {new Date(repo.updatedAt).toLocaleDateString()}</span>
            </div>
          </div>
          <div className="flex gap-2 ml-4 shrink-0">
            {repo.isTracked ? (
              <>
                <button
                  onClick={() => syncRepo.mutate(repo.fullName)}
                  disabled={syncRepo.isPending}
                  className="px-3 py-1 border border-gray-200 rounded text-sm hover:bg-gray-100 transition-colors disabled:opacity-50"
                >
                  Sync
                </button>
                <button
                  onClick={() => handleUntrack(repo.fullName)}
                  className="px-3 py-1 border border-red-400 text-red-500 rounded text-sm hover:bg-red-50 transition-colors"
                >
                  Untrack
                </button>
              </>
            ) : (
              <button
                onClick={() => handleTrack(repo.fullName)}
                disabled={addRepo.isPending}
                className="px-3 py-1 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                Track
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
