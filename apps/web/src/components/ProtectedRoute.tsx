import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";
    fetch(`${API_URL}/auth/me`, { credentials: "include" })
      .then((res) => setAuthed(res.ok))
      .catch(() => setAuthed(false));
  }, []);

  if (authed === null) return <p className="text-center py-8 text-gray-500">Loading...</p>;
  if (!authed) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
