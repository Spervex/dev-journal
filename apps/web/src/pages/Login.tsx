const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

export default function Login() {
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <h1 className="text-3xl font-bold mb-2">dev-journal</h1>
      <p className="text-gray-500 mb-6">Sign in to view your commits and notes</p>
      <a
        href={`${API_URL}/auth/github`}
        className="inline-block px-6 py-3 bg-gray-800 text-white rounded-md text-sm font-medium hover:bg-gray-700 transition-colors"
      >
        Login with GitHub
      </a>
    </div>
  );
}
