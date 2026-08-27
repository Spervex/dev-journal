import { useState } from "react";
import { useSummaries, useGenerateSummary, useDeleteSummary } from "../hooks/useSummary";
import { useToast } from "../components/Toast";
import { Link } from "react-router-dom";
import type { Summary } from "../lib/api";

export function Summaries() {
  const { data: summaries, isLoading } = useSummaries();
  const generateSummary = useGenerateSummary();
  const deleteSummary = useDeleteSummary();
  const { showError, showSuccess } = useToast();
  const [weekStart, setWeekStart] = useState(() => {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(now);
    monday.setDate(diff);
    return monday.toISOString().split("T")[0];
  });

  const handleGenerate = () => {
    if (!weekStart) return;
    generateSummary.mutate(weekStart, {
      onSuccess: () => showSuccess("Summary generated"),
      onError: (err: Error) => {
        if (err.message.includes("404")) {
          showError("No commits found for this week");
        } else {
          showError(err.message);
        }
      },
    });
  };

  const handleDelete = (summaryId: string) => {
    deleteSummary.mutate(summaryId, {
      onSuccess: () => showSuccess("Summary deleted"),
      onError: (err: Error) => showError(err.message),
    });
  };

  if (isLoading) return <p className="text-center py-8 text-gray-500">Loading...</p>;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Weekly Summaries</h1>
        <nav className="flex gap-4 text-sm">
          <Link to="/dashboard" className="text-blue-600 hover:underline">Timeline</Link>
          <Link to="/repos" className="text-blue-600 hover:underline">Repos</Link>
        </nav>
      </div>

      <div className="flex gap-2 mb-6 items-center">
        <label className="font-semibold text-sm">Week starting:</label>
        <input
          type="date"
          value={weekStart}
          onChange={(e) => setWeekStart(e.target.value)}
          className="px-3 py-2 border border-gray-200 rounded-md text-sm"
        />
        <button
          onClick={handleGenerate}
          disabled={generateSummary.isPending}
          className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          {generateSummary.isPending ? "Generating..." : "Generate Summary"}
        </button>
      </div>

      {summaries?.length === 0 && <p className="text-gray-500">No summaries yet. Generate one above.</p>}

      {summaries?.map((s: Summary) => (
        <div key={s.id} className="p-4 border border-gray-200 rounded-lg mb-4">
          <div className="flex justify-between mb-2">
            <span className="font-semibold">
              {new Date(s.weekStart).toLocaleDateString()} - {new Date(s.weekEnd).toLocaleDateString()}
            </span>
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-400">
                Generated {new Date(s.generatedAt).toLocaleString()}
              </span>
              <button
                onClick={() => navigator.clipboard.writeText(s.content).then(() => showSuccess("Copied to clipboard"))}
                className="text-xs text-blue-600 hover:text-blue-800 transition-colors"
              >
                Copy
              </button>
              <button
                onClick={() => handleDelete(s.id)}
                disabled={deleteSummary.isPending}
                className="text-xs text-red-500 hover:text-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
          <pre className="whitespace-pre-wrap font-sans text-sm">{s.content}</pre>
        </div>
      ))}
    </div>
  );
}
