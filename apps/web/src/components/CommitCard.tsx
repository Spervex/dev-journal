import { useState } from "react";
import { api } from "../lib/api";
import { useToast } from "./Toast";

export function CommitCard({ commit }: { commit: any }) {
  const [note, setNote] = useState(commit.journalEntry?.note ?? "");
  const [saving, setSaving] = useState(false);
  const { showError } = useToast();

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.addNote(commit.id, note);
    } catch (err: any) {
      showError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="border border-gray-200 rounded-lg p-3 mb-2">
      <div className="font-semibold">{commit.message.split("\n")[0]}</div>
      <div className="text-xs text-gray-500">{new Date(commit.authoredAt).toLocaleString()}</div>
      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        onBlur={handleSave}
        placeholder="Add a note..."
        className="w-full mt-2 p-2 border border-gray-200 rounded text-sm resize-y"
        rows={2}
      />
      {saving && <span className="text-xs text-gray-400">Saving...</span>}
    </div>
  );
}
