import { Link } from "react-router";

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <Link to="/" className="text-2xl font-semibold text-gray-900 hover:text-gray-700">
          Flynn the Librarian
        </Link>
        <Link to="/settings" className="text-sm text-gray-500 hover:text-gray-700">
          Settings
        </Link>
      </header>
      <main className="max-w-4xl mx-auto px-6 py-8">{children}</main>
    </div>
  );
}
