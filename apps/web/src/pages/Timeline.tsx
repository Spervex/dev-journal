import { useCommits } from "../hooks/useCommits";
import { CommitCard } from "../components/CommitCard";
import { Link } from "react-router-dom";
import type { Commit } from "../lib/api";

export function Timeline() {
  const { data, isLoading } = useCommits();

  if (isLoading) return <p className="text-center py-8 text-gray-500">Loading...</p>;

  const commits = data?.data ?? [];

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Timeline</h1>
        <nav className="flex gap-4 text-sm">
          <Link to="/repos" className="text-blue-600 hover:underline">Repos</Link>
          <Link to="/summaries" className="text-blue-600 hover:underline">Summaries</Link>
        </nav>
      </div>
      {commits.length === 0 && <p className="text-gray-500">No commits yet. Add a repo and sync.</p>}
      {commits.map((c: Commit) => (
        <CommitCard key={c.id} commit={c} />
      ))}
      {data && data.pagination.totalPages > 1 && (
        <p className="text-center text-gray-400 mt-4 text-sm">
          Page {data.pagination.page} of {data.pagination.totalPages}
        </p>
      )}
    </div>
  );
}
